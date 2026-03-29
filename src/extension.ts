import * as vscode from "vscode";
import * as cp from "child_process";
import axios from "axios";
import * as fs from "fs";
import * as path from "path";

let outputChannel: vscode.OutputChannel | undefined;
const CACHE_KEY = "dpm_package_cache";
const IGNORE_KEY = "dpm_ignore_packages";

type PackageKind = "direct" | "dev" | "transitive" | string;

type EnvironmentInfo = {
  dart: string;
  flutter: string;
};

interface PubOutdatedPackage {
  package: string;
  kind: PackageKind;
  current?: { version: string };
  latest?: { version: string };
  resolvable?: { version: string };
}

interface PackageInfo {
  name: string;
  kind: PackageKind;
  currentVersion: string | null;
  latestVersion: string | null;
  resolvableVersion: string | null;
  canUpdate: boolean;
  size: string;
  published: string;
  hasVulnerability: boolean;
}

interface PackageQuery {
  name: string;
  version: string | null;
}

interface PubDepsJson {
  packages?: Array<{
    name: string;
    version?: string;
    dependencies?: Array<{ name: string }>;
  }>;
}

interface WebviewMessage {
  command: string;
  package?: string;
  version?: string;
  packages?: Array<string | PackageQuery>;
  query?: string;
}

