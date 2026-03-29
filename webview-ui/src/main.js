import { createApp } from "vue";
import App from "./App.vue";
import { createVscodePlugin } from "./plugins/vscode";
const app = createApp(App);
app.use(createVscodePlugin(window.vscode));
app.mount("#app");
//# sourceMappingURL=main.js.map