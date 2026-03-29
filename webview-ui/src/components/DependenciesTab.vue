<template>
  <div class="table-container glass-panel">
    <table id="package-table">
      <thead>
        <tr>
          <th width="40">
            <input type="checkbox" id="select-all" @change="handleSelectAll" />
          </th>
          <th>Package</th>
          <th>Current</th>
          <th>Latest</th>
          <th>Size</th>
          <th>Status</th>
          <th width="160">Actions</th>
        </tr>
      </thead>
      <tbody id="package-list">
        <PackageRow
          v-for="packageName in packageNames"
          :key="packageName"
          :package-name="packageName"
          :selected="isSelected(packageName)"
          @toggle-selection="toggleSelection"
          @action="handleAction"
        />
        <tr v-if="packageNames.length === 0">
          <td colspan="7" style="padding: 20px; color: var(--muted)">
            No packages found.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePackages } from "../composables/usePackages";
import PackageRow from "./PackageRow.vue";

const { packages, toggleSelection, selectAll, deselectAll, isSelected } =
  usePackages();

const packageNames = computed(() => Object.keys(packages.value));

const handleSelectAll = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.checked) {
    selectAll();
  } else {
    deselectAll();
  }
};

const handleAction = (action: string, packageName: string) => {
  // Handle package actions (ignore, delete, etc.)
  console.log("Package action:", action, packageName);
};
</script>
