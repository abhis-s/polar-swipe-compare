<template>
  <button
    type="button"
    class="psc-map-btn"
    :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
    :aria-pressed="isDark"
    @click="toggleTheme"
  >
    <MaterialIcon
      :name="isDark ? 'light_mode' : 'dark_mode'"
      :size="20"
    />
  </button>
</template>

<script setup lang="ts">
import { useCoreStore } from '@polar/polar/store';
import { computed } from 'vue';

import MaterialIcon from '../shared/MaterialIcon.vue';
import { appPreferences } from '../shared/PreferenceStorage';

const coreStore = useCoreStore();

const isDark = computed(() => {
	if (coreStore.colorScheme === 'dark') {return true;}
	if (coreStore.colorScheme === 'light') {return false;}
	return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
});

function toggleTheme() {
	const next = isDark.value ? 'light' : 'dark';
	coreStore.colorScheme = next;
	appPreferences.setTheme(next);
}
</script>
