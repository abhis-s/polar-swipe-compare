import '@polar/polar/polar.css';

import './style.scss';
import { addPlugins, createMap } from '@polar/polar';
import scalePlugin from '@polar/polar/plugins/scale';
import zoomPlugin from '@polar/polar/plugins/zoom';
import VectorLayer from 'ol/layer/Vector';
import { Fill, Stroke, Style } from 'ol/style';

import { centerPointPlugin } from './demo/centerPoint';
import { WFS_LAYER_ID, demoMapConfiguration, demoServiceRegister } from './demo/layers';
import { layerTogglePlugin } from './demo/layerToggle';
import { themeTogglePlugin } from './demo/themeToggle';
import { swipeComparePlugin } from './plugin';
import { appPreferences } from './shared/PreferenceStorage';

async function bootstrap() {
	const savedPrefs = appPreferences.load();
	const savedWfsVisible = savedPrefs.overlays?.[WFS_LAYER_ID];

	const mapConfig = {
		...demoMapConfiguration,
		colorScheme: savedPrefs.theme ?? demoMapConfiguration.colorScheme,
		layers: demoMapConfiguration.layers.map((layer) =>
			layer.id === WFS_LAYER_ID && savedWfsVisible !== undefined
				? { ...layer, visibility: savedWfsVisible }
				: layer,
		),
	};

	const map = await createMap('polar-map', mapConfig, demoServiceRegister);

	const wfsLayer = map.store.map
		.getLayers()
		.getArray()
		.find((layer) => layer.get('id') === WFS_LAYER_ID);

	if (wfsLayer instanceof VectorLayer) {
		wfsLayer.setStyle(
			new Style({
				fill: new Fill({ color: 'rgba(44, 83, 214, 0.08)' }),
				stroke: new Stroke({ color: '#2c53d6', width: 2 }),
			}),
		);
	}

	addPlugins(map, [
		swipeComparePlugin({
			layoutTag: 'TOP_LEFT',
			displayComponent: true,
			firstLayerId: 'basemap-color',
			secondLayerId: 'sh-dop20',
			excludeLayerIds: [WFS_LAYER_ID],
			orientation: 'horizontal',
			initialPosition: 0.5,
			initiallyEnabled: true,
			showLayerBadges: true,
			showControls: true,
		}),
		zoomPlugin({
			displayComponent: true,
			layoutTag: 'TOP_RIGHT',
		}),
		centerPointPlugin({
			lonLat: [10.18029, 54.33272],
			zoom: 7,
			label: 'Center map on HAW Kiel',
		}),
		layerTogglePlugin({
			layerId: WFS_LAYER_ID,
			label: 'Toggle municipality boundaries (WFS)',
		}),
		themeTogglePlugin(),
		scalePlugin({
			displayComponent: true,
			layoutTag: 'BOTTOM_RIGHT',
		}),
	]);
}

bootstrap().catch((error: unknown) => {
	console.error('Failed to initialize POLAR map:', error);
});
