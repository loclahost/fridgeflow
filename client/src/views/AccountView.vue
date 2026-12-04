<template>
	<BasicButton @click="logout">Logga ut</BasicButton>
</template>
<script setup>
	import { useRouter } from 'vue-router';
	import { useStateStore } from '../store/state-store.js';
	import BasicButton from '../components/primitives/BasicButton.vue';

	const router = useRouter();
	const stateStore = useStateStore();

	async function logout() {
		await stateStore.logout();
		router.push('/login');
	}
</script>
