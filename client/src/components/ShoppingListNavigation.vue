<template>
	<div class="list-navigation-wrapper" ref="navigationRef">
		<nav class="list-navigation">
			<BasicButton @click="$router.push('/lists')" aria-label="Tillbaka till listor" :icon-only="true">
				<ChevronLeft />
			</BasicButton>

			<BasicButton button-type="text" @click.stop="() => stateStore.openListEditor(stateStore.list._id, stateStore.list.label)">
				<h1>{{ stateStore.list.label }}</h1>
			</BasicButton>

			<BasicButton
				@click.stop="() => stateStore.openItemEditor({ listId: stateStore.list._id })"
				button-type="positive"
				aria-label="Lägg till vara"
				:icon-only="true"
			>
				<ListPlus />
			</BasicButton>
		</nav>
	</div>
</template>
<script setup>
	import { ChevronLeft, ListPlus } from '@lucide/vue';
	import { useTemplateRef } from 'vue';
	import { useStateStore } from '../store/state-store.js';
	import BasicButton from './primitives/BasicButton.vue';

	const navigationRef = useTemplateRef('navigationRef');
	const stateStore = useStateStore();
</script>
<style lang="scss" scoped>
	.list-navigation-wrapper {
		padding: var(--spacing-small);
		display: flex;
		flex-direction: column;
		gap: var(--gap);

		.list-navigation {
			display: flex;
			flex-direction: row;
			align-items: center;
			justify-content: space-between;

			h1 {
				margin-top: 0.3rem;
				margin-bottom: 0.3rem;
			}
		}
	}
</style>
