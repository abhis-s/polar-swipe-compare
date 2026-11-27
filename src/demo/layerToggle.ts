import type { PluginContainer, PluginOptions } from '@polar/polar';

import LayerToggle from './LayerToggle.vue';

export const LAYER_TOGGLE_PLUGIN_ID = 'external-layer-toggle' as const;

export interface LayerTogglePluginOptions extends PluginOptions {
	layerId: string;
	label?: string;
}

export function layerTogglePlugin(options: LayerTogglePluginOptions): PluginContainer {
	return {
		id: LAYER_TOGGLE_PLUGIN_ID,
		component: LayerToggle,
		options: {
			displayComponent: true,
			layoutTag: 'TOP_RIGHT',
			...options,
		},
	};
}
