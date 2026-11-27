<template>
  <Teleport
    v-if="overlayHost && enabled"
    :to="overlayHost"
  >
    <div
      ref="overlayRef"
      class="psc-overlay"
      :class="{ 'psc-overlay--dragging': isDragging }"
      :style="overlayStyle"
    >
      <template v-if="showLayerBadges">
        <div
          v-if="firstLayerName"
          class="psc-badge"
          :class="[
            orientation === 'horizontal' ? 'psc-badge--left' : 'psc-badge--top',
            { 'psc-badge--hidden': position <= 0.12 },
          ]"
        >
          {{ firstLayerName }}
        </div>
        <div
          v-if="secondLayerName"
          class="psc-badge"
          :class="[
            orientation === 'horizontal' ? 'psc-badge--right' : 'psc-badge--bottom',
            { 'psc-badge--hidden': position >= 0.88 },
          ]"
        >
          {{ secondLayerName }}
        </div>
      </template>

      <div
        ref="dividerRef"
        class="psc-divider"
        :class="[
          orientation === 'horizontal' ? 'psc-divider--horizontal' : 'psc-divider--vertical',
          { 'psc-dragging': isDragging },
        ]"
        :style="dividerStyle"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @lostpointercapture="onLostPointerCapture"
      >
        <div
          class="psc-divider__line"
          aria-hidden="true"
        />
        <button
          type="button"
          class="psc-handle"
          :class="{ 'psc-dragging': isDragging }"
          :aria-label="
            orientation === 'horizontal'
              ? $t('handleLabelHorizontal', { ns: PluginId })
              : $t('handleLabelVertical', { ns: PluginId })
          "
          @dblclick.stop="store.resetPosition"
          @keydown="onHandleKeyDown"
        >
          <MaterialIcon
            :name="orientation === 'horizontal' ? 'code' : 'unfold_more'"
            :size="22"
          />
        </button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { useCoreStore } from '@polar/polar/store';
import { storeToRefs } from 'pinia';
import { computed, onMounted, ref, watch } from 'vue';

import MaterialIcon from '../../shared/MaterialIcon.vue';
import { useSwipeCompareStore } from '../store';
import { PluginId } from '../types';

const coreStore = useCoreStore();
const store = useSwipeCompareStore();

const { enabled, orientation, position, firstLayerName, secondLayerName, showLayerBadges } =
	storeToRefs(store);

const isDragging = ref(false);
const overlayRef = ref<HTMLElement | null>(null);
const dividerRef = ref<HTMLElement | null>(null);
const overlayHost = ref<HTMLElement | null>(null);

const overlayStyle = computed(() => ({
	'--psc-split': `${position.value * 100}%`,
}));

const dividerStyle = computed(() => {
	const pct = `${position.value * 100}%`;
	return orientation.value === 'horizontal' ? { left: pct } : { top: pct };
});

function resolveOverlayHost() {
	const root = coreStore.shadowRoot;
	if (!root) {return;}
	overlayHost.value =
		root.querySelector<HTMLElement>('.polar-ui-layer') ??
		root.querySelector<HTMLElement>('.polar-wrapper');
}

function updatePositionFromPointer(clientX: number, clientY: number) {
	const overlay = overlayRef.value;
	if (!overlay) {return;}
	const rect = overlay.getBoundingClientRect();
	if (rect.width <= 0 || rect.height <= 0) {return;}

	if (orientation.value === 'horizontal') {
		store.setPosition((clientX - rect.left) / rect.width);
	} else {
		store.setPosition((clientY - rect.top) / rect.height);
	}
}

function onPointerDown(event: PointerEvent) {
	if (event.button !== 0) {return;}
	const divider = dividerRef.value;
	if (!divider) {return;}

	event.stopPropagation();
	divider.setPointerCapture(event.pointerId);
	isDragging.value = true;
	updatePositionFromPointer(event.clientX, event.clientY);
}

function onPointerMove(event: PointerEvent) {
	const divider = dividerRef.value;
	if (!divider || !divider.hasPointerCapture(event.pointerId)) {return;}
	event.stopPropagation();
	updatePositionFromPointer(event.clientX, event.clientY);
}

function onLostPointerCapture() {
	isDragging.value = false;
}

function onHandleKeyDown(event: KeyboardEvent) {
	const step = event.shiftKey ? 0.1 : 0.02;
	const isHorizontal = orientation.value === 'horizontal';

	if ((isHorizontal && event.key === 'ArrowLeft') || (!isHorizontal && event.key === 'ArrowUp')) {
		event.preventDefault();
		store.setPosition(position.value - step);
	} else if (
		(isHorizontal && event.key === 'ArrowRight') ||
		(!isHorizontal && event.key === 'ArrowDown')
	) {
		event.preventDefault();
		store.setPosition(position.value + step);
	} else if (event.key === 'Home') {
		event.preventDefault();
		store.setPosition(0);
	} else if (event.key === 'End') {
		event.preventDefault();
		store.setPosition(1);
	}
}

watch(
	() => coreStore.shadowRoot,
	() => resolveOverlayHost(),
	{ immediate: true },
);

onMounted(resolveOverlayHost);
</script>
