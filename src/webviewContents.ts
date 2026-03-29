/**
 * Webview Content Generator
 * Highly modular, functional UI components for Dart Package Manager.
 */

import { getWebviewScript } from "./webviewScript";

export function getStyles(): string {
  return `<style>
    :root {
      --bg: var(--vscode-editor-background);
      --surface: rgba(30, 30, 35, 0.88);
      --surface-strong: rgba(30, 30, 35, 0.96);
      --surface-border: rgba(255, 255, 255, 0.08);
      --muted: var(--vscode-descriptionForeground, #8b949e);
      --accent: #6bdbff;
      --warning: #ffb845;
      --danger: #ff6d86;
      --success: #7efc8a;
      --shadow: 0 20px 80px rgba(0, 0, 0, 0.18);
      --radius: 20px;
      --radius-sm: 12px;
      --font-main: var(--vscode-font-family, Inter, sans-serif);
      --font-title: 'Space Grotesk', var(--vscode-font-family, Inter, sans-serif);
    }

    * {
      box-sizing: border-box;
    }

    .hidden {
      display: none !important;
    }

    html,
    body {
      margin: 0;
      padding: 0;
      width: 100%;
      min-height: 100%;
      font-family: var(--font-main);
      color: var(--vscode-foreground);
      background: radial-gradient(circle at top left, rgba(107, 219, 255, 0.18), transparent 35%),
        radial-gradient(circle at bottom right, rgba(109, 108, 255, 0.15), transparent 28%),
        var(--bg);
    }

    body {
      overflow: hidden;
    }

    #root {
      height: 100%;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .app-shell {
      display: flex;
      flex-direction: column;
      gap: 24px;
      height: 100%;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding: 24px 24px 18px;
      background: rgba(30, 30, 35, 0.9);
      border: 1px solid var(--surface-border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      backdrop-filter: blur(24px);
    }

    .topbar .intro {
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 560px;
    }

    .topbar h1 {
      margin: 0;
      font-family: var(--font-title);
      font-size: 28px;
      letter-spacing: -0.03em;
      line-height: 1.1;
    }

    .topbar p {
      margin: 0;
      max-width: 520px;
      color: var(--muted);
      line-height: 1.65;
      font-size: 13px;
    }

    .topbar .actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }

    .btn,
    .pill-btn {
      border: 1px solid var(--surface-border);
      background: rgba(255, 255, 255, 0.06);
      color: var(--vscode-foreground);
      border-radius: 999px;
      padding: 12px 18px;
      font-size: 12px;
      cursor: pointer;
      transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease;
    }

    .btn:hover,
    .pill-btn:hover {
      transform: translateY(-1px);
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.16);
    }

    .btn-primary {
      background: linear-gradient(135deg, rgba(107, 219, 255, 0.18), rgba(51, 108, 255, 0.18));
      border-color: rgba(107, 219, 255, 0.35);
    }

    .metric-row {
      display: grid;
      grid-template-columns: repeat(4, minmax(160px, 1fr));
      gap: 14px;
      padding: 0 0 18px;
    }

    .metric-card {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 16px 18px;
      border: 1px solid var(--surface-border);
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.06);
    }

    .metric-card .label {
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
    }

    .metric-card .value {
      font-size: 24px;
      font-weight: 800;
      color: var(--vscode-foreground);
    }

    .env-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 12px;
    }

    .env-pill {
      padding: 10px 14px;
      border-radius: 999px;
      border: 1px solid var(--surface-border);
      background: rgba(255, 255, 255, 0.06);
      color: var(--vscode-foreground);
      font-size: 12px;
    }

    .tabs {
      display: flex;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .tab-btn {
      border: 1px solid transparent;
      background: transparent;
      color: var(--vscode-foreground);
      padding: 10px 18px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
      font-size: 13px;
    }

    .tab-btn.active {
      background: rgba(107, 219, 255, 0.16);
      border-color: rgba(107, 219, 255, 0.28);
      color: var(--accent);
    }

    .selection-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
      margin: 18px 0 0;
      padding: 14px 18px;
      border: 1px solid var(--surface-border);
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.05);
    }

    .selection-actions.hidden {
      display: none;
    }

    .selection-actions .action-pill {
      padding: 10px 14px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      color: var(--vscode-foreground);
      font-size: 13px;
      font-weight: 700;
    }

    .btn.danger {
      color: var(--danger);
      border-color: rgba(255, 109, 134, 0.25);
      background: rgba(255, 109, 134, 0.12);
    }

    .btn.danger:hover {
      background: rgba(255, 109, 134, 0.18);
    }

    .search-panel {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      align-items: center;
      padding: 20px 0;
    }

    .search-panel input {
      flex: 1;
      min-width: 220px;
      padding: 14px 16px;
      border: 1px solid var(--surface-border);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      color: var(--vscode-foreground);
      font-size: 13px;
    }

    .search-results {
      display: grid;
      gap: 10px;
      padding-top: 10px;
    }

    .search-result {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 16px;
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.04);
    }

    .search-result .result-name {
      font-weight: 700;
      font-size: 13px;
    }

    .icon-btn {
      border: none;
      background: transparent;
      width: 36px;
      height: 36px;
      border-radius: 12px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--vscode-foreground);
    }

    .icon-btn:hover {
      background: rgba(255, 255, 255, 0.08);
    }

    .warning-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      border-radius: 999px;
      background: rgba(255, 184, 69, 0.14);
      color: var(--warning);
      font-size: 11px;
      white-space: nowrap;
    }

    .panel-header .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      width: 100%;
    }

    .cards-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
    }

    .card {
      background: rgba(20, 20, 25, 0.95);
      border: 1px solid var(--surface-border);
      border-radius: var(--radius-sm);
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.14);
      padding: 20px 22px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-height: 110px;
    }

    .card small {
      color: var(--muted);
      letter-spacing: 1px;
      text-transform: uppercase;
      font-size: 11px;
    }

    .card strong {
      font-size: 28px;
      line-height: 1;
      display: block;
      color: var(--vscode-foreground);
    }

    .card .highlight {
      color: var(--accent);
    }

    .panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding: 18px 22px;
      background: rgba(30, 30, 35, 0.94);
      border: 1px solid var(--surface-border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
    }

    .panel-header .toolbar {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      width: 100%;
    }

    .search-box {
      flex: 1;
      min-width: 220px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid var(--surface-border);
      border-radius: 999px;
    }

    .search-box input {
      width: 100%;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--vscode-foreground);
      font-size: 13px;
    }

    .table-card {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: rgba(20, 20, 25, 0.96);
      border: 1px solid var(--surface-border);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .table-scroll {
      overflow: auto;
      min-height: 0;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 900px;
    }

    thead {
      background: rgba(255, 255, 255, 0.04);
    }

    th,
    td {
      padding: 16px 18px;
      text-align: left;
      vertical-align: middle;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 13px;
    }

    th {
      color: var(--muted);
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    tr {
      transition: background 0.2s ease;
    }

    tr:hover {
      background: rgba(255, 255, 255, 0.04);
    }

    td strong {
      display: block;
      font-weight: 600;
    }

    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
    }

    .status-chip.update {
      background: rgba(255, 184, 69, 0.16);
      color: var(--warning);
    }

    .status-chip.vulnerable {
      background: rgba(255, 109, 134, 0.16);
      color: var(--danger);
    }

    .status-chip.stable {
      background: rgba(126, 252, 138, 0.16);
      color: var(--success);
    }

    .actions-group {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }

    .footer {
      color: var(--muted);
      font-size: 11px;
      text-align: center;
      padding: 10px 0;
    }

    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(10px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .overlay-inner {
      background: rgba(20, 20, 25, 0.96);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 18px;
      padding: 28px;
      box-shadow: var(--shadow);
      text-align: center;
      min-width: 260px;
    }

    .overlay-inner .spinner-circle {
      width: 40px;
      height: 40px;
      margin: 0 auto 18px;
      border: 3px solid rgba(255, 255, 255, 0.18);
      border-top-color: var(--accent);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (max-width: 1080px) {
      .cards-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 760px) {
      #root {
        padding: 16px;
      }

      .topbar,
      .panel-header,
      .table-card {
        padding: 18px;
      }

      .cards-grid {
        grid-template-columns: 1fr;
      }

      .topbar {
        flex-direction: column;
        align-items: stretch;
      }

      .topbar .actions {
        justify-content: flex-start;
      }

      .panel-header {
        flex-direction: column;
        align-items: stretch;
      }

      .toolbar {
        width: 100%;
      }
    }
  </style>`;
}