export function activate(context: vscode.ExtensionContext): void {
  console.log("Starting dart package manager...");
  outputChannel = vscode.window.createOutputChannel("Dart Package Manager");
  context.subscriptions.push(outputChannel);
  outputChannel.appendLine("Extension Activated.");

  const sidebar = "dartPackageManagerSidebar";
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(sidebar, {
      resolveWebviewView(webviewView: vscode.WebviewView) {
        webviewView.webview.options = {
          enableScripts: true,
          localResourceRoots: [context.extensionUri],
        };

        const engine = vscode.extensions.getExtension(
          "bhuvancom.dart-package-manager",
        );
        const version = engine?.packageJSON.version || "0.1.0";
        const logo = webviewView.webview.asWebviewUri(
          vscode.Uri.joinPath(context.extensionUri, "assets", "logo.png"),
        );

        webviewView.webview.html = sideBarHtml(logo, version);
        webviewView.webview.onDidReceiveMessage((data: WebviewMessage) => {
          if (data.command === "open") {
            vscode.commands.executeCommand(
              "dartPackageManager.openVisualManager",
            );
          } else if (data.command === "openDocs") {
            vscode.env.openExternal(
              vscode.Uri.parse(
                "https://github.com/bhuvancom/dart-package-manager_vs#readme",
              ),
            );
          } else if (data.command === "reportIssue") {
            vscode.env.openExternal(
              vscode.Uri.parse(
                "https://github.com/bhuvancom/dart-package-manager_vs/issues",
              ),
            );
          }
        });
      },
    }),
  );

  const disposable = vscode.commands.registerCommand(
    "dartPackageManager.openVisualManager",
    () => {
      const panel: vscode.WebviewPanel = vscode.window.createWebviewPanel(
        "dartPackageManager",
        "Dart Package Manager",
        vscode.ViewColumn.One,
        {
          enableScripts: true,
          retainContextWhenHidden: true,
        },
      );

      const projectName =
        vscode.workspace.workspaceFolders?.[0]?.name || "Dart Package Manager";
      panel.webview.html = getWebviewContent(panel.webview, context.extensionUri);
      fetchPackages(context, panel);
      const folders: readonly vscode.WorkspaceFolder[] | undefined =
        vscode.workspace.workspaceFolders;
      panel.webview.onDidReceiveMessage(
        async (message: WebviewMessage) => {
          try {
            switch (message.command) {
              case "refresh":
                await fetchPackages(context, panel, true);
                break;
              case "update":
                if (!message.package || !message.version) {
                  throw new Error("Package or version is missing.");
                }
                await updatePackage(
                  context,
                  panel,
                  message.package,
                  message.version,
                  folders,
                );
                break;
              case "remove":
                if (!message.package) {
                  throw new Error("Package is missing.");
                }
                await removePackage(context, panel, message.package, folders);
                break;
              case "clean":
                await deepCleanProject(context, panel, folders);
                break;
              case "openDocs":
                vscode.env.openExternal(
                  vscode.Uri.parse(
                    "https://github.com/bhuvancom/dart-package-manager_vs#readme",
                  ),
                );
                break;
              case "reportIssue":
                vscode.env.openExternal(
                  vscode.Uri.parse(
                    "https://github.com/bhuvancom/dart-package-manager_vs/issues",
                  ),
                );
                break;
              case "openChangelog":
                if (!message.package) {
                  throw new Error("Package is missing.");
                }
                vscode.env.openExternal(
                  vscode.Uri.parse(
                    `https://pub.dev/packages/${encodeURIComponent(
                      message.package,
                    )}/changelog`,
                  ),
                );
                break;
              case "ignorePackage":
                if (!message.package) {
                  throw new Error("Package is missing.");
                }
                await ignorePackages(context, [message.package]);
                await fetchPackages(context, panel, true);
                break;
              case "unignorePackage":
                if (!message.package) {
                  throw new Error("Package is missing.");
                }
                await unignorePackages(context, [message.package]);
                await fetchPackages(context, panel, true);
                break;
              case "checkVulnerabilities":
                await fetchPackages(context, panel, true, true);
                break;
              case "searchPackages":
                if (!message.query) {
                  throw new Error("Search query is missing.");
                }
                const results = await searchPubPackages(message.query);
                safePostMessage(panel.webview, {
                  command: "searchResults",
                  data: results,
                });
                break;
              case "addPackage":
                if (!message.package) {
                  throw new Error("Package is missing.");
                }
                if (!folders?.[0]) {
                  throw new Error("No workspace folder is open.");
                }
                await addPackageToProject(
                  folders[0].uri.fsPath,
                  message.package,
                );
                await fetchPackages(context, panel, true);
                break;
              case "bulkIgnore":
                if (!message.packages || !Array.isArray(message.packages)) {
                  throw new Error("No packages selected.");
                }
                await ignorePackages(
                  context,
                  message.packages.map((item) =>
                    typeof item === "string" ? item : item.name,
                  ),
                );
                await fetchPackages(context, panel, true);
                break;
              case "bulkUpdate":
                if (!message.packages || !Array.isArray(message.packages)) {
                  throw new Error("No packages selected.");
                }
                if (!folders?.[0]) {
                  throw new Error("No workspace folder is open.");
                }
                await bulkUpdatePackages(
                  folders[0].uri.fsPath,
                  message.packages
                    .filter(
                      (item): item is PackageQuery =>
                        typeof item !== "string" &&
                        !!item.name &&
                        !!item.version,
                    )
                    .map((item) => ({
                      name: item.name,
                      version: item.version!,
                    })),
                );
                await fetchPackages(context, panel, true);
                break;
              case "bulkRemove":
                if (!message.packages || !Array.isArray(message.packages)) {
                  throw new Error("No packages selected.");
                }
                if (!folders?.[0]) {
                  throw new Error("No workspace folder is open.");
                }
                await removePackagesFromProject(
                  folders[0].uri.fsPath,
                  message.packages.map((item) =>
                    typeof item === "string" ? item : item.name,
                  ),
                );
                await fetchPackages(context, panel, true);
                break;
              case "getUnused":
                await analyzeUnusedDependencies(context, panel, folders);
                break;
              default:
                debugLog(`Unknown command received: ${message.command}`);
            }
          } catch (err: unknown) {
            const message = err instanceof Error ? err.message : String(err);
            vscode.window.showErrorMessage(`DPM Error: ${message}`);
            safePostMessage(panel.webview, {
              command: "error",
              message,
            });
          }
        },
        undefined,
        context.subscriptions,
      );
    },
  );

  context.subscriptions.push(disposable);
}

function getWebviewContent(webview: vscode.Webview, extensionUri: vscode.Uri): string {
  const stylesUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, "webview-ui", "dist", "style.css")
  );
  const scriptUri = webview.asWebviewUri(
    vscode.Uri.joinPath(extensionUri, "webview-ui", "dist", "webview.iife.js")
  );
  const nonce = getNonce();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; font-src ${webview.cspSource} data:; img-src ${webview.cspSource} https: data:; script-src 'nonce-${nonce}' ${webview.cspSource} 'unsafe-eval';">
  <link href="${stylesUri}" rel="stylesheet" />
  <title>Dart Package Manager Webview</title>
</head>
<body>
  <div id="app"></div>
  <script nonce="${nonce}">
    window.vscode = acquireVsCodeApi();
  </script>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
}

