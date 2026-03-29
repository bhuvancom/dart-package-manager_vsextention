<template>
  <header class="header">
    <div class="title-group">
      <h1 class="project-name" id="project-title">{{ projectName }}</h1>
      <div class="env-bar" id="env-info">
        <span class="env-pill" id="dart-version"
          >Dart v{{ environment.dart || "" }}</span
        >
        <span class="env-pill" id="flutter-version"
          >Flutter v{{ environment.flutter || "" }}</span
        >
      </div>
      <div id="refresh-indicator" class="hidden">
        <div class="spinner-xs"></div>
        Syncing in background...
      </div>
    </div>
    <div class="header-actions">
      <button class="btn" id="refresh-btn" @click="handleRefresh">
        Refresh
      </button>
      <button class="btn" id="vuln-btn" @click="emit('checkVulnerabilities')">
        Check Vulnerabilities
      </button>
      <button class="btn btn-danger" id="clean-btn" @click="handleClean">
        Deep Clean
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
import { usePackages } from "../composables/usePackages";

const emit = defineEmits<{ checkVulnerabilities: [] }>();
const { environment } = usePackages();
const vscode = (window as any).vscode;

interface Props {
  projectName?: string;
}

const props = withDefaults(defineProps<Props>(), {
  projectName: "Dart Package Manager",
});

const handleRefresh = () => {
  vscode.postMessage({ command: "refresh" });
};

const handleClean = () => {
  vscode.postMessage({ command: "clean" });
};
</script>
