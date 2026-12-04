<template>
	<button :class="{ button: true, [buttonType]: true, 'icon-only': iconOnly }" type="button"><slot /></button>
</template>
<script setup>
	defineProps({ buttonType: { type: String, default: 'neutral' }, iconOnly: Boolean });
</script>
<style lang="scss">
	.button {
		border: 1px solid var(--border);
		border-radius: var(--border-radius);
		padding: 0.375rem 0.75rem;
		font-size: 1rem;
		font-weight: 400;
		line-height: 1.5;
		display: flex;
		gap: 0.1rem;
		align-items: center;
		justify-content: center;

		&.icon-only {
			padding: 0.375rem;
		}

		&.text {
			background-color: transparent;
			border: none;
			&:hover {
				color: var(--positive-text);
				background-color: var(--positive-bg-hover);
			}
		}

		&.positive {
			background-color: var(--positive-bg);
			border-color: var(--positive-border);
			color: var(--positive-text);

			&:hover {
				background-color: var(--positive-bg-hover);
			}
		}

		&.negative {
			background-color: var(--negative-bg);
			border-color: var(--negative-border);
			color: var(--negative-text);

			&:hover {
				background-color: var(--negative-bg-hover);
			}
		}
	}
</style>