function getNonce() {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}

function sideBarHtml(logo: vscode.Uri, version: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <style>
        :root {
            --bg-primary: #1e1e1e;
            --bg-secondary: #252526;
            --bg-hover: #37373d;
            --text: #cccccc;
            --text-muted: #999999;
            --text-accent: #ffffff;
            --border: #3e3e42;
            --accent: #007acc;
        }
        body { 
            font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif; 
            padding: 20px; 
            display: flex; 
            flex-direction: column; 
            gap: 16px; 
            align-items: center; 
            text-align: center; 
            color: var(--text); 
            background: transparent;
        }
        .logo { width: 64px; height: 64px; border-radius: 12px; margin-bottom: 8px; }
        .btn { 
            background: var(--bg-secondary); 
            color: var(--text); 
            border: 1px solid var(--border); 
            padding: 8px 16px; 
            border-radius: 4px; 
            cursor: pointer; 
            width: 100%; 
            font-size: 14px;
            transition: all 0.2s ease;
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
        .footer { font-size: 10px; color: var(--text-muted); margin-top: 24px; }
        .title { font-weight: 700; font-size: 16px; color: var(--text-accent); }
        .subtitle { font-size: 12px; color: var(--text-muted); }
    </style>
</head>
<body>
    <img src="${logo}" class="logo">
    <div class="title">Dart Package Manager</div>
    <div class="subtitle">Visual dependency management for Dart & Flutter.</div>
    <button class="btn btn-primary" onclick="openManager()">Open Dashboard</button>
    <div style="display:grid; gap:8px; width:100%; margin-top: 10px;">
        <span style="font-size: 11px; color: var(--text-muted); letter-spacing: 0.06em; text-transform: uppercase;">Quick Links</span>
        <button class="btn" onclick="openDocs()">📖 Open Documentation</button>
        <button class="btn" onclick="reportIssue()">🐛 Report Issue</button>
    </div>
    <div class="footer">v${version} | Proudly Open Source</div>
    <script>
        const vscode = acquireVsCodeApi();
        function openManager() { vscode.postMessage({ command: 'open' }); }
        function openDocs() { vscode.postMessage({ command: 'openDocs' }); }
        function reportIssue() { vscode.postMessage({ command: 'reportIssue' }); }
    </script>
</body>
</html>`;
}

/**
 * Optimized Package Fetching with Optimistic Caching
 */
async function fetchPackages(
  extensionContext: vscode.ExtensionContext,
  panel: vscode.WebviewPanel,
  isManualRefresh = false,
  checkVulnarbility = false,
): Promise<void> {
  const cachedData =
    extensionContext.workspaceState.get<PackageInfo[]>(CACHE_KEY);
  const ignoreListCached =
    extensionContext.workspaceState.get<string[]>(IGNORE_KEY, []) ?? [];
  if (cachedData && !isManualRefresh) {
    debugLog("Serving from Cache...");
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    const env = workspaceFolder
      ? await getEnvironmentInfo(workspaceFolder.uri.fsPath)
      : { dart: "Unknown", flutter: "Unavailable" };

    safePostMessage(panel.webview, {
      command: "packages",
      data: cachedData,
      ignored: [],
      ignoredNames: ignoreListCached,
      env,
      isCached: true,
    });
    return;
  }

  if (!isManualRefresh) {
    safePostMessage(panel.webview, { command: "loading_bg" });
  } else {
    console.log("clearing cache as refreshing");
    await extensionContext.workspaceState.update(CACHE_KEY, []);
    await extensionContext.workspaceState.update(IGNORE_KEY, []);
    safePostMessage(panel.webview, { command: "loading" });
  }

  const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
  if (!workspaceFolder) {
    safePostMessage(panel.webview, {
      command: "error",
      message: "No workspace folder is open.",
    });
    return;
  }

  const cwd = workspaceFolder.uri.fsPath;
  const ignoreList = await getIgnoreList(extensionContext);
  const environment = await getEnvironmentInfo(cwd);
  const tool = await getToolCommand(cwd);

  try {
    console.log("starting to get outdated pkgs");
    const cmd = `${tool} pub outdated --json`;
    const { stdout } = await runCommand(cmd, { cwd });
    const json = JSON.parse(stdout) as { packages?: PubOutdatedPackage[] };
    const allPackages = json.packages ?? [];
    const directPackages = allPackages.filter(
      (p) => p.kind === "direct" || p.kind === "dev",
    );

    const queries = directPackages.map<PackageQuery>((packageItem) => ({
      name: packageItem.package,
      version: packageItem.current?.version ?? null,
    }));
    console.log("completed to get outdated pkgs");
    console.log("starting vulnerability check " + checkVulnarbility);

    const vulnerabilityResults = checkVulnarbility
      ? await checkVulnerabilitiesBatch(queries)
      : new Array(queries.length).fill(false);
    console.log("completed vulnerability check");

    console.log("starting to fetch meta data");
    const processedPackages = await Promise.all(
      directPackages.map(async (packageItem, idx) => {
        const metadata = await getPackageExtraInfo(packageItem.package);
        return {
          name: packageItem.package,
          kind: packageItem.kind,
          currentVersion: packageItem.current?.version ?? null,
          latestVersion: packageItem.latest?.version ?? null,
          resolvableVersion: packageItem.resolvable?.version ?? null,
          canUpdate:
            !!packageItem.current &&
            !!packageItem.latest &&
            packageItem.current.version !== packageItem.latest.version,
          size: metadata.size,
          published: metadata.published,
          hasVulnerability: vulnerabilityResults[idx] ?? false,
        };
      }),
    );
    console.log("completed fetching meta data");

    const visiblePackages = processedPackages.filter(
      (pkg) => !ignoreList.includes(pkg.name),
    );
    const ignoredPackages = processedPackages.filter((pkg) =>
      ignoreList.includes(pkg.name),
    );

    await extensionContext.workspaceState.update(CACHE_KEY, visiblePackages);
    safePostMessage(panel.webview, {
      command: "packages",
      data: visiblePackages,
      ignored: ignoredPackages,
      ignoredNames: ignoreList,
      env: environment,
      isCached: false,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    debugLog(`Fetch failed: ${message}`);
    safePostMessage(panel.webview, {
      command: "error",
      message: `Sync Failed: ${message}`,
    });
  }
}

/**
 * Batch Vulnerability Query (OSV.dev)
 */
async function checkVulnerabilitiesBatch(
  queries: PackageQuery[],
): Promise<boolean[]> {
  const validQueries = queries
    .map((item, index) => ({ item, index }))
    .filter(
      (entry) =>
        entry.item.version !== null && entry.item.version.trim().length > 0,
    );

  if (validQueries.length === 0) {
    return new Array(queries.length).fill(false);
  }

  try {
    const response = await axios.post(
      "https://api.osv.dev/v1/querybatch",
      {
        queries: validQueries.map(({ item }) => ({
          version: item.version!,
          package: { name: item.name, ecosystem: "Pub" },
        })),
      },
      { timeout: 10000 },
    );

    const results = response.data?.results as Array<{ vulns?: Array<unknown> }>;
    const vulnerabilityLookup = new Map<number, boolean>();

    results.forEach((result, i) => {
      vulnerabilityLookup.set(
        validQueries[i].index,
        Array.isArray(result.vulns) && result.vulns.length > 0,
      );
    });

    return queries.map(
      (_query, index) => vulnerabilityLookup.get(index) ?? false,
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    debugLog(`Vulnerability batch check failed: ${message}`);
    return new Array(queries.length).fill(false);
  }
}

/**
 * Cached Metadata Fetcher
 */
async function getPackageExtraInfo(
  pkgName: string,
): Promise<{ size: string; published: string }> {
  try {
    const response = await axios.get<{
      latest?: {
        published?: string;
        archive_url?: string;
        archive_url_size?: string;
      };
    }>(`https://pub.dev/api/packages/${pkgName}`, { timeout: 5000 });

    const latest = response.data.latest;
    if (latest) {
      const published = latest.published
        ? new Date(latest.published).toLocaleDateString("en-US")
        : "-";
      let bytes = Number(latest.archive_url_size ?? "0");
      const archiveUrl = latest.archive_url;

      if ((!bytes || bytes <= 0) && archiveUrl) {
        try {
          const head = await axios.head(archiveUrl, {
            timeout: 8000,
            maxRedirects: 5,
          });
          const length =
            head.headers["content-length"] ?? head.headers["Content-Length"];
          bytes = Number(length ?? 0);
        } catch (headError: unknown) {
          debugLog(
            `Package archive head lookup failed for ${pkgName}: ${headError instanceof Error ? headError.message : String(headError)
            }`,
          );
        }
      }

      const size =
        bytes > 0
          ? bytes > 1024 * 1024
            ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
            : `${(bytes / 1024).toFixed(1)} KB`
          : "-";
      return { size, published };
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    debugLog(`Package metadata fetch failed for ${pkgName}: ${message}`);
  }

  return { size: "-", published: "-" };
}

async function getEnvironmentInfo(cwd: string): Promise<EnvironmentInfo> {
  const info: EnvironmentInfo = {
    dart: "Unknown",
    flutter: "Unavailable",
  };

  try {
    const dartResult = await runCommand("dart --version", { cwd });
    const dartOutput =
      `${dartResult.stdout || ""}${dartResult.stderr || ""}`.trim();
    const dartMatch = dartOutput.match(/\d+\.\d+\.\d+/);
    if (dartMatch) {
      info.dart = `Dart ${dartMatch[0]}`;
    }
  } catch {
    /* ignore */
  }

  try {
    const result = await runCommand("flutter --version --machine", { cwd });
    const payload = JSON.parse(result.stdout || result.stderr || "{}");
    if (payload.flutterVersion) {
      info.flutter = `Flutter ${payload.flutterVersion}`;
    }
    if (payload.dartSdkVersion) {
      info.dart = `Dart ${payload.dartSdkVersion}`;
    }
  } catch {
    try {
      const flutterResult = await runCommand("flutter --version", { cwd });
      const flutterOutput =
        `${flutterResult.stdout || ""}${flutterResult.stderr || ""}`.trim();
      const flutterMatch = flutterOutput.match(/Flutter\s+(\d+\.\d+\.\d+)/);
      if (flutterMatch) {
        info.flutter = `Flutter ${flutterMatch[1]}`;
      }
    } catch {
      /* ignore */
    }
  }

  return info;
}

async function getIgnoreList(
  extensionContext: vscode.ExtensionContext,
): Promise<string[]> {
  return extensionContext.workspaceState.get<string[]>(IGNORE_KEY, []) ?? [];
}

async function updateIgnoreList(
  extensionContext: vscode.ExtensionContext,
  packages: string[],
): Promise<void> {
  await extensionContext.workspaceState.update(IGNORE_KEY, packages);
}

async function searchPubPackages(query: string): Promise<string[]> {
  const response = await axios.get<{ packages?: Array<{ package: string }> }>(
    `https://pub.dev/api/search?q=${encodeURIComponent(query)}&page=1`,
    { timeout: 10000 },
  );
  return response.data.packages?.map((pkg) => pkg.package) ?? [];
}

async function addPackageToProject(cwd: string, name: string): Promise<void> {
  const tool = await getToolCommand(cwd);
  await runCommand(`${tool} pub add ${name}`, { cwd });
}

async function bulkUpdatePackages(
  cwd: string,
  packages: PackageQuery[],
): Promise<void> {
  const tool = await getToolCommand(cwd);
  for (const item of packages) {
    if (!item.version) {
      continue;
    }
    await runCommand(`${tool} pub add ${item.name}:^${item.version}`, { cwd });
  }
}

async function removePackagesFromProject(
  cwd: string,
  packageNames: string[],
): Promise<void> {
  const tool = await getToolCommand(cwd);
  for (const name of packageNames) {
    await runCommand(`${tool} pub remove ${name}`, { cwd });
  }
}

async function ignorePackages(
  extensionContext: vscode.ExtensionContext,
  packageNames: string[],
): Promise<void> {
  const existing = await getIgnoreList(extensionContext);
  const next = Array.from(new Set([...existing, ...packageNames]));
  await updateIgnoreList(extensionContext, next);
}

async function unignorePackages(
  extensionContext: vscode.ExtensionContext,
  packageNames: string[],
): Promise<void> {
  const existing = await getIgnoreList(extensionContext);
  const next = existing.filter((name) => !packageNames.includes(name));
  await updateIgnoreList(extensionContext, next);
}

/**
 * Environment & Tooling
 */
async function getToolCommand(cwd: string): Promise<string> {
  const config = vscode.workspace.getConfiguration("dartPackageManager");
  const configuredFlutterPath = config.get<string>("flutterPath", "").trim();

  if (configuredFlutterPath.length > 0) {
    debugLog(`Using configured flutter path: ${configuredFlutterPath}`);
    return configuredFlutterPath;
  }

  if (fs.existsSync(path.join(cwd, ".fvm"))) {
    debugLog(".fvm directory found, using fvm flutter.");
    return "fvm flutter";
  }

  try {
    await runCommand("flutter --version", { cwd });
    debugLog("Flutter available on PATH");
    return "flutter";
  } catch (error: unknown) {
    debugLog(
      `Flutter not available, using dart: ${error instanceof Error ? error.message : String(error)
      }`,
    );
    return "dart";
  }
}

function runCommand(
  command: string,
  options: cp.ExecOptions = {},
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    cp.exec(command, options, (err, stdout, stderr) => {
      if (err) {
        reject(err);
        return;
      }
      resolve({
        stdout: stdout?.toString() ?? "",
        stderr: stderr?.toString() ?? "",
      });
    });
  });
}

