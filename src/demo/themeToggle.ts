import type { PluginContainer, PluginOptions } from '@polar/polar';

import { useCoreStore } from '@polar/polar/store';
import { defineStore } from 'pinia';
import { watch, type WatchHandle } from 'vue';

import { ShadowStyleSheet } from '../shared/ShadowStyleSheet';
import mapControlsCss from './styles/map-controls.scss?inline';
import ThemeToggle from './ThemeToggle.vue';

const PluginId = 'external-theme-toggle' as const;

const useThemeToggleStore = defineStore(`plugins/${PluginId}`, () => {
	const coreStore = useCoreStore();
	const styles = new ShadowStyleSheet(mapControlsCss);
	let stopWatcher: WatchHandle | null = null;

	function setupPlugin() {
		styles.attach(coreStore.shadowRoot);
		stopWatcher = watch(
			() => coreStore.shadowRoot,
			(root) => { styles.attach(root); },
		);
	}

	function teardownPlugin() {
		stopWatcher?.();
		stopWatcher = null;
		styles.detach();
	}

	return { setupPlugin, teardownPlugin };
});

export function themeTogglePlugin(options: PluginOptions = {}): PluginContainer {
	return {
		id: PluginId,
		component: ThemeToggle,
		storeModule: useThemeToggleStore,
		options: {
			displayComponent: true,
			layoutTag: 'TOP_RIGHT',
			...options,
		},
	};
}
