<template>
  <div class="table-container glass-panel">
    <table id="ignored-table">
      <thead>
        <tr>
          <th>Package</th>
          <th>Current</th>
          <th>Latest</th>
          <th>Size</th>
          <th>Status</th>
          <th width="120">Actions</th>
        </tr>
      </thead>
      <tbody id="ignored-list">
        <IgnoredPackageRow
          v-for="name in ignoredNames"
          :key="name"
          :package-name="name"
          @action="handleAction"
        />
        <tr v-if="ignoredNames.length === 0">
          <td colspan="6" style="padding: 20px; color: var(--muted)">
            No ignored packages.
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { usePackages } from "../composables/usePackages";
import IgnoredPackageRow from "./IgnoredPackageRow.vue";

const { ignoredNames } = usePackages();

const handleAction = (action: string, packageName: string) => {
  console.log("Ignored action:", action, packageName);
};
</script>