function getHeader(projectName = "Dart Package Manager") {
  return `<header class="header">
      <div class="title-group">
        <h1 class="project-name" id="project-title">${projectName}</h1>
        <div class="env-bar" id="env-info">
          <span class="env-pill" id="dart-version">Dart —</span>
          <span class="env-pill" id="flutter-version">Flutter —</span>
        </div>
        <div id="refresh-indicator" class="hidden" style="margin-top:8px;">
            <div class="spinner-xs"></div>
            Syncing in background...
        </div>
      </div>
      <div class="header-actions">
        <button class="btn" id="refresh-btn">Refresh</button>
        <button class="btn danger" id="clean-btn">Deep Clean</button>
      </div>
    </header>`;
}

function getTabs() {
  return `<nav class="tabs">
      <button class="tab-btn active" data-tab="dependencies">Dependencies</button>
      <button class="tab-btn" data-tab="ignored">Ignored</button>
    </nav>`;
}

export function getWebviewContent(projectName: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  ${getStyles()}
</head>
<body>
  ${getHeader(projectName)}

  <div class="metric-row">
    <div class="metric-card">
      <span class="label">Packages</span>
      <span class="value" id="stat-total">0</span>
    </div>
    <div class="metric-card">
      <span class="label">Updates</span>
      <span class="value" id="stat-outdated">0</span>
    </div>
    <div class="metric-card">
      <span class="label">Vulnerable</span>
      <span class="value" id="stat-vulnerable">0</span>
    </div>
    <div class="metric-card hidden" id="selection-card">
      <span class="label">Selected</span>
      <span class="value" id="stat-selected">0</span>
    </div>
  </div>

  ${getTabs()}

  <div class="selection-actions hidden" id="selection-actions">
    <div class="action-pill" id="selection-summary">0 selected</div>
    <button class="btn" id="ignore-selected">Ignore selected</button>
    <button class="btn" id="update-selected">Update selected</button>
    <button class="btn danger" id="remove-selected">Remove selected</button>
  </div>

  <main class="tab-content" id="main-content">
    <div id="tab-packages">
      <div class="table-container glass-panel">
        <table id="package-table">
          <thead>
            <tr>
              <th width="40"><input type="checkbox" id="select-all"></th>
              <th>Package</th>
              <th>Current</th>
              <th>Latest</th>
              <th>Size</th>
              <th>Status</th>
              <th width="160">Actions</th>
            </tr>
          </thead>
          <tbody id="package-list"></tbody>
        </table>
      </div>
    </div>
    <div id="tab-ignored" class="hidden">
      <div class="table-container glass-panel">
        <table id="ignored-table">
          <thead>
            <tr>
              <th>Package</th>
              <th>Current</th>
              <th>Latest</th>
              <th>Size</th>
              <th>Status</th>
              <th width="120">Actions</th>
            </tr>
          </thead>
          <tbody id="ignored-list"></tbody>
        </table>
      </div>
    </div>
  </main>

  <section class="search-panel">
    <input id="search-input" type="text" placeholder="Search packages on pub.dev" />
    <button class="btn btn-primary" id="search-btn">Search</button>
  </section>
  <div class="search-results" id="search-results"></div>

  <div id="loading-overlay" class="overlay hidden">
    <div style="text-align:center;">
      <div style="width:40px; height:40px; border:3px solid var(--glass-border); border-top-color:var(--neon-accent); border-radius:50%; animation:spin 0.8s infinite linear;"></div>
      <div style="margin-top:16px; font-family:var(--font-display); letter-spacing:2px; font-size:11px;">SYNCHRONIZING</div>
    </div>
  </div>

  <script>${getWebviewScript()}</script>
</body>
</html>`;
}
