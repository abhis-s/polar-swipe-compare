import type { PluginOptions } from '@polar/polar';

export const PluginId = 'external-swipe-compare' as const;

export type SwipeOrientation = 'horizontal' | 'vertical';

export interface SwipeComparePluginOptions extends PluginOptions {
	/**
	 * ID of the first layer (shown on the left in horizontal mode, or on top in vertical mode).
	 * Must match a layer `id` in `mapConfiguration.layers`.
	 */
	firstLayerId?: string;
	/**
	 * ID of the second layer (shown on the right in horizontal mode, or on the bottom in vertical mode).
	 * Must match a layer `id` in `mapConfiguration.layers`.
	 */
	secondLayerId?: string;
	/**
	 * Split direction:
	 * - `'horizontal'`: side-by-side (left & right) with a vertical divider bar.
	 * - `'vertical'`: stacked (top & bottom) with a horizontal divider bar.
	 *
	 * @defaultValue `'horizontal'`
	 */
	orientation?: SwipeOrientation;
	/**
	 * Initial split ratio between `0` and `1`.
	 *
	 * @defaultValue `0.5`
	 */
	initialPosition?: number;
	/**
	 * Whether swipe comparison is active initially.
	 *
	 * @defaultValue `true`
	 */
	initiallyEnabled?: boolean;
	/**
	 * Whether to show the floating layer name badges on the two halves of the map.
	 *
	 * @defaultValue `true`
	 */
	showLayerBadges?: boolean;
	/**
	 * Whether to render the compact control card (orientation toggle, layer selectors, slider).
	 *
	 * @defaultValue `true`
	 */
	showControls?: boolean;
	/**
	 * Layer IDs excluded from swipe comparison (e.g. vector/WFS overlays that should
	 * remain rendered unclipped on top of both halves).
	 */
	excludeLayerIds?: string[];
}
