<template>
	<div class="auth-container">
		<div class="auth-card">
			<h2>Welcome</h2>
			<div class="login-options">
				<p class="subtitle">Logga in eller registrera dig</p>
				<div class="login-option">
					<div v-if="apiMessage.text" :class="['alert', apiMessage.isError ? 'alert-error' : 'alert-success']">
						{{ apiMessage.text }}
					</div>

					<div class="google-btn-wrapper">
						<div id="google-signin-btn"></div>
					</div>
				</div>
				<div class="login-option">
					<TextInput v-model="email" type="email" label="Email" />
					<TextInput v-model="password" type="password" label="Lösenord" />
					<BasicButton @click="handlePasswordLogin">Logga in med lösenord</BasicButton>
				</div>
			</div>
			<p v-if="isLoading" class="loading-text">Loggar in...</p>
		</div>
	</div>
</template>

<script setup>
	import { ref, reactive, onMounted } from 'vue';
	import { useRouter } from 'vue-router';
	import { useStateStore } from '../store/state-store.js';
	import TextInput from '../components/primitives/TextInput.vue';
	import BasicButton from '../components/primitives/BasicButton.vue';

	const router = useRouter();
	const stateStore = useStateStore();

	const email = ref('');
	const password = ref('');

	const isLoading = ref(false);
	const apiMessage = reactive({
		text: '',
		isError: false,
	});

	const checkGoogleSdk = (retries = 10, delay = 300) => {
		return new Promise((resolve, reject) => {
			const attempt = (n) => {
				if (window.google?.accounts?.id) {
					resolve(window.google);
				} else if (n > 0) {
					setTimeout(() => attempt(n - 1), delay);
				} else {
					reject(new Error('Google SDK failed to load. Please check your connection.'));
				}
			};
			attempt(retries);
		});
	};

	onMounted(async () => {
		try {
			// Safely wait up to ~3 seconds for the script to finish loading
			const google = await checkGoogleSdk();
			google.accounts.id.initialize({
				client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
				callback: handleGoogleCredentialResponse,
			});

			const buttonContainer = document.getElementById('google-signin-btn');
			if (buttonContainer) {
				google.accounts.id.renderButton(buttonContainer, { theme: 'outline', size: 'large', width: '100%' });
			}
		} catch (err) {
			apiMessage.text = 'Google SDK failed to load. Please check your connection.';
			apiMessage.isError = true;
		}
	});

	const handleGoogleCredentialResponse = async (response) => {
		isLoading.value = true;
		apiMessage.text = '';

		try {
			const res = await fetch('/auth/google', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ idToken: response.credential }),
			});

			await handleLogin(res);
		} catch (err) {
			apiMessage.text = err.message || 'Authentication error. Please try again.';
			apiMessage.isError = true;
		} finally {
			isLoading.value = false;
		}
	};

	const handlePasswordLogin = async () => {
		isLoading.value = true;
		apiMessage.text = '';

		try {
			const res = await fetch('/auth/password', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({ email: email.value, password: password.value }),
			});

			await handleLogin(res);
		} catch (err) {
			console.log(err);
			apiMessage.text = err.message || 'Authentication error. Please try again.';
			apiMessage.isError = true;
		} finally {
			isLoading.value = false;
		}
	};

	const handleLogin = async (loginResponse) => {
		const data = await loginResponse.json();

		if (!loginResponse.ok) {
			throw new Error(data.error || 'Failed to authenticate');
		}

		stateStore.user = data;

		router.push('/lists');
	};
</script>

<style scoped>
	.auth-container {
		display: flex;
		justify-content: center;
		align-items: center;
		min-height: 100vh;
		font-family:
			system-ui,
			-apple-system,
			sans-serif;
	}

	.auth-card {
		background: #ffffff;
		padding: 2.5rem;
		border-radius: 12px;
		box-shadow:
			0 4px 6px -1px rgba(0, 0, 0, 0.1),
			0 2px 4px -1px rgba(0, 0, 0, 0.06);
		width: 100%;
		max-width: 400px;
	}

	.login-options {
		display: flex;
		flex-direction: column;
		gap: var(--gap);

		.login-option {
			display: flex;
			flex-direction: column;
			gap: var(--gap);
		}
	}

	h2 {
		margin: 0 0 0.5rem 0;
		color: #1f2937;
		font-size: 1.75rem;
		text-align: center;
	}

	.subtitle {
		color: #6b7280;
		text-align: center;
		margin-bottom: 2rem;
		font-size: 0.9rem;
	}

	.google-btn-wrapper {
		display: flex;
		justify-content: center;
		margin-top: 1rem;
		min-height: 44px;
	}

	.loading-text {
		text-align: center;
		margin-top: 1rem;
		color: #6b7280;
		font-size: 0.875rem;
	}

	.alert {
		padding: 0.75rem;
		border-radius: 6px;
		font-size: 0.875rem;
		text-align: center;
		border: 1px solid;
		margin-bottom: 1rem;
	}

	.alert-error {
		background-color: #ffeeef;
		color: #dc2626;
		border-color: #fca5a5;
	}

	.alert-success {
		background-color: #f0fdf4;
		color: #16a34a;
		border-color: #bbf7d0;
	}
</style>
