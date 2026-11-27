import type { LayerType, MapConfiguration, MasterportalApiServiceRegister } from '@polar/polar';

interface DemoWmsLayerSpec {
	kind: 'WMS';
	id: string;
	name: string;
	url: string;
	layers: string;
	format: string;
	type: LayerType;
	visibility: boolean;
}

interface DemoWfsLayerSpec {
	kind: 'WFS';
	id: string;
	name: string;
	url: string;
	featureType: string;
	version: string;
	type: LayerType;
	visibility: boolean;
}

type DemoLayerSpec = DemoWmsLayerSpec | DemoWfsLayerSpec;

export const WFS_LAYER_ID = 'wfs-municipalities';

const DEMO_LAYERS: readonly DemoLayerSpec[] = [
	{
		kind: 'WMS',
		id: 'basemap-color',
		name: 'basemap.de (Color)',
		url: 'https://sgx.geodatenzentrum.de/wms_basemapde',
		layers: 'de_basemapde_web_raster_farbe',
		format: 'image/png',
		type: 'background',
		visibility: true,
	},
	{
		kind: 'WMS',
		id: 'sh-dop20',
		name: 'Aerial Orthophoto (DOP20)',
		url: 'https://dienste.gdi-sh.de/WMS_SH_DOP20col_OpenGBD',
		layers: 'sh_dop20_rgb',
		format: 'image/jpeg',
		type: 'mask',
		visibility: true,
	},
	{
		kind: 'WMS',
		id: 'basemap-gray',
		name: 'basemap.de (Grayscale)',
		url: 'https://sgx.geodatenzentrum.de/wms_basemapde',
		layers: 'de_basemapde_web_raster_grau',
		format: 'image/png',
		type: 'mask',
		visibility: false,
	},
	{
		kind: 'WFS',
		id: WFS_LAYER_ID,
		name: 'Municipalities (WFS)',
		url: 'https://sgx.geodatenzentrum.de/wfs_vg250',
		featureType: 'vg250:vg250_gem',
		version: '1.1.0',
		type: 'mask',
		visibility: true,
	},
];

export const demoServiceRegister: MasterportalApiServiceRegister = DEMO_LAYERS.map((layer) => {
	if (layer.kind === 'WFS') {
		return {
			id: layer.id,
			name: layer.name,
			typ: 'WFS',
			url: layer.url,
			featureType: layer.featureType,
			version: layer.version,
		};
	}

	return {
		id: layer.id,
		name: layer.name,
		typ: 'WMS',
		url: layer.url,
		layers: layer.layers,
		format: layer.format,
		version: '1.3.0',
		transparent: false,
		singleTile: false,
	};
});

export const demoMapConfiguration: MapConfiguration = {
	epsg: 'EPSG:25832',
	startCenter: [575050, 6020500],
	startResolution: 2.6458319045841048,
	colorScheme: 'light',
	language: 'en',
	layout: 'nineRegions',
	layers: DEMO_LAYERS.map(({ id, name, type, visibility }) => ({
		id,
		name,
		type,
		visibility,
	})),
};
