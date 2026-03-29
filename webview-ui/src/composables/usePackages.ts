import { ref, computed } from "vue";

export interface PackageData {
  current: string;
  latest: string;
  size: string;
  outdated: boolean;
  ignored: boolean;
  hasVulnerability?: boolean;
  canUpdate?: boolean;
  kind?: string;
}

export interface Environment {
  dart?: string;
  flutter?: string;
}

const packages = ref<Record<string, PackageData>>({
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
});

const ignoredPackages = ref<Record<string, PackageData>>({
  unused_package: {
    current: "1.2.3",
    latest: "1.2.3",
    size: "36 KB",
    outdated: false,
    ignored: true,
    hasVulnerability: false,
    kind: "direct",
  },
});

const ignoredNames = ref<string[]>(["unused_package"]);
const selected = ref<Set<string>>(new Set());
const currentTab = ref<"dependencies" | "ignored">("dependencies");
const environment = ref<Environment>({
  dart: "3.3.0",
  flutter: "3.13.0",
});

export function usePackages() {
  const totalPackages = computed(() => Object.keys(packages.value).length);
  const outdatedCount = computed(
    () => Object.values(packages.value).filter((pkg) => pkg.outdated).length,
  );
  const vulnerableCount = computed(
    () =>
      Object.values(packages.value).filter((pkg) => pkg.hasVulnerability)
        .length,
  );
  const selectedCount = computed(() => selected.value.size);

  const updateData = (data: {
    packages: Record<string, PackageData>;
    ignoredPackages: Record<string, PackageData>;
    ignoredNames: string[];
    environment: Environment;
  }) => {
    packages.value = data.packages;
    ignoredPackages.value = data.ignoredPackages;
    ignoredNames.value = data.ignoredNames;
    environment.value = data.environment;
    selected.value.clear();
  };

  const toggleSelection = (packageName: string) => {
    if (selected.value.has(packageName)) {
      selected.value.delete(packageName);
    } else {
      selected.value.add(packageName);
    }
  };

  const selectAll = () => {
    Object.keys(packages.value).forEach((name) => selected.value.add(name));
  };

  const deselectAll = () => {
    selected.value.clear();
  };

  const isSelected = (packageName: string) => selected.value.has(packageName);

  return {
    // State
    packages,
    ignoredPackages,
    ignoredNames,
    selected,
    currentTab,
    environment,

    // Computed
    totalPackages,
    outdatedCount,
    vulnerableCount,
    selectedCount,

    // Actions
    updateData,
    toggleSelection,
    selectAll,
    deselectAll,
    isSelected,
  };
}
