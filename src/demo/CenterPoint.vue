<template>
  <button
    type="button"
    class="psc-map-btn"
    :aria-label="label"
    @click="centerOnTarget"
  >
    <MaterialIcon
      name="my_location"
      :size="20"
    />
  </button>
</template>

<script setup lang="ts">
import { useCoreStore } from '@polar/polar/store';
import { transform } from 'ol/proj';
import { computed } from 'vue';

import MaterialIcon from '../shared/MaterialIcon.vue';
import { CENTER_POINT_PLUGIN_ID, type CenterPointPluginOptions } from './centerPoint';

const coreStore = useCoreStore();

const options = computed<CenterPointPluginOptions>(() => {
	const config = coreStore.configuration as Record<string, unknown>;
	return (config[CENTER_POINT_PLUGIN_ID] as CenterPointPluginOptions | undefined) ?? {
		lonLat: [10.18029, 54.33272],
		zoom: 7,
	};
});

const label = computed(() => options.value.label ?? 'Center map');

function centerOnTarget() {
	const map = coreStore.map;
	if (!map) {return;}

	const view = map.getView();
	const center = transform(options.value.lonLat, 'EPSG:4326', view.getProjection());
	const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

	view.animate({
		center,
		zoom: options.value.zoom,
		duration: reduceMotion ? 0 : (options.value.durationMs ?? 450),
	});
}
</script>
