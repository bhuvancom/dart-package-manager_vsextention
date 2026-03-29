<template>
  <div class="result-row">
    <div class="result-main">
      <div class="result-title">{{ result.name }}</div>
      <div class="result-meta">
        <span>Latest: {{ result.latest || "—" }}</span>
        <span>Size: {{ result.size || "Unknown" }}</span>
        <span>Uses: {{ result.uses ?? "n/a" }}</span>
      </div>
      <div class="result-tags">
        <span class="tag">{{ result.kind || "direct" }}</span>
        <span class="tag" v-if="result.outdated">Outdated</span>
        <span class="tag" v-if="result.ignored">Ignored</span>
      </div>
    </div>
    <div class="result-actions">
      <button class="btn btn-primary" @click="installPackage">Install</button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  result: {
    name: string;
    latest?: string;
    size?: string;
    uses?: string | number;
    kind?: string;
    outdated?: boolean;
    ignored?: boolean;
  };
}>();

const emit = defineEmits<{
  install: [packageName: string];
}>();

const installPackage = () => {
  emit("install", props.result.name);
};
</script>

<style scoped>
.result-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
}

.result-main {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.result-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-accent);
}

.result-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  color: var(--text-muted);
  font-size: 13px;
}

.result-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-muted);
  font-size: 12px;
}

.result-actions {
  display: flex;
  align-items: center;
}

.btn {
  min-width: 100px;
}
</style>
