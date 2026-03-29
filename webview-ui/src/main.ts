import { createApp } from "vue";
import App from "./App.vue";
import { createVscodePlugin } from "./plugins/vscode";

// Make vscode available globally
declare global {
  interface Window {
    vscode: any;
  }
}

const app = createApp(App);
app.use(createVscodePlugin(window.vscode));
app.mount("#app");
