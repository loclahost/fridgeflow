<template>
	<div class="form-input-container">
		<label v-if="!hideLabel" :for="inputId" class="form-label">{{ label }}</label>
		<input v-bind="$attrs" ref="inputElement" :type="type" class="form-input" :id="inputId" :placeholder="effectivePlaceholder" v-model="value" />
	</div>
</template>
<script setup>
	import { useId, ref, computed } from 'vue';

	defineOptions({
		inheritAttrs: false,
	});

	const props = defineProps({ type: { type: String, default: 'text' }, label: String, placeholder: String, hideLabel: Boolean });
	const value = defineModel();

	const inputId = useId();
	const inputElement = ref(null);

	const effectivePlaceholder = computed(() => {
		if (props.placeholder) {
			return props.placeholder;
		}

		if (props.hideLabel) {
			return props.label;
		}

		return undefined;
	});

	defineExpose({
		focus: () => inputElement.value?.focus(),
	});
</script>
