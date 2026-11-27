import { useCoreStore } from '@polar/polar/store';
import { defineStore } from 'pinia';
import { computed, ref, watch, type WatchHandle } from 'vue';

import { appPreferences } from '../shared/PreferenceStorage';
import { ShadowStyleSheet } from '../shared/ShadowStyleSheet';
import { LayerSwipeController, clampSplitPosition } from './LayerSwipeController';
import swipeCompareCss from './styles/swipe-compare.scss?inline';
import { PluginId, type SwipeComparePluginOptions, type SwipeOrientation } from './types';

export interface AvailableLayerInfo {
	id: string;
	name: string;
}

export const useSwipeCompareStore = defineStore(`plugins/${PluginId}`, () => {
	const coreStore = useCoreStore();

	const pluginConfig = computed<SwipeComparePluginOptions>(() => {
		const config = coreStore.configuration as Record<string, unknown>;
		return (config[PluginId] as SwipeComparePluginOptions | undefined) ?? {};
	});

	const availableLayers = computed<AvailableLayerInfo[]>(() => {
		const excluded = new Set(pluginConfig.value.excludeLayerIds ?? []);
		return coreStore.configuration.layers
			.filter((layer) => !excluded.has(layer.id))
			.map((layer) => ({
				id: layer.id,
				name: layer.name,
			}));
	});

	const enabled = ref(true);
	const orientation = ref<SwipeOrientation>('horizontal');
	const position = ref(0.5);
	const firstLayerId = ref('');
	const secondLayerId = ref('');
	const collapsed = ref(false);
	const showLayerBadges = ref(true);
	const showControls = ref(true);

	const firstLayerName = computed(
		() => availableLayers.value.find((l) => l.id === firstLayerId.value)?.name ?? firstLayerId.value,
	);
	const secondLayerName = computed(
		() => availableLayers.value.find((l) => l.id === secondLayerId.value)?.name ?? secondLayerId.value,
	);

	const styles = new ShadowStyleSheet(swipeCompareCss);
	const controller = new LayerSwipeController(
		() => coreStore.map,
		() => ({
			enabled: enabled.value,
			orientation: orientation.value,
			position: position.value,
			firstLayerId: firstLayerId.value,
			secondLayerId: secondLayerId.value,
			managedLayerIds: new Set(availableLayers.value.map((l) => l.id)),
		}),
	);

	let stopWatchers: WatchHandle[] = [];

	function setPosition(next: number) {
		const clamped = clampSplitPosition(next);
		if (clamped === position.value) {return;}
		position.value = clamped;
		controller.render();
	}

	function setOrientation(next: SwipeOrientation) {
		orientation.value = next;
		controller.render();
	}

	function toggleOrientation() {
		setOrientation(orientation.value === 'horizontal' ? 'vertical' : 'horizontal');
	}

	function swapLayers() {
		const prevFirst = firstLayerId.value;
		firstLayerId.value = secondLayerId.value;
		secondLayerId.value = prevFirst;
	}

	function selectFirstLayer(nextId: string) {
		if (nextId === firstLayerId.value) {return;}
		if (nextId === secondLayerId.value) {
			swapLayers();
			return;
		}
		firstLayerId.value = nextId;
	}

	function selectSecondLayer(nextId: string) {
		if (nextId === secondLayerId.value) {return;}
		if (nextId === firstLayerId.value) {
			swapLayers();
			return;
		}
		secondLayerId.value = nextId;
	}

	function setEnabled(next: boolean) {
		enabled.value = next;
	}

	function resetPosition() {
		setPosition(0.5);
	}

	function setCollapsed(next: boolean) {
		collapsed.value = next;
	}

	function resolveInitialLayerIds(
		configuredLayers: AvailableLayerInfo[],
		cfg: SwipeComparePluginOptions,
		saved: { firstLayerId?: string; secondLayerId?: string } | undefined,
	): [string, string] {
		const validIds = new Set(configuredLayers.map((l) => l.id));
		const pickValid = (id: string | undefined, exclude?: string) =>
			id && validIds.has(id) && id !== exclude ? id : undefined;

		const first =
			pickValid(saved?.firstLayerId) ??
			cfg.firstLayerId ??
			configuredLayers.at(0)?.id ??
			'';
		const second =
			pickValid(saved?.secondLayerId, first) ??
			cfg.secondLayerId ??
			configuredLayers.find((l) => l.id !== first)?.id ??
			configuredLayers.at(1)?.id ??
			'';

		return [first, second];
	}

	function setupPlugin() {
		const cfg = pluginConfig.value;
		const saved = appPreferences.load().swipe;

		enabled.value = saved?.enabled ?? cfg.initiallyEnabled ?? true;
		orientation.value = saved?.orientation ?? cfg.orientation ?? 'horizontal';
		position.value = clampSplitPosition(saved?.position ?? cfg.initialPosition ?? 0.5);
		collapsed.value = saved?.collapsed ?? coreStore.hasSmallDisplay;
		showLayerBadges.value = cfg.showLayerBadges ?? true;
		showControls.value = cfg.showControls ?? true;

		const [initialFirst, initialSecond] = resolveInitialLayerIds(availableLayers.value, cfg, saved);
		firstLayerId.value = initialFirst;
		secondLayerId.value = initialSecond;

		styles.attach(coreStore.shadowRoot);
		controller.attach();

		stopWatchers.push(
			watch([enabled, firstLayerId, secondLayerId], () => {
				controller.sync();
				appPreferences.patchSwipe({
					enabled: enabled.value,
					firstLayerId: firstLayerId.value,
					secondLayerId: secondLayerId.value,
				});
			}),
			watch(orientation, () => {
				controller.render();
				appPreferences.patchSwipe({ orientation: orientation.value });
			}),
			watch(position, () => {
				appPreferences.patchSwipeDebounced({ position: position.value });
			}),
			watch(collapsed, () => {
				appPreferences.patchSwipe({ collapsed: collapsed.value });
			}),
			watch(
				() => coreStore.shadowRoot,
				(root) => { styles.attach(root); },
			),
		);
	}

	function teardownPlugin() {
		appPreferences.cancelPending();
		stopWatchers.forEach((stop) => { stop(); });
		stopWatchers = [];
		controller.dispose();
		styles.detach();
	}

	return {
		availableLayers,
		enabled,
		orientation,
		position,
		firstLayerId,
		secondLayerId,
		firstLayerName,
		secondLayerName,
		collapsed,
		showLayerBadges,
		showControls,
		setPosition,
		setOrientation,
		toggleOrientation,
		swapLayers,
		selectFirstLayer,
		selectSecondLayer,
		setEnabled,
		setCollapsed,
		resetPosition,
		setupPlugin,
		teardownPlugin,
	};
});
