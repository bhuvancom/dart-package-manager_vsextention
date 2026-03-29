import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    plugins: [vue()],
    build: {
        rollupOptions: {
            input: 'src/main.ts',
            output: {
                entryFileNames: 'webview.iife.js',
                assetFileNames: 'style.css',
                format: 'iife'
            }
        },
        cssCodeSplit: false,
        minify: false // Keep readable for debugging
    }
})