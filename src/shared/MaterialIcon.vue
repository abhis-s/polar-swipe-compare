<template>
  <svg
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    :width="size"
    :height="size"
    viewBox="0 -960 960 960"
    fill="currentColor"
  >
    <path :d="MATERIAL_ICON_PATHS[name]" />
  </svg>
</template>

<script setup lang="ts">
import { MATERIAL_ICON_PATHS, type MaterialIconName } from './icons';

withDefaults(
	defineProps<{
		name: MaterialIconName;
		size?: number;
	}>(),
	{ size: 20 },
);
</script>
