<template>
  <div id="app" class="app">
    <Header @checkVulnerabilities="handleVulnerabilityCheck" />
    <MetricsRow />
    <Tabs />
    <SelectionActions
      v-if="selectedCount > 0"
      @bulkIgnore="handleBulkIgnore"
      @bulkUpdate="handleBulkUpdate"
      @bulkRemove="handleBulkRemove"
    />
    <DependenciesTab
      v-if="currentTab === 'dependencies'"
      @action="handleAction"
    />
    <IgnoredTab v-else-if="currentTab === 'ignored'" @action="handleAction" />
    <SearchPanel
      @search="handleSearch"
      @focus="handleSearchFocus"
      @blur="handleSearchBlur"
    />
    <SearchResults
      v-if="searchQuery.trim().length > 0 && hasSearched"
      :results="searchResults"
      :has-searched="hasSearched"
      @install="handleInstall"
    />
    <ConfirmationDialog
      v-if="confirmation.visible"
      :title="confirmation.title"
      :message="confirmation.message"
      :details="confirmation.details"
      :primaryLabel="confirmation.primaryLabel"
      :secondaryLabel="confirmation.secondaryLabel"
      @confirm="
        () => {
          confirmation.onConfirm();
          closeConfirmation();
        }
      "
      @cancel="closeConfirmation"
    />
    <LoadingOverlay :visible="isLoading" :message="loadingMessage" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { usePackages } from "./composables/usePackages";
import Header from "./components/Header.vue";
import MetricsRow from "./components/MetricsRow.vue";
import Tabs from "./components/Tabs.vue";
import SelectionActions from "./components/SelectionActions.vue";
import DependenciesTab from "./components/DependenciesTab.vue";
import IgnoredTab from "./components/IgnoredTab.vue";
import SearchPanel from "./components/SearchPanel.vue";
import SearchResults from "./components/SearchResults.vue";
import ConfirmationDialog from "./components/ConfirmationDialog.vue";
import LoadingOverlay from "./components/LoadingOverlay.vue";

const {
  selectedCount,
  selected,
  currentTab,
  packages,
  ignoredPackages,
  updateData,
} = usePackages();

const searchResults = ref<any[]>([]);
const searchQuery = ref("");
const isSearchFocused = ref(false);
const hasSearched = ref(false);
const isLoading = ref(false);
const loadingMessage = ref("Loading...");
const isVsCodeWebview = ref(false);
const confirmation = ref<{
  visible: boolean;
  title: string;
  message: string;
  details: string[];
  primaryLabel: string;
  secondaryLabel: string;
  onConfirm: () => void;
}>({
  visible: false,
  title: "",
  message: "",
  details: [],
  primaryLabel: "Confirm",
  secondaryLabel: "Cancel",
  onConfirm: () => {},
});

const getVscodeApi = () => (window as any).vscode;

const handleWebviewMessage = (event: MessageEvent) => {
  const message = event.data;
  if (!message) return;

  switch (message.command) {
    case 'loading':
    case 'loading_bg':
      isLoading.value = true;
      loadingMessage.value = 'Preparing environment...';
      break;

    case 'packages':
      isLoading.value = false;
      const parsedPackages: Record<string, any> = {};
      (message.data || []).forEach((pkg: any) => {
        parsedPackages[pkg.name] = {
          current: pkg.currentVersion || '-',
          latest: pkg.latestVersion || '-',
          size: pkg.size || '-',
          outdated: pkg.canUpdate || false,
          ignored: false,
          hasVulnerability: pkg.hasVulnerability || false,
          canUpdate: pkg.canUpdate || false,
          kind: pkg.kind || 'direct'
        };
      });

      const parsedIgnored: Record<string, any> = {};
      (message.ignored || []).forEach((pkg: any) => {
        parsedIgnored[pkg.name] = {
          current: pkg.currentVersion || '-',
          latest: pkg.latestVersion || '-',
          size: pkg.size || '-',
          outdated: pkg.canUpdate || false,
          ignored: true,
          hasVulnerability: pkg.hasVulnerability || false,
          canUpdate: pkg.canUpdate || false,
          kind: pkg.kind || 'direct'
        };
      });

      updateData({
        packages: parsedPackages,
        ignoredPackages: parsedIgnored,
        ignoredNames: message.ignoredNames || [],
        environment: message.env || { dart: 'Unknown', flutter: 'Unknown' }
      });
      break;

    case 'error':
      isLoading.value = false;
      openConfirmation({
        title: 'Error',
        message: message.message || 'An unknown error occurred.',
        primaryLabel: 'OK',
        onConfirm: () => {}
      });
      break;

    case 'searchResults':
      searchResults.value = normalizeSearchResults(message.data || []);
      isLoading.value = false;
      hasSearched.value = true;
      break;
  }
};

