<template>
  <div
    v-if="showControls"
    class="psc-panel"
    :class="{
      'psc-panel--inactive': !enabled,
      'psc-panel--compact': !enabled || isCollapsed,
    }"
  >
    <div class="psc-panel__header">
      <div class="psc-panel__title-group">
        <MaterialIcon
          name="compare"
          :size="20"
          class="psc-panel__icon"
          :class="{ 'psc-panel__icon--vertical': orientation === 'vertical' }"
        />
        <h2 class="psc-panel__title">
          {{ $t('title', { ns: PluginId }) }}
        </h2>
      </div>

      <div class="psc-panel__header-actions">
        <button
          type="button"
          role="switch"
          class="psc-switch"
          :aria-checked="enabled"
          :aria-label="$t('toggleActive', { ns: PluginId })"
          @click="onToggleEnabled"
        >
          <span
            class="psc-switch__thumb"
            aria-hidden="true"
          />
        </button>
        <button
          v-if="enabled"
          type="button"
          class="psc-icon-btn"
          :aria-expanded="!isCollapsed"
          :aria-label="
            isCollapsed
              ? $t('expandControls', { ns: PluginId })
              : $t('collapseControls', { ns: PluginId })
          "
          @click="isCollapsed = !isCollapsed"
        >
          <MaterialIcon
            :name="isCollapsed ? 'keyboard_arrow_down' : 'keyboard_arrow_up'"
            :size="20"
          />
        </button>
      </div>
    </div>

    <div
      v-if="enabled && !isCollapsed"
      class="psc-panel__body"
    >
      <div
        class="psc-segmented"
        role="group"
        :aria-label="$t('orientation', { ns: PluginId })"
      >
        <span
          class="psc-segmented__indicator"
          :class="{ 'psc-segmented__indicator--vertical': orientation === 'vertical' }"
          aria-hidden="true"
        />
        <button
          type="button"
          class="psc-segmented__btn"
          :aria-pressed="orientation === 'horizontal'"
          @click="onSelectOrientation('horizontal')"
        >
          <MaterialIcon
            name="splitscreen_left"
            :size="16"
          />
          {{ $t('horizontal', { ns: PluginId }) }}
        </button>
        <button
          type="button"
          class="psc-segmented__btn"
          :aria-pressed="orientation === 'vertical'"
          @click="onSelectOrientation('vertical')"
        >
          <MaterialIcon
            name="splitscreen_top"
            :size="16"
          />
          {{ $t('vertical', { ns: PluginId }) }}
        </button>
      </div>

      <div class="psc-layers">
        <div class="psc-layer-slot">
          <label
            class="psc-layer-slot__label"
            :for="firstSelectId"
          >
            {{
              orientation === 'horizontal'
                ? $t('firstLayerHorizontal', { ns: PluginId })
                : $t('firstLayerVertical', { ns: PluginId })
            }}
          </label>
          <select
            :id="firstSelectId"
            class="psc-select"
            :value="firstLayerId"
            @change="onFirstLayerChange"
          >
            <option
              v-for="layer in availableLayers"
              :key="layer.id"
              :value="layer.id"
            >
              {{ layer.name }}
            </option>
          </select>
        </div>

        <button
          type="button"
          class="psc-swap-btn"
          :aria-label="$t('swapLayers', { ns: PluginId })"
          @click="onSwapLayers"
        >
          <MaterialIcon
            name="swap_horiz"
            :size="18"
            class="psc-swap-btn__icon"
            :class="{ 'psc-swap-btn__icon--vertical': orientation === 'vertical' }"
          />
        </button>

        <div class="psc-layer-slot">
          <label
            class="psc-layer-slot__label"
            :for="secondSelectId"
          >
            {{
              orientation === 'horizontal'
                ? $t('secondLayerHorizontal', { ns: PluginId })
                : $t('secondLayerVertical', { ns: PluginId })
            }}
          </label>
          <select
            :id="secondSelectId"
            class="psc-select"
            :value="secondLayerId"
            @change="onSecondLayerChange"
          >
            <option
              v-for="layer in availableLayers"
              :key="layer.id"
              :value="layer.id"
            >
              {{ layer.name }}
            </option>
          </select>
        </div>
      </div>

      <div class="psc-split">
        <div class="psc-split__header">
          <div class="psc-split__meta">
            <label
              class="psc-label"
              :for="sliderId"
            >{{ $t('splitPosition', { ns: PluginId }) }}</label>
            <span class="psc-ratio">
              {{ percentDisplay }}%<span class="psc-ratio__sep">/</span>{{ 100 - percentDisplay }}%
            </span>
          </div>
          <button
            type="button"
            class="psc-center-btn"
            :disabled="isCentered"
            @click="onResetSplit"
          >
            {{ $t('resetSplit', { ns: PluginId }) }}
          </button>
        </div>
        <input
          :id="sliderId"
          ref="rangeInputRef"
          class="psc-range"
          type="range"
          min="0"
          max="100"
          step="1"
          :value="percentDisplay"
          :aria-valuetext="rangeValueText"
          @input="onRangeInput"
        >
      </div>
    </div>

    <div
      class="psc-visually-hidden"
      aria-live="polite"
    >
      {{ announcement }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { useTranslation } from 'i18next-vue';
import { storeToRefs } from 'pinia';
import { computed, onMounted, ref, useId, watch } from 'vue';

import MaterialIcon from '../../shared/MaterialIcon.vue';
import { useLiveAnnouncer } from '../../shared/useLiveAnnouncer';
import { useSwipeCompareStore } from '../store';
import { PluginId, type SwipeOrientation } from '../types';

const { t } = useTranslation(PluginId);
const store = useSwipeCompareStore();

const {
	availableLayers,
	enabled,
	orientation,
	position,
	firstLayerId,
	secondLayerId,
	firstLayerName,
	secondLayerName,
	collapsed: isCollapsed,
	showControls,
} = storeToRefs(store);

const instanceId = useId();
const firstSelectId = `${instanceId}-first`;
const secondSelectId = `${instanceId}-second`;
const sliderId = `${instanceId}-slider`;

const rangeInputRef = ref<HTMLInputElement | null>(null);
const { announcement, announce } = useLiveAnnouncer();

const percentDisplay = computed(() => Math.round(position.value * 100));
const isCentered = computed(() => percentDisplay.value === 50);

const rangeValueText = computed(() => {
	const firstPct = percentDisplay.value;
	return `${firstPct}% ${firstLayerName.value}, ${100 - firstPct}% ${secondLayerName.value}`;
});

function syncSliderCssProps() {
	const el = rangeInputRef.value;
	if (!el) {return;}
	el.style.setProperty('--attr-min', el.min || '0');
	el.style.setProperty('--attr-max', el.max || '100');
	el.style.setProperty('--control-value', String(percentDisplay.value));
}

function onFirstLayerChange(event: Event) {
	store.selectFirstLayer((event.target as HTMLSelectElement).value);
}

function onSecondLayerChange(event: Event) {
	store.selectSecondLayer((event.target as HTMLSelectElement).value);
}

function onRangeInput(event: Event) {
	store.setPosition(Number((event.target as HTMLInputElement).value) / 100);
	syncSliderCssProps();
}

function onSelectOrientation(next: SwipeOrientation) {
	if (orientation.value === next) {return;}
	store.setOrientation(next);
	announce(
		next === 'horizontal'
			? t('announcedOrientationHorizontal')
			: t('announcedOrientationVertical'),
	);
}

function onToggleEnabled() {
	const next = !enabled.value;
	store.setEnabled(next);
	if (next) {isCollapsed.value = false;}
	announce(next ? t('announcedEnabled') : t('announcedDisabled'));
}

function onSwapLayers() {
	store.swapLayers();
	announce(t('announcedSwapped'));
}

function onResetSplit() {
	if (isCentered.value) {return;}
	store.resetPosition();
	announce(t('announcedReset'));
}

watch([percentDisplay, isCollapsed, enabled], () => {
	window.requestAnimationFrame(syncSliderCssProps);
});

onMounted(syncSliderCssProps);
</script>
