<template>
  <div class="metric-row">
    <div class="metric-card">
      <span class="label">Packages</span>
      <span class="value" id="stat-total">{{ totalPackages }}</span>
    </div>
    <div class="metric-card">
      <span class="label">Updates</span>
      <span class="value" id="stat-outdated">{{ outdatedCount }}</span>
    </div>
    <div class="metric-card">
      <span class="label">Vulnerable</span>
      <span class="value" id="stat-vulnerable">{{ vulnerableCount }}</span>
    </div>
    <div
      class="metric-card"
      :class="{ hidden: selectedCount === 0 }"
      id="selection-card"
    >
      <span class="label">Selected</span>
      <span class="value" id="stat-selected">{{ selectedCount }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { usePackages } from "../composables/usePackages";

const { totalPackages, outdatedCount, vulnerableCount, selectedCount } =
  usePackages();
</script>
