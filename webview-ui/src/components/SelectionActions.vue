<template>
  <div class="selection-actions" id="selection-actions">
    <div class="action-pill" id="selection-summary">
      {{ selectedCount }} selected
    </div>
    <button class="btn" id="ignore-selected" @click="ignoreSelected">
      Ignore selected
    </button>
    <button class="btn" id="update-selected" @click="updateSelected">
      Update selected
    </button>
    <button class="btn btn-danger" id="remove-selected" @click="removeSelected">
      Remove selected
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePackages } from "../composables/usePackages";

const emit = defineEmits<{
  bulkIgnore: [];
  bulkUpdate: [];
  bulkRemove: [];
}>();
const { selectedCount, selected, packages } = usePackages();

const ignoreSelected = () => {
  emit("bulkIgnore");
};

const selectedUpdates = computed(() =>
  Object.entries(packages.value)
    .filter(([name]) => selected.value.has(name))
    .map(([name, pkg]) => ({
      name,
      version: pkg.latest,
    })),
);

const updateSelected = () => {
  const selectedPackages = selectedUpdates.value.filter((pkg) => pkg.version);
  if (!selectedPackages.length) return;
  emit("bulkUpdate");
};

const removeSelected = () => {
  emit("bulkRemove");
};
</script>
