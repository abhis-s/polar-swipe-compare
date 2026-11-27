import type { PluginContainer, PluginOptions } from '@polar/polar';

import CenterPoint from './CenterPoint.vue';

export const CENTER_POINT_PLUGIN_ID = 'external-center-point' as const;

export interface CenterPointPluginOptions extends PluginOptions {
	lonLat: [number, number];
	zoom: number;
	label?: string;
	durationMs?: number;
}

export function centerPointPlugin(options: CenterPointPluginOptions): PluginContainer {
	return {
		id: CENTER_POINT_PLUGIN_ID,
		component: CenterPoint,
		options: {
			displayComponent: true,
			layoutTag: 'TOP_RIGHT',
			...options,
		},
	};
}
