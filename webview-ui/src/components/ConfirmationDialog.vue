<template>
  <div class="dialog-backdrop" @click.self="$emit('cancel')">
    <div class="dialog-card">
      <div class="dialog-header">
        <h3>{{ title }}</h3>
        <button class="close-btn" type="button" @click="$emit('cancel')">×</button>
      </div>
      <p class="dialog-message">{{ message }}</p>
      <ul v-if="details?.length" class="dialog-details">
        <li v-for="(item, index) in details" :key="index">{{ item }}</li>
      </ul>
      <div class="dialog-actions">
        <button class="btn" type="button" @click="$emit('cancel')">
          {{ secondaryLabel }}
        </button>
        <button class="btn btn-primary" type="button" @click="$emit('confirm')">
          {{ primaryLabel }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string;
  message: string;
  details?: string[];
  primaryLabel?: string;
  secondaryLabel?: string;
}>();

const primaryLabel = props.primaryLabel || "Confirm";
const secondaryLabel = props.secondaryLabel || "Cancel";
</script>

<style scoped>
.dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(10, 10, 15, 0.72);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.dialog-card {
  width: min(520px, calc(100% - 40px));
  background: rgba(20, 22, 28, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.32);
  padding: 24px;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.dialog-header h3 {
  margin: 0;
  font-size: 20px;
  color: var(--text-accent);
}

.close-btn {
  border: none;
  background: transparent;
  color: var(--text);
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}

.dialog-message {
  margin: 0;
  color: var(--text);
  line-height: 1.6;
  margin-bottom: 18px;
}

.dialog-details {
  margin: 0 0 20px;
  padding-left: 18px;
  color: var(--text-muted);
  list-style: disc;
  display: grid;
  gap: 8px;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn {
  padding: 10px 18px;
  border-radius: 999px;
}

.btn-primary {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}
</style>
