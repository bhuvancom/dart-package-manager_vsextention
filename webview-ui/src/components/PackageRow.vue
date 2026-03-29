<template>
  <tr>
    <td>
      <input
        type="checkbox"
        :data-package="packageName"
        :checked="selected"
        @change="handleToggle"
      />
    </td>
    <td>
      <div style="font-weight: 600">{{ packageName }}</div>
      <div
        style="
          font-size: 10px;
          color: var(--muted);
          text-transform: uppercase;
          margin-top: 4px;
        "
      >
        {{ packageData.kind || "direct" }}
      </div>
      <div
        v-if="packageData.kind === 'dev'"
        class="warning-pill"
        title="Dev dependency may be unused"
      >
        ⚠️ Possibly unused
      </div>
    </td>
    <td>{{ packageData.current || "-" }}</td>
    <td>{{ packageData.latest || "-" }}</td>
    <td style="font-size: 11px; color: var(--muted)">
      {{ packageData.size || "-" }}
    </td>
    <td>
      <span
        class="status-chip"
        :class="{
          vulnerable: packageData.hasVulnerability,
          update: packageData.outdated && !packageData.hasVulnerability,
          stable: !packageData.outdated && !packageData.hasVulnerability,
        }"
      >
        <template v-if="packageData.hasVulnerability">⚠️ Vulnerable</template>
        <template v-else-if="packageData.outdated">Update available</template>
        <template v-else>Stable</template>
      </span>
    </td>
    <td>
      <div class="actions-group">
        <button
          class="icon-btn"
          @click="handleAction('openChangelog', packageName)"
          title="Open changelog"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            width="18"
            height="18"
          >
            <path d="M6 4h9a2 2 0 0 1 2 2v14l-5-3-5 3V6a2 2 0 0 1 2-2Z" />
            <path d="M9 14h6" />
            <path d="M9 10h6" />
          </svg>
        </button>
        <button
          class="icon-btn"
          @click="handleAction('ignore', packageName)"
          title="Ignore package"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            width="18"
            height="18"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>
        <button
          class="icon-btn"
          @click="handleAction('delete', packageName)"
          title="Delete package"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            width="18"
            height="18"
          >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
          </svg>
        </button>
      </div>
    </td>
  </tr>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePackages } from "../composables/usePackages";

interface Props {
  packageName: string;
  selected?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  selected: false,
});

const emit = defineEmits<{
  "toggle-selection": [packageName: string];
  action: [action: string, packageName: string];
}>();

const { packages, ignoredPackages } = usePackages();

const packageData = computed(() => {
  return (
    packages.value[props.packageName] ||
    ignoredPackages.value[props.packageName] ||
    {}
  );
});

const handleToggle = () => {
  emit("toggle-selection", props.packageName);
};

const handleAction = (action: string, packageName: string) => {
  emit("action", action, packageName);
};
</script>
