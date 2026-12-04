<template>
	<div class="shopping-list-item">
		<BasicButton @click.stop="() => stateStore.openItemEditor(item)" :icon-only="true">
			<Pencil />
		</BasicButton>

		<div class="item-label handle">
			<span>{{ item.label }}</span>
		</div>

		<BasicButton @click.stop="stateStore.removeItem(item.fId)" button-type="negative" :icon-only="true">
			<Trash2 />
		</BasicButton>
	</div>
</template>

<script setup>
	import { Trash2, Pencil } from '@lucide/vue';
	import { useStateStore } from '../store/state-store.js';
	import BasicButton from './primitives/BasicButton.vue';

	const props = defineProps({
		item: {
			type: Object,
			required: true,
		},
	});
	const stateStore = useStateStore();
</script>
<style lang="scss" scoped>
	.shopping-list-item {
		border: 1px solid var(--border);
		border-radius: var(--border-radius);
		display: flex;
		padding: var(--spacing-small);
		gap: var(--spacing-small);
		align-items: center;
		justify-content: space-between;

		.item-label {
			display: flex;
			align-items: center;
			gap: var(--spacing-small);
			flex: 1;
			cursor: ns-resize;
			&.item-done {
				text-decoration-line: line-through;
			}
		}

		.add-wrapper {
			display: flex;
			gap: var(--gap);
			width: 100%;
			input {
				flex: 1;
			}
		}
	}
</style>
