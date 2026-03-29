import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    plugins: [vue()],
    build: {
        lib: {
            entry: 'src/main.ts',
            name: 'DartPackageManagerWebview',
            fileName: 'webview',
            formats: ['iife']
        },
        rollupOptions: {
            output: {
                inlineDynamicImports: true
            }
        },
        cssCodeSplit: false,
        minify: false // Keep readable for debugging
    }
})