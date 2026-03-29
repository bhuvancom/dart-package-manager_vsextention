export function createVscodePlugin(vscode) {
    return {
        install(app) {
            app.config.globalProperties.$vscode = vscode;
            app.provide("vscode", vscode);
        },
    };
}
//# sourceMappingURL=vscode.js.map