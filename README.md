# Kiel Map Comparison

Custom swipe-and-compare plugin for `@polar/polar` (OpenLayers + Vue 3 + Pinia) with a Kiel map demo.

## Features

- Side-by-side (`horizontal`) and stacked (`vertical`) layer comparison with a draggable, keyboard-accessible divider.
- Layer selection with automatic swap when selecting the opposite side's active layer.
- Optional `excludeLayerIds` setting so vector/WFS overlays render unclipped across both halves.
- Toggleable WFS municipality overlay, HAW Kiel focus button, light/dark theme switch, and `localStorage` preference persistence.

## Demo Layers (EPSG:25832)

- **WMS**: `basemap.de` (Color & Grayscale, `sgx.geodatenzentrum.de/wms_basemapde`)
- **WMS**: Aerial Orthophoto SH DOP20 (`dienste.gdi-sh.de/WMS_SH_DOP20col_OpenGBD`)
- **WFS**: German Municipalities VG250 (`sgx.geodatenzentrum.de/wfs_vg250`, overlay)

## Plugin Usage

```ts
import { addPlugins, createMap } from '@polar/polar';
import { swipeComparePlugin } from './plugin';

const map = await createMap('polar-map', mapConfiguration, serviceRegister);

addPlugins(map, [
    swipeComparePlugin({
        layoutTag: 'TOP_LEFT',
        displayComponent: true,
        firstLayerId: 'basemap-color',
        secondLayerId: 'sh-dop20',
        excludeLayerIds: ['wfs-municipalities'],
        orientation: 'horizontal', // 'horizontal' | 'vertical'
        initialPosition: 0.5,
    }),
]);
```

## Build & Run

Requires Node.js and `pnpm`.

```bash
pnpm install
pnpm dev
```

Other scripts:

```bash
pnpm build     # Type-check (vue-tsc) and production bundle
pnpm preview   # Serve production build locally
pnpm lint      # ESLint (@dataport/eslint-config-geodev)
```
