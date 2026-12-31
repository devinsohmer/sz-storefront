import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
export default defineConfig({
  root: __dirname, base: './', publicDir: '../public',
  plugins: [react(), tailwindcss(), { name: 'preview-catalog', enforce: 'pre', resolveId: (id) => (id.endsWith('data/mockCatalog') ? resolve(__dirname, 'catalog.ts') : null) }],
  define: { 'import.meta.env.VITE_PREVIEW': 'true', 'import.meta.env.VITE_FOURTHWALL_TOKEN': '""' },
  build: { outDir: '../dist-preview', emptyOutDir: true, assetsInlineLimit: 0 },
});