function debugLog(msg: string): void {
  console.log(msg);
  if (outputChannel) {
    outputChannel.appendLine(`[${new Date().toLocaleTimeString()}] ${msg}`);
  }
}

/**
 * Feature Handlers
 */
async function updatePackage(
  extensionContext: vscode.ExtensionContext,
  panel: vscode.WebviewPanel,
  name: string,
  ver: string,
  folders: readonly vscode.WorkspaceFolder[] | undefined,
): Promise<void> {
  const workspaceFolder = folders?.[0];
  if (!workspaceFolder) {
    throw new Error("No workspace folder is open.");
  }

  const tool = await getToolCommand(workspaceFolder.uri.fsPath);
  await runCommand(`${tool} pub add ${name}:^${ver}`, {
    cwd: workspaceFolder.uri.fsPath,
  });
  await fetchPackages(extensionContext, panel, true);
}

async function removePackage(
  extensionContext: vscode.ExtensionContext,
  panel: vscode.WebviewPanel,
  name: string,
  folders: readonly vscode.WorkspaceFolder[] | undefined,
): Promise<void> {
  const workspaceFolder = folders?.[0];
  if (!workspaceFolder) {
    throw new Error("No workspace folder is open.");
  }

  const tool = await getToolCommand(workspaceFolder.uri.fsPath);
  await runCommand(`${tool} pub remove ${name}`, {
    cwd: workspaceFolder.uri.fsPath,
  });
  await fetchPackages(extensionContext, panel, true);
}

