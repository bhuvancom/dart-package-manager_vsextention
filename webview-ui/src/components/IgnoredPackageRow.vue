<template>
  <tr>
    <td>{{ packageName }}</td>
    <td>{{ currentVersion }}</td>
    <td>{{ latestVersion }}</td>
    <td>{{ size }}</td>
    <td><span class="status-badge ignored">Ignored</span></td>
    <td>
      <button class="btn btn-sm btn-primary" @click="unignore">Unignore</button>
    </td>
  </tr>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePackages } from "../composables/usePackages";

interface Props {
  packageName: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  action: [action: string, packageName: string];
}>();

const { ignoredPackages } = usePackages();

const pkg = computed(() => ignoredPackages.value[props.packageName] || {});

const currentVersion = computed(() => pkg.value.current || "Unknown");
const latestVersion = computed(() => pkg.value.latest || "Unknown");
const size = computed(() => pkg.value.size || "Unknown");

const unignore = () => {
  emit("action", "unignore", props.packageName);
};
</script>
