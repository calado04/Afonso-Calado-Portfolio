import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Builds the Talpeye live-section replicas into the portfolio's public folder.
// Run from the portfolio root: npm run build:talpeye
const here = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  root: here('.'),
  base: './',
  plugins: [react()],
  resolve: {
    alias: { '@': here('./src'), 'next/link': here('./src/stubs/link.tsx') },
  },
  build: {
    outDir: here('../../public/projects/talpeye/live'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 1000,
  },
});
