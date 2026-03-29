<template>
  <nav class="tabs">
    <button
      class="tab-btn"
      :class="{ active: currentTab === 'dependencies' }"
      @click="switchTab('dependencies')"
    >
      Dependencies
    </button>
    <button
      class="tab-btn"
      :class="{ active: currentTab === 'ignored' }"
      @click="switchTab('ignored')"
    >
      Ignored
    </button>
  </nav>
</template>

<script setup lang="ts">
import { usePackages } from "../composables/usePackages";

const { currentTab } = usePackages();

const switchTab = (tab: "dependencies" | "ignored") => {
  currentTab.value = tab;
};
</script>
