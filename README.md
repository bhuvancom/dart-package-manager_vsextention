# <img src="assets/logo.png" width="40" height="40" align="center" style="margin-right: 12px;"> Dart Package Manager (DPM) VS Code Extension

[![Publish](https://github.com/bhuvancom/dart_package_manager/actions/workflows/publish_vscode.yml/badge.svg)](https://github.com/bhuvancom/dart_package_manager/actions/workflows/publish_vscode.yml)
[![Auto Tag](https://github.com/bhuvancom/dart_package_manager/actions/workflows/auto_tag_vscode.yml/badge.svg)](https://github.com/bhuvancom/dart_package_manager/actions/workflows/auto_tag_vscode.yml)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Marketplace](https://img.shields.io/visual-studio-marketplace/v/bhuvancom.dart-package-manager.svg?color=orange&label=VS%20Marketplace)](https://marketplace.visualstudio.com/items?itemName=bhuvancom.dart-package-manager)

**Elevate your Flutter & Dart development with a stunning, feature-rich visual dependency manager.**

The DPM VS Code Extension brings the power of the [DPM CLI](https://github.com/bhuvancom/dart_package_manager) directly into your editor with a premium, dashboard-style interface. Effortlessly manage updates, audit security, and optimize your project structure.

---

## ✨ Key Features

### 🖥️ Stunning Interactive Dashboard

A modern, glassmorphism-inspired UI provides a comprehensive overview of your project's health. Monitor total dependencies, pending updates, and security risks at a glance.

### 🔄 One-Click Updates

Stop manually editing `pubspec.yaml`. DPM detects outdated packages and allows you to upgrade them individually or in bulk with a single click.

### 🛡️ Real-Time Security Audits

Stay protected with integrated vulnerability scanning. DPM leverages the **OSV API** and **pub.dev advisories** to alert you to known security risks in your dependencies.

### 🧠 AI-Powered Package Discovery

Can't find the right package? Use the AI tab to describe your requirements in natural language (e.g., _"I need a package to crop images"_), and get smart suggestions powered by Gemini.

### 🧹 Deep Project Analysis & Clean

- **Unused Dependency Detection**: Identify packages that are imported but never used, keeping your bundle lean.
- **Deep Clean ("Nuke It")**: Resolve stubborn environment issues with a one-click clean that wipes `.dart_tool`, `build`, and lockfiles before fresh reinstallation.

### 📂 Monorepo Support

DPM natively handles complex workspace structures, allowing you to manage dependencies across multiple packages in a single view.

---

## 🚀 Getting Started

1. **Install** the extension from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=bhuvancom.dart-package-manager).
2. **Open a Flutter or Dart project** in VS Code.
3. **Launch DPM** via the Command Palette (`Cmd+Shift+P` or `Ctrl+Shift+P`) and search for:
   > `Open Dart Package Manager`
4. **Enjoy** a more streamlined dependency management experience!

---

## 🛠 AI Features Setup

To enable **AI Discovery**, ensure you have the [DPM CLI](https://github.com/bhuvancom/dart_package_manager_vs) installed and a `DPM_API_KEY` set in your environment:

```bash
export DPM_API_KEY="your-google-ai-studio-key"
```

---

## 🤝 Contributing & Support

Contributions are welcome! If you encounter any bugs or have feature requests, please open an issue on our [GitHub Repository](https://github.com/bhuvancom/dart_package_manager_vs/issues).

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