const sendSearchRequest = (query: string) => {
  getVscodeApi()?.postMessage({ command: "searchPackages", query });
};

const simulateVulnerabilityCheck = async () => {
  isLoading.value = true;
  loadingMessage.value = "Checking vulnerabilities...";

  const vulnerabilityMap: Record<string, boolean> = {
    http: true,
    provider: false,
    flutter_test: true,
  };

  await new Promise((resolve) => setTimeout(resolve, 700));

  packages.value = Object.fromEntries(
    Object.entries(packages.value).map(([name, pkg]) => [
      name,
      {
        ...pkg,
        hasVulnerability: vulnerabilityMap[name] ?? false,
      },
    ]),
  );

  ignoredPackages.value = Object.fromEntries(
    Object.entries(ignoredPackages.value).map(([name, pkg]) => [
      name,
      {
        ...pkg,
        hasVulnerability: vulnerabilityMap[name] ?? false,
      },
    ]),
  );

  isLoading.value = false;
};

const handleVulnerabilityCheck = () => {
  if (isVsCodeWebview.value) {
    getVscodeApi()?.postMessage({ command: "checkVulnerabilities" });
  } else {
    simulateVulnerabilityCheck();
  }
};

const openConfirmation = (options: {
  title: string;
  message: string;
  details?: string[];
  primaryLabel?: string;
  secondaryLabel?: string;
  onConfirm: () => void;
}) => {
  confirmation.value = {
    visible: true,
    title: options.title,
    message: options.message,
    details: options.details ?? [],
    primaryLabel: options.primaryLabel ?? "Confirm",
    secondaryLabel: options.secondaryLabel ?? "Cancel",
    onConfirm: options.onConfirm,
  };
};

const closeConfirmation = () => {
  confirmation.value.visible = false;
};

const selectedUpdates = computed(() =>
  Object.entries(packages.value)
    .filter(([name]) => selected.value.has(name))
    .map(([name, pkg]) => ({
      name,
      current: pkg.current,
      latest: pkg.latest,
    })),
);

const demoPackages = {
  http: {
    current: "0.14.0",
    latest: "0.15.0",
    size: "120 KB",
    outdated: true,
    ignored: false,
    hasVulnerability: false,
    kind: "direct",
  },
  provider: {
    current: "6.0.5",
    latest: "6.0.5",
    size: "95 KB",
    outdated: false,
    ignored: false,
    hasVulnerability: false,
    kind: "direct",
  },
  flutter_test: {
    current: "0.0.0",
    latest: "0.0.1",
    size: "45 KB",
    outdated: true,
    ignored: false,
    hasVulnerability: false,
    kind: "dev",
  },
};

const demoIgnoredPackages = {
  unused_package: {
    current: "1.2.3",
    latest: "1.2.3",
    size: "36 KB",
    outdated: false,
    ignored: true,
    hasVulnerability: false,
    kind: "direct",
  },
};

onMounted(() => {
  isVsCodeWebview.value = !!getVscodeApi()?.postMessage;
  window.addEventListener("message", handleWebviewMessage);
if (isVsCodeWebview.value) {
    console.log('should show real');
  } else {
    console.log('should show demo');
    updateData({
      packages: demoPackages,
      ignoredPackages: demoIgnoredPackages,
      ignoredNames: ["unused_package"],
      environment: {
        dart: "3.3.0",
        flutter: "3.13.0",
      },
    });
  }
});

onUnmounted(() => {
  window.removeEventListener("message", handleWebviewMessage);
});

const pubDevSearchEndpoint = "https://pub.dev/api/search";

const normalizeSearchResults = (items: any[]) =>
  items.map((item) => ({
    name: item.package || item.name || item.id || "",
    current: item.current || item.version || "",
    latest: item.latest || item.latestVersion || "",
    size: item.size || item.archiveSize || "",
    uses: item.score?.popularity || item.popularity || "n/a",
    outdated: item.outdated ?? item.needsUpdate ?? false,
    ignored: item.ignored ?? false,
    hasVulnerability: item.hasVulnerability ?? false,
    kind: item.kind || "direct",
  }));

