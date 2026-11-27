<template>
  <button
    type="button"
    class="psc-map-btn"
    :class="{ 'psc-map-btn--active': isVisible }"
    :aria-label="label"
    :aria-pressed="isVisible"
    @click="toggleLayer"
  >
    <MaterialIcon
      name="layers"
      :size="20"
    />
  </button>
</template>

<script setup lang="ts">
import { useCoreStore } from '@polar/polar/store';
import { computed, onMounted, ref } from 'vue';

import MaterialIcon from '../shared/MaterialIcon.vue';
import { appPreferences } from '../shared/PreferenceStorage';
import { LAYER_TOGGLE_PLUGIN_ID, type LayerTogglePluginOptions } from './layerToggle';

const coreStore = useCoreStore();
const isVisible = ref(true);

const options = computed<LayerTogglePluginOptions>(() => {
	const config = coreStore.configuration as Record<string, unknown>;
	return (config[LAYER_TOGGLE_PLUGIN_ID] as LayerTogglePluginOptions | undefined) ?? {
		layerId: '',
	};
});

const label = computed(() => options.value.label ?? 'Toggle overlay layer');

function findLayer() {
	return coreStore.map
		.getLayers()
		.getArray()
		.find((layer) => layer.get('id') === options.value.layerId);
}

function toggleLayer() {
	const layer = findLayer();
	if (!layer) {return;}
	const next = !layer.getVisible();
	layer.setVisible(next);
	isVisible.value = next;
	appPreferences.setOverlay(options.value.layerId, next);
}

onMounted(() => {
	const layer = findLayer();
	if (layer) {
		isVisible.value = layer.getVisible();
	}
});
</script>
