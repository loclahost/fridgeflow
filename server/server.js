import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { EventEmitter } from 'events';
import { verifyToken, setupAuthEndpoints } from './middleware/auth.js';
import { useMongoDb } from './db/mongodb-adapter.js';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mongoDb = useMongoDb(process.env.DB_CONNECTION);

const VALID_ACTIONS = ['CREATE', 'UPDATE', 'DELETE'];

const LIST_USERS = new Map();

const listEvents = new EventEmitter();

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use(
	cors({
		origin:
			(process.env.NODE_ENV === 'production'
				? process.env.PRODUCTION_HOST
				: process.env.DEV_HOST) || 'http://localhost:5173',
		credentials: true,
	}),
);

app.use('/api', verifyToken);

setupAuthEndpoints(app, mongoDb);

app.get('/events/:userId', (req, res) => {
	const { userId } = req.params;

	//TODO Behörighet

	res.setHeader('Content-Type', 'text/event-stream');
	res.setHeader('Cache-Control', 'no-cache');
	res.setHeader('Connection', 'keep-alive');

	const updateHandler = (data) => {
		if (data.users.includes(userId)) {
			res.write(`data: ${JSON.stringify(data.payload)}\n\n`);
		}
	};

	listEvents.on('update', updateHandler);

	req.on('close', () => {
		listEvents.off('update', updateHandler);
		res.end();
	});
});

app.get('/api/lists', async (req, res) => {
	const lists = await mongoDb.getLists(req.user);
	for (const list of lists) {
		LIST_USERS.set(list._id.toString(), [list.user, ...list.shared]);
	}
	res.json(lists).end();
});

app.post('/api/list/create', async (req, res) => {
	const { label } = req.body;
	const listId = await mongoDb.createList(req.user, label);
	res.json({ listId }).end();
});

app.post('/api/list/update', async (req, res) => {
	const { listId, newLabel } = req.body;
	await mongoDb.renameList(req.user, listId, newLabel);
	res.status(200).end();
});

app.post('/api/list/delete', async (req, res) => {
	const { listId } = req.body;
	await mongoDb.deleteList(req.user, listId);
	res.status(200).end();
});

app.get('/api/list/:id', async (req, res) => {
	const list = (await mongoDb.getLists(req.user, req.params.id))[0];
	LIST_USERS.set(list._id.toString(), [list.user, ...list.shared]);
	res.json(list).end();
});

app.post('/api/list/:listId/item', async (req, res) => {
	const { action, property, item } = req.body;
	if (!action || !VALID_ACTIONS.includes(action)) {
		console.log('Invalid action', action);
		res.sendStatus(404);
		return;
	}

	await mongoDb.mutateItem(req.user, req.params.listId, item, action);

	listEvents.emit('update', {
		users: LIST_USERS.get(req.params.listId),
		payload: { listId: req.params.listId, eventOrigin: req.user },
	});

	res.status(200).end();
});

app.use(express.static(path.join(__dirname, 'public')));

app.get(/.*/, (req, res) => {
	console.log('Catch all');
	res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

try {
	await mongoDb.connect();
	await mongoDb.heartbeat();

	const PORT = process.env.PORT || 8080;
	app.listen(PORT, () => {
		console.log(`Server startad på port ${PORT}`);
	});
} catch (err) {
	console.log(err);
	await mongoDb.disconnect();
}
