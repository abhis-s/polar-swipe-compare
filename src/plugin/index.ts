import type { PluginContainer, PolarPluginStore } from '@polar/polar';

import { locales } from './locales';
import { useSwipeCompareStore } from './store';
import SwipeCompare from './SwipeCompare.vue';
import { PluginId, type SwipeComparePluginOptions } from './types';

export { PluginId, useSwipeCompareStore };
export type { SwipeComparePluginOptions, SwipeOrientation } from './types';

/**
 * POLAR plugin for comparing two map layers side-by-side (left/right)
 * or stacked (top/bottom) with an interactive swiper divider.
 */
export function swipeComparePlugin(options: SwipeComparePluginOptions = {}): PluginContainer {
	return {
		id: PluginId,
		component: SwipeCompare,
		locales,
		storeModule: useSwipeCompareStore as unknown as PolarPluginStore,
		options: {
			displayComponent: true,
			layoutTag: 'TOP_LEFT',
			orientation: 'horizontal',
			initialPosition: 0.5,
			initiallyEnabled: true,
			showLayerBadges: true,
			showControls: true,
			...options,
		},
	};
}

export default swipeComparePlugin;