const fallbackSearch = (
  query: string,
  filters: { outdated: boolean; ignored: boolean },
) => {
  const allPackages = { ...packages.value, ...ignoredPackages.value };
  return Object.entries(allPackages)
    .filter(([name, pkg]: [string, any]) => {
      const matchesQuery =
        query === "" || name.toLowerCase().includes(query.toLowerCase());
      const matchesOutdated = !filters.outdated || pkg.outdated;
      const matchesIgnored = filters.ignored || !pkg.ignored;
      return matchesQuery && matchesOutdated && matchesIgnored;
    })
    .map(([name, pkg]: [string, any]) => ({
      name,
      ...pkg,
    }));
};

const handleSearch = async (
  query: string,
  filters: { outdated: boolean; ignored: boolean },
) => {
  searchQuery.value = query;
  hasSearched.value = query.trim().length > 0;
  isLoading.value = true;
  loadingMessage.value = "Searching packages...";

  if (query.trim().length > 0) {
    if (isVsCodeWebview.value) {
      sendSearchRequest(query);
    } else {
      searchResults.value = fallbackSearch(query, filters);
      isLoading.value = false;
    }
  } else {
    searchResults.value = [];
    isLoading.value = false;
  }
};

const handleSearchFocus = () => {
  isSearchFocused.value = true;
};

const handleSearchBlur = () => {
  isSearchFocused.value = false;
};

const handleAction = (action: string, packageName: string) => {
  if (action === "openChangelog") {
    getVscodeApi()?.postMessage({
      command: "openChangelog",
      package: packageName,
    });
    return;
  }

  if (action === "ignore") {
    openConfirmation({
      title: "Ignore package",
      message: `Ignore ${packageName}?`,
      details: [`Package: ${packageName}`],
      primaryLabel: "Ignore",
      secondaryLabel: "Cancel",
      onConfirm: () => {
        getVscodeApi()?.postMessage({
          command: "ignorePackage",
          package: packageName,
        });
      },
    });
    return;
  }

  if (action === "delete") {
    openConfirmation({
      title: "Remove package",
      message: `Delete ${packageName} from pubspec?`,
      details: [`Package: ${packageName}`],
      primaryLabel: "Remove",
      secondaryLabel: "Cancel",
      onConfirm: () => {
        getVscodeApi()?.postMessage({
          command: "remove",
          package: packageName,
        });
      },
    });
    return;
  }

  console.log("Unhandled app action:", action, packageName);
};

const handleBulkIgnore = () => {
  const selectedPackages = Array.from(selected.value);
  if (!selectedPackages.length) return;

  openConfirmation({
    title: "Ignore selected packages",
    message: `Ignore ${selectedPackages.length} selected package(s)?`,
    details: selectedPackages.map((name) => `Package: ${name}`),
    primaryLabel: "Ignore",
    secondaryLabel: "Cancel",
    onConfirm: () => {
      getVscodeApi()?.postMessage({
        command: "bulkIgnore",
        packages: selectedPackages,
      });
    },
  });
};

const handleBulkUpdate = () => {
  const selectedPackages = selectedUpdates.value.filter((pkg) => pkg.latest);
  if (!selectedPackages.length) return;

  openConfirmation({
    title: "Update selected packages",
    message: `Update ${selectedPackages.length} package(s) to the newest versions?`,
    details: selectedPackages.map(
      (pkg) => `${pkg.name}: ${pkg.current} → ${pkg.latest}`,
    ),
    primaryLabel: "Update",
    secondaryLabel: "Cancel",
    onConfirm: () => {
      getVscodeApi()?.postMessage({
        command: "bulkUpdate",
        packages: selectedPackages.map((pkg) => ({
          name: pkg.name,
          version: pkg.latest,
        })),
      });
    },
  });
};

const handleBulkRemove = () => {
  const selectedPackages = Array.from(selected.value);
  if (!selectedPackages.length) return;

  openConfirmation({
    title: "Remove selected packages",
    message: `Remove ${selectedPackages.length} selected package(s)?`,
    details: selectedPackages.map((name) => `Package: ${name}`),
    primaryLabel: "Remove",
    secondaryLabel: "Cancel",
    onConfirm: () => {
      getVscodeApi()?.postMessage({
        command: "bulkRemove",
        packages: selectedPackages,
      });
    },
  });
};

const handleInstall = (packageName: string) => {
  console.log("Install package:", packageName);
  // TODO: wire install flow for selected package
};
</script>

<style>
/* Global CSS Variables for Dark Theme */
:root {
  --bg-primary: #1e1e1e;
  --bg-secondary: #252526;
  --bg-tertiary: #2d2d30;
  --bg-hover: #37373d;
  --bg-active: #007acc;
  --text: #cccccc;
  --text-muted: #999999;
  --text-accent: #ffffff;
  --border: #3e3e42;
  --border-light: #454545;
  --accent: #007acc;
  --success: #4ec9b0;
  --warning: #d7ba7d;
  --error: #f44747;
  --shadow: rgba(0, 0, 0, 0.3);
  --muted: #999999;
}