async function deepCleanProject(
  extensionContext: vscode.ExtensionContext,
  panel: vscode.WebviewPanel,
  folders: readonly vscode.WorkspaceFolder[] | undefined,
): Promise<void> {
  const workspaceFolder = folders?.[0];
  if (!workspaceFolder) {
    throw new Error("No workspace folder is open.");
  }

  const cwd = workspaceFolder.uri.fsPath;
  const tool = await getToolCommand(cwd);
  vscode.window.showInformationMessage("Deep Clean in progress...");
  await runCommand(`${tool} clean`, { cwd });
  await runCommand(`${tool} pub get`, { cwd });
  vscode.window.showInformationMessage("Deep Clean finished!");
  await fetchPackages(extensionContext, panel, true);
}

async function analyzeUnusedDependencies(
  extensionContext: vscode.ExtensionContext,
  panel: vscode.WebviewPanel,
  folders: readonly vscode.WorkspaceFolder[] | undefined,
): Promise<void> {
  const workspaceFolder = folders?.[0];
  if (!workspaceFolder) {
    safePostMessage(panel.webview, {
      command: "error",
      message: "No workspace folder is open.",
    });
    return;
  }

  const cwd = workspaceFolder.uri.fsPath;
  const tool = await getToolCommand(cwd);
  const command = `${tool} pub deps --json`;

  try {
    const { stdout } = await runCommand(command, { cwd });
    const parsed = JSON.parse(stdout) as PubDepsJson;
    const packageNames = parsed.packages?.map((pkg) => pkg.name) ?? [];

    safePostMessage(panel.webview, {
      command: "unusedDependencies",
      data: {
        total: packageNames.length,
        names: packageNames,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    safePostMessage(panel.webview, {
      command: "error",
      message: `Dependency analysis failed: ${message}`,
    });
  }
}

export function deactivate(): void { }

function safePostMessage(webview: vscode.Webview, message: any) {
  try {
    webview.postMessage(message);
  } catch (error) {
    // Ignore disposed Webview error
  }
}
