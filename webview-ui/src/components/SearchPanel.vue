<template>
  <div :class="['search-panel glass-panel', { focused: isFocused }]">
    <div class="search-input-group">
      <input
        type="text"
        v-model="searchQuery"
        @focus="onFocus"
        @blur="onBlur"
        placeholder="Search packages..."
        class="search-input"
      />
      <button class="btn btn-primary search-btn" @click="performSearch">
        <span class="icon">🔍</span>
        Search
      </button>
    </div>
    <div class="search-filters">
      <label class="checkbox-group">
        <input type="checkbox" v-model="searchOutdated" />
        Outdated only
      </label>
      <label class="checkbox-group">
        <input type="checkbox" v-model="searchIgnored" />
        Include ignored
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const searchQuery = ref("");
const searchOutdated = ref(false);
const searchIgnored = ref(false);
const isFocused = ref(false);

const emit = defineEmits<{
  search: [query: string, filters: { outdated: boolean; ignored: boolean }];
  focus: [];
  blur: [];
}>();

const performSearch = () => {
  emit("search", searchQuery.value, {
    outdated: searchOutdated.value,
    ignored: searchIgnored.value,
  });
};

const onFocus = () => {
  isFocused.value = true;
  emit("focus");
};

const onBlur = () => {
  isFocused.value = false;
  emit("blur");
};
</script>

<style scoped>
.search-panel {
  transition: all 0.2s ease;
  max-width: 900px;
  margin: 0 auto 16px;
  position: relative;
  width: min(100%, 920px);
  z-index: 1;
}

.search-panel.focused {
  transform: none;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.28);
}

.search-filters {
  display: flex;
  gap: 16px;
  opacity: 0;
  max-height: 0;
  overflow: hidden;
  transition:
    opacity 0.2s ease,
    max-height 0.2s ease;
}

.search-panel.focused .search-filters {
  opacity: 1;
  max-height: 80px;
  margin-top: 14px;
}
</style>