/* Base App Styles */
.app {
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background: var(--bg-primary);
  color: var(--text);
  min-height: 100vh;
  padding: 20px;
  padding-bottom: 40px;
  box-sizing: border-box;
}

/* Glass Panel Effect */
.glass-panel {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(10px);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 4px 12px var(--shadow);
}

/* Button Styles */
.btn {
  background: var(--bg-secondary);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 8px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
}

.btn:hover {
  background: var(--bg-hover);
  border-color: var(--accent);
}

.btn-primary {
  background: var(--accent);
  color: white;
  border-color: var(--accent);
}

.btn-primary:hover {
  background: #005a9e;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
}

.btn-danger {
  background: var(--error);
  color: white;
  border-color: var(--error);
}

.btn-danger:hover {
  background: #d13438;
}

.header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.title-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.project-name {
  margin: 0;
  font-size: 24px;
  color: var(--text-accent);
}

.env-bar {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.env-pill {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-muted);
  font-size: 13px;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.tabs {
  display: inline-flex;
  gap: 10px;
  margin-bottom: 16px;
}

.tab-btn {
  border: 1px solid var(--border);
  background: var(--bg-secondary);
  color: var(--text);
  padding: 10px 18px;
  border-radius: 8px;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.tab-btn.active,
.tab-btn:hover {
  background: var(--bg-hover);
  border-color: var(--accent);
}

.metric-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin: 20px 0;
}

.metric-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-card.hidden {
  display: none;
}

.metric-card .label {
  font-size: 12px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.metric-card .value {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-accent);
}

.selection-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 16px;
}

.action-pill {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid var(--border);
  border-radius: 20px;
  padding: 10px 16px;
  color: var(--text-accent);
  font-weight: 600;
}

/* Status Badges */
.status-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.up-to-date {
  background: var(--success);
  color: #1e1e1e;
}

.status-badge.outdated {
  background: var(--warning);
  color: #1e1e1e;
}

.status-badge.ignored {
  background: var(--text-muted);
  color: var(--bg-primary);
}

.status-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 96px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.status-chip.vulnerable {
  background: var(--error);
  color: white;
}

.status-chip.update {
  background: var(--warning);
  color: #1e1e1e;
}

.status-chip.stable {
  background: var(--success);
  color: #1e1e1e;
}

.warning-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  margin-top: 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-muted);
  font-size: 11px;
}

.actions-group {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg-secondary);
  color: var(--text);
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease;
}

.icon-btn:hover {
  background: var(--bg-hover);
  border-color: var(--accent);
}

.icon-btn svg {
  width: 18px;
  height: 18px;
}

.hidden {
  display: none !important;
}

.results-list {
  display: grid;
  gap: 10px;
}

.spinner-xs {
  width: 14px;
  height: 14px;
  border: 2px solid var(--border);
  border-top: 2px solid var(--accent);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Table Styles */
.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin: 0;
}

th,
td {
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  border-bottom: 1px solid var(--border);
}

th {
  background: var(--bg-tertiary);
  font-weight: 600;
  color: var(--text-accent);
}

tr:hover {
  background: var(--bg-hover);
}

/* Search Panel */
.search-panel {
  margin-bottom: 20px;
}

.search-input-group {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.search-input {
  flex: 1;
  padding: 8px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border);
  border-radius: 4px;
  color: var(--text);
  font-size: 14px;
}

.search-input:focus {
  outline: none;
  border-color: var(--accent);
}

.search-btn {
  display: flex;
  align-items: center;
  gap: 8px;
}

.search-filters {
  display: flex;
  gap: 16px;
}

.checkbox-group {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
}

.checkbox-group input[type="checkbox"] {
  margin: 0;
}

/* Results Styles */
.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.results-header h3 {
  margin: 0;
  color: var(--text-accent);
}

.results-count {
  color: var(--text-muted);
  font-size: 14px;
}

.no-results {
  text-align: center;
  padding: 40px;
  color: var(--text-muted);
}

/* Responsive Design */
@media (max-width: 768px) {
  .app {
    padding: 10px;
  }

  .search-input-group {
    flex-direction: column;
  }

  .search-filters {
    flex-direction: column;
    gap: 8px;
  }

  th,
  td {
    padding: 8px 12px;
    font-size: 14px;
  }
}
</style>
