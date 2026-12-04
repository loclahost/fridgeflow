import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';

const SECRET = process.env.JWT_SECRET || 'change-this-secret';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'change-this-secret-too';
const REFRESH_COOKIE_OPTIONS = {
	httpOnly: true,
	secure: process.env.NODE_ENV === 'production',
	sameSite: 'lax',
	path: '/auth/refresh',
	maxAge: 7 * 24 * 60 * 60 * 1000,
};

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const verifyToken = (req, res, next) => {
	console.log('Auth: ', req.headers.authorization);
	const idToken = req.headers.authorization?.split('Bearer ')[1];

	if (!idToken) {
		return res.status(401).send('Unauthorized: No token provided');
	}

	jwt.verify(idToken, SECRET, (err, user) => {
		if (err) {
			return res.status(401).json({ error: 'Invalid or expired token' });
		}
		req.user = user;
		next();
	});
};

export const setupAuthEndpoints = (app, mongoDb) => {
	app.post('/auth/google', async (req, res) => {
		const { idToken } = req.body;

		if (!idToken) {
			return res.status(400).json({ error: 'ID token is required' });
		}

		try {
			const ticket = await googleClient.verifyIdToken({
				idToken,
				audience: process.env.GOOGLE_CLIENT_ID,
			});

			const payload = ticket.getPayload();
			const { email, sub: oidcId, name } = payload;
			const googleUser = { email, name, oidcId };

			let user = await mongoDb.findUser(googleUser);

			if (user) {
				user = await mongoDb.updateExisitingUser(user, googleUser);
			} else {
				await mongoDb.registerUser(googleUser);
				user = await mongoDb.findUser(googleUser);
			}

			handleLoginSuccess(user, res);
		} catch (error) {
			console.error('Google authentication error:', error);
			res.status(401).json({ error: 'Invalid Google token' });
		}
	});

	app.post('/auth/password', async (req, res) => {
		let { email, password } = req.body;

		if (!email) {
			return res.status(400).json({ error: 'Email is required' });
		}

		if (!password) {
			return res.status(400).json({ error: 'Password is required' });
		}

		try {
			let user = await mongoDb.findUser({ email, password });

			if (!user) {
				console.log('User does not exist, registering...');
				const encryptedPassword = await bcrypt.hash(password, 10);
				const passwordUser = { email, name: 'Joe Doe', password: encryptedPassword };
				await mongoDb.registerUser(passwordUser);
				user = await mongoDb.findUser({ email, password });
			}

			if (!(await bcrypt.compare(password, user.password))) {
				return res.status(400).json({ error: 'No user found' });
			}

			handleLoginSuccess(user, res);
		} catch (error) {
			console.error('Google authentication error:', error);
			res.status(401).json({ error: 'Invalid Google token' });
		}
	});

	app.post('/auth/refresh', (req, res) => {
		const token = req.cookies.refreshToken;
		if (!token) {
			console.log('No cookie when refreshing');
			return res.sendStatus(401);
		}

		try {
			const user = jwt.verify(token, REFRESH_SECRET);

			handleLoginSuccess(user, res);
		} catch {
			res.sendStatus(403);
		}
	});

	app.post('/auth/logout', (req, res) => {
		res.clearCookie('refreshToken', { path: '/auth/refresh' });
		res.sendStatus(204);
	});
};

const handleLoginSuccess = (user, response) => {
	const accessToken = jwt.sign({ _id: user._id, email: user.email }, SECRET, {
		expiresIn: '15m',
	});
	const refreshToken = jwt.sign({ _id: user._id, email: user.email }, REFRESH_SECRET, {
		expiresIn: '1h',
	});

	response.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
	response.json({
		token: accessToken,
		validTo: Date.now() + 10 * 60 * 1000,
		user: { email: user.email, name: user.name },
	});
};
