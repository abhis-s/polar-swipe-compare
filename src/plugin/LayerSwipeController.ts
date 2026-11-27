import type { EventsKey } from 'ol/events';
import type OlMap from 'ol/Map';
import type RenderEvent from 'ol/render/Event';

import Layer from 'ol/layer/Layer';
import { unByKey } from 'ol/Observable';
import { getRenderPixel } from 'ol/render';

import type { SwipeOrientation } from './types';

export interface SwipeClipState {
	enabled: boolean;
	orientation: SwipeOrientation;
	position: number;
	firstLayerId: string;
	secondLayerId: string;
	managedLayerIds: ReadonlySet<string>;
}

export function clampSplitPosition(value: number): number {
	if (!Number.isFinite(value)) {return 0.5;}
	return Math.min(1, Math.max(0, value));
}

/**
 * Encapsulates OpenLayers dual-layer canvas clipping, visibility isolation,
 * and clean listener/visibility teardown for swipe comparison.
 */
export class LayerSwipeController {
	private readonly getMap: () => OlMap | null | undefined;
	private readonly getState: () => SwipeClipState;
	private clipEventKeys: EventsKey[] = [];
	private collectionEventKeys: EventsKey[] = [];
	private readonly savedVisibility = new Map<string, boolean>();

	constructor(getMap: () => OlMap | null | undefined, getState: () => SwipeClipState) {
		this.getMap = getMap;
		this.getState = getState;
	}

	attach(): void {
		this.sync();
		const map = this.getMap();
		if (!map) {return;}

		const layers = map.getLayers();
		this.collectionEventKeys.push(
			layers.on('add', () => { this.sync(); }),
			layers.on('remove', () => { this.sync(); }),
		);
	}

	sync(): void {
		this.detachClipListeners();

		const map = this.getMap();
		if (!map) {return;}

		const state = this.getState();
		if (!state.enabled) {
			this.restoreVisibility();
			map.render();
			return;
		}

		for (const olLayer of map.getLayers().getArray()) {
			if (!(olLayer instanceof Layer)) {continue;}
			const id: unknown = olLayer.get('id');
			if (typeof id !== 'string' || !state.managedLayerIds.has(id)) {continue;}

			if (!this.savedVisibility.has(id)) {
				this.savedVisibility.set(id, olLayer.getVisible());
			}
			const isCompared = id === state.firstLayerId || id === state.secondLayerId;
			if (olLayer.getVisible() !== isCompared) {
				olLayer.setVisible(isCompared);
			}
		}

		const firstLayer = this.findLayer(map, state.firstLayerId);
		const secondLayer = this.findLayer(map, state.secondLayerId);

		if (firstLayer && secondLayer && firstLayer !== secondLayer) {
			this.attachLayerClip(firstLayer, 'first');
			this.attachLayerClip(secondLayer, 'second');
		}

		map.render();
	}

	render(): void {
		this.getMap()?.render();
	}

	dispose(): void {
		if (this.collectionEventKeys.length > 0) {
			unByKey(this.collectionEventKeys);
			this.collectionEventKeys = [];
		}
		this.detachClipListeners();
		this.restoreVisibility();
		this.getMap()?.render();
	}

	private findLayer(map: OlMap, layerId: string): Layer | null {
		if (!layerId) {return null;}
		const found = map
			.getLayers()
			.getArray()
			.find((layer) => layer.get('id') === layerId);
		return found instanceof Layer ? found : null;
	}

	private detachClipListeners(): void {
		if (this.clipEventKeys.length > 0) {
			unByKey(this.clipEventKeys);
			this.clipEventKeys = [];
		}
	}

	private restoreVisibility(): void {
		const map = this.getMap();
		if (!map || this.savedVisibility.size === 0) {return;}

		for (const layer of map.getLayers().getArray()) {
			const id: unknown = layer.get('id');
			if (typeof id === 'string') {
				const previous = this.savedVisibility.get(id);
				if (previous !== undefined) {
					layer.setVisible(previous);
				}
			}
		}
		this.savedVisibility.clear();
	}

	private buildClipPolygon(
		side: 'first' | 'second',
		width: number,
		height: number,
	): [number, number][] {
		const { orientation, position } = this.getState();
		const ratio = clampSplitPosition(position);

		if (orientation === 'horizontal') {
			const splitX = width * ratio;
			return side === 'first'
				? [
					[0, 0],
					[splitX, 0],
					[splitX, height],
					[0, height],
				]
				: [
					[splitX, 0],
					[width, 0],
					[width, height],
					[splitX, height],
				];
		}

		const splitY = height * ratio;
		return side === 'first'
			? [
				[0, 0],
				[width, 0],
				[width, splitY],
				[0, splitY],
			]
			: [
				[0, splitY],
				[width, splitY],
				[width, height],
				[0, height],
			];
	}

	private attachLayerClip(layer: Layer, side: 'first' | 'second'): void {
		const preKey = layer.on('prerender', (event: RenderEvent) => {
			const ctx = event.context as CanvasRenderingContext2D | null;
			const map = this.getMap();
			if (!ctx || !map) {return;}

			const size = map.getSize();
			if (!size) {return;}

			const [width, height] = size;
			const corners = this.buildClipPolygon(side, width, height);

			ctx.save();
			ctx.beginPath();
			corners.forEach((corner, index) => {
				const pixel = getRenderPixel(event, corner);
				if (index === 0) {
					ctx.moveTo(pixel[0], pixel[1]);
				} else {
					ctx.lineTo(pixel[0], pixel[1]);
				}
			});
			ctx.closePath();
			ctx.clip();
		});

		const postKey = layer.on('postrender', (event: RenderEvent) => {
			const ctx = event.context as CanvasRenderingContext2D | null;
			if (!ctx) {return;}
			ctx.restore();
		});

		this.clipEventKeys.push(preKey, postKey);
	}
}
