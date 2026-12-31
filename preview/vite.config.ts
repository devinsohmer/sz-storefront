import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({ root: __dirname, base: './', publicDir: '../public', plugins: [react(), tailwindcss()], define: { 'import.meta.env.VITE_PREVIEW': 'true' }, build: { outDir: '../dist-preview', emptyOutDir: true } });
