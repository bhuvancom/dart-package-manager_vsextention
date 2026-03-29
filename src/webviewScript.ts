export function getWebviewScript(): string {
  return `
const state = { packages: [], ignoredPackages: [], ignoredNames: [], selected: new Set(), currentTab: 'dependencies' };
const packageList = document.getElementById('package-list');
const ignoredList = document.getElementById('ignored-list');
const selectAll = document.getElementById('select-all');
const selectionSummary = document.getElementById('selection-summary');
const statSelected = document.getElementById('stat-selected');
const selectionCard = document.getElementById('selection-card');
const selectionActions = document.getElementById('selection-actions');

const vscode = acquireVsCodeApi();

document.getElementById('refresh-btn').onclick = () => vscode.postMessage({ command: 'refresh' });
document.getElementById('clean-btn').onclick = () => vscode.postMessage({ command: 'clean' });

window.addEventListener('message', event => {
  console.log('msg recieved ', {event});
  const msg = event.data;
  switch (msg.command) {
    case 'loading': document.getElementById('loading-overlay').classList.remove('hidden'); break;
    case 'loading_bg': document.getElementById('refresh-indicator').classList.remove('hidden'); break;
    case 'packages': 
      document.getElementById('loading-overlay')?.classList.add('hidden');
      document.getElementById('refresh-indicator')?.classList.add('hidden');
      renderPackageData(msg); 
      break;
    case 'error':
      document.getElementById('loading-overlay')?.classList.add('hidden');
      document.getElementById('refresh-indicator')?.classList.add('hidden');
      alert(msg.message || 'An unknown error occurred');
      break;
    case 'unusedDependencies':
      document.getElementById('loading-overlay')?.classList.add('hidden');
      document.getElementById('refresh-indicator')?.classList.add('hidden');
      alert('Unused Dependencies:\\n' + (msg.data || []).join('\\n'));
      break;
  }
});

function switchTab(tab) {
  state.currentTab = tab;
  document.querySelectorAll('.tab-btn').forEach((button) => {
    button.classList.toggle('active', button.dataset.tab === tab);
  });
  document.getElementById('tab-packages').classList.toggle('hidden', tab !== 'dependencies');
  document.getElementById('tab-ignored').classList.toggle('hidden', tab !== 'ignored');
}

function updateEnvironment(env) {
  if (!env) return;
  document.getElementById('dart-version').innerText = env.dart || 'Dart —';
  document.getElementById('flutter-version').innerText = env.flutter || 'Flutter —';
}

function renderPackageData(msg) {
  state.packages = msg.data || [];
  state.ignoredPackages = msg.ignored || [];
  state.ignoredNames = msg.ignoredNames || [];
  state.selected.clear();
  selectAll.checked = false;
  updateEnvironment(msg.env || {});
  renderDependencies();
  renderIgnored();
  refreshStats();
}

function renderDependencies() {
  const rows = state.packages
    .map((pkg) => {
      const status = pkg.hasVulnerability
        ? '<span class="status-chip vulnerable">⚠️ Vulnerable</span>'
        : pkg.canUpdate
        ? '<span class="status-chip update">Update available</span>'
        : '<span class="status-chip stable">Stable</span>';
      const warn = pkg.kind === 'dev'
        ? '<div class="warning-pill" title="Dev dependency may be unused">⚠️ Possibly unused</div>'
        : '';
      return '<tr>' +
        '<td><input type="checkbox" data-package="' + pkg.name + '" ' + (state.selected.has(pkg.name) ? 'checked' : '') + '></td>' +
        '<td>' +
          '<div style="font-weight:600;">' + pkg.name + '</div>' +
          '<div style="font-size:10px; color:var(--muted); text-transform:uppercase; margin-top:4px;">' + pkg.kind + '</div>' +
          warn +
        '</td>' +
        '<td>' + (pkg.currentVersion || '-') + '</td>' +
        '<td>' + (pkg.latestVersion || '-') + '</td>' +
        '<td style="font-size:11px; color:var(--muted);">' + (pkg.size || '-') + '</td>' +
        '<td>' + status + '</td>' +
        '<td>' +
          '<div class="actions-group">' +
            '<button class="icon-btn" data-action="openChangelog" data-package="' + pkg.name + '" title="Open changelog">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M6 4h9a2 2 0 0 1 2 2v14l-5-3-5 3V6a2 2 0 0 1 2-2Z"/><path d="M9 14h6"/><path d="M9 10h6"/></svg>' +
            '</button>' +
            '<button class="icon-btn" data-action="ignore" data-package="' + pkg.name + '" title="Ignore package">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12Z"/><circle cx="12" cy="12" r="3"/></svg>' +
            '</button>' +
            '<button class="icon-btn" data-action="delete" data-package="' + pkg.name + '" title="Delete package">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>' +
            '</button>' +
          '</div>' +
        '</td>' +
      '</tr>';
    })
    .join('');
  packageList.innerHTML = rows || '<tr><td colspan="7" style="padding:20px; color:var(--muted);">No packages found.</td></tr>';
  // Add event listeners for checkboxes
  document.querySelectorAll('input[data-package]').forEach(cb => cb.addEventListener('change', (e) => {
    const pkg = e.target.dataset.package;
    if (e.target.checked) {
      state.selected.add(pkg);
    } else {
      state.selected.delete(pkg);
    }
    updateSelectionState();
  }));
}

function renderIgnored() {
  const detailsMap = new Map(state.ignoredPackages.map((pkg) => [pkg.name, pkg]));
  const rows = state.ignoredNames.length
    ? state.ignoredNames
        .map((name) => {
          const pkg = detailsMap.get(name);
          const currentVersion = pkg?.currentVersion || '-';
          const latestVersion = pkg?.latestVersion || '-';
          const size = pkg?.size || '-';
          const status = '<span class="status-chip stable">Ignored</span>';
          return '<tr>' +
            '<td>' +
              '<div style="font-weight:600;">' + name + '</div>' +
            '</td>' +
            '<td>' + currentVersion + '</td>' +
            '<td>' + latestVersion + '</td>' +
            '<td style="font-size:11px; color:var(--muted);">' + size + '</td>' +
            '<td>' + status + '</td>' +
            '<td>' +
              '<div class="actions-group">' +
                '<button class="icon-btn" data-action="openChangelog" data-package="' + name + '" title="Open changelog">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M6 4h9a2 2 0 0 1 2 2v14l-5-3-5 3V6a2 2 0 0 1 2-2Z"/><path d="M9 14h6"/><path d="M9 10h6"/></svg>' +
                '</button>' +
                '<button class="icon-btn" data-action="unignore" data-package="' + name + '" title="Restore package">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M17 8l4 4-4 4"/><path d="M7 12h14"/><path d="M7 4v4"/><path d="M7 16v4"/></svg>' +
                '</button>' +
              </div>' +
            '</td>' +
          '</tr>';
        })
        .join('')
    : '';
  ignoredList.innerHTML = rows || '<tr><td colspan="6" style="padding:20px; color:var(--muted);">No ignored packages.</td></tr>';
}

function refreshStats() {
  document.getElementById('stat-total').innerText = String(state.packages.length);
  document.getElementById('stat-outdated').innerText = String(
    state.packages.filter((pkg) => pkg.canUpdate).length,
  );
  document.getElementById('stat-vulnerable').innerText = String(
    state.packages.filter((pkg) => pkg.hasVulnerability).length,
  );
  updateSelectionState();
}

function updateSelectionState() {
  const selectedCount = state.selected.size;
  selectionSummary.innerText = selectedCount + ' selected';
  statSelected.innerText = String(selectedCount);
  selectionCard.classList.toggle('hidden', selectedCount === 0);
  selectionActions.classList.toggle('hidden', selectedCount === 0);
  if (selectedCount === 0) {
    selectAll.checked = false;
  }
}

function handlePackageAction(action, packageName) {
  if (action === 'openChangelog') {
    vscode.postMessage({ command: 'openChangelog', package: packageName });
    return;
  }
  if (action === 'ignore') {
    if (confirm('Ignore ' + packageName + '?')) {
      vscode.postMessage({ command: 'ignorePackage', package: packageName });
    }
    return;
  }
  if (action === 'delete') {
    if (confirm('Delete ' + packageName + ' from pubspec?')) {
      vscode.postMessage({ command: 'remove', package: packageName });
    }
    return;
  }
}

function handleIgnoredAction(action, packageName) {
  if (action === 'openChangelog') {
    vscode.postMessage({ command: 'openChangelog', package: packageName });
    return;
  }
  if (action === 'unignore') {
    if (confirm('Restore ' + packageName + ' from ignore list?')) {
      vscode.postMessage({ command: 'unignorePackage', package: packageName });
    }
  }
}

function bulkAction(command, label) {
  const packages = Array.from(state.selected);
  if (!packages.length) return;
  if (confirm('Are you sure you want to ' + label + ' ' + packages.length + ' selected package(s)?')) {
    vscode.postMessage({ command, packages });
  }
}

function bulkUpdateSelected() {
  const selectedPackages = state.packages
    .filter((pkg) => state.selected.has(pkg.name) && pkg.latestVersion);
  if (!selectedPackages.length) return;
  if (confirm('Update ' + selectedPackages.length + ' selected package(s) to latest versions?')) {
    vscode.postMessage({
      command: 'bulkUpdate',
      packages: selectedPackages.map((pkg) => ({ name: pkg.name, version: pkg.latestVersion })),
    });
  }
}

function searchPackages() {
  const query = document.getElementById('search-input').value.trim();
  if (!query) return;
  document.getElementById('search-results').innerHTML = '<div style="color: var(--muted);">Searching...</div>';
  vscode.postMessage({ command: 'searchPackages', query });
}

function renderSearchResults(results) {
  const container = document.getElementById('search-results');
  if (!results || results.length === 0) {
    container.innerHTML = '<div style="color: var(--muted);">No packages found for this query.</div>';
    return;
  }
  container.innerHTML = results
    .map((name) => {
      const disabled = state.packages.some((pkg) => pkg.name === name) || state.ignoredNames.includes(name);
      return '<div class="search-result">' +
        '<div class="result-name">' + name + '</div>' +
        '<button class="btn" data-action="add" data-package="' + name + '" ' + (disabled ? 'disabled' : '') + '>' +
          (disabled ? 'Added' : 'Add') +
        '</button>' +
      '</div>';
    })
    .join('');
}

// Event listeners
document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
document.getElementById('search-btn').addEventListener('click', searchPackages);
selectAll.addEventListener('change', () => {
  state.packages.forEach(pkg => {
    if (selectAll.checked) {
      state.selected.add(pkg.name);
    } else {
      state.selected.delete(pkg.name);
    }
  });
  renderDependencies();
  updateSelectionState();
});
document.addEventListener('click', (e) => {
  if (e.target.matches('[data-action]')) {
    const action = e.target.dataset.action;
    const pkg = e.target.dataset.package;
    if (state.currentTab === 'dependencies') {
      handlePackageAction(action, pkg);
    } else {
      handleIgnoredAction(action, pkg);
    }
  }
});
document.getElementById('ignore-selected').addEventListener('click', () => bulkAction('bulkIgnore', 'ignore'));
document.getElementById('update-selected').addEventListener('click', bulkUpdateSelected);
document.getElementById('remove-selected').addEventListener('click', () => bulkAction('bulkRemove', 'remove'));
`;
}
