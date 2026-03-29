<template>
  <div class="search-results glass-panel">
    <div class="results-header">
      <h3>Search Results</h3>
      <span class="results-count">{{ results.length }} packages found</span>
    </div>
    <div class="results-list">
      <SearchResultRow
        v-for="pkg in results"
        :key="pkg.name"
        :result="pkg"
        @install="handleInstall"
      />
      <div v-if="results.length === 0 && hasSearched" class="no-results">
        No packages found matching your search.
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SearchResultRow from "./SearchResultRow.vue";

interface SearchResult {
  name: string;
  current?: string;
  latest?: string;
  size?: string;
  outdated?: boolean;
  ignored?: boolean;
  hasVulnerability?: boolean;
  kind?: string;
  uses?: string | number;
}

interface Props {
  results: SearchResult[];
  hasSearched: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  install: [packageName: string];
}>();

const handleInstall = (packageName: string) => {
  emit("install", packageName);
};
</script>

<style scoped>
.search-results {
  max-width: 900px;
  margin: 0 auto 24px;
}

.results-list {
  display: grid;
  gap: 12px;
}

.no-results {
  text-align: center;
  padding: 40px;
  color: var(--text-muted);
}
</style>
