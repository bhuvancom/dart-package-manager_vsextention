import { App } from "vue";

export function createVscodePlugin(vscode: any) {
  return {
    install(app: App) {
      app.config.globalProperties.$vscode = vscode;
      app.provide("vscode", vscode);
    },
  };
}
