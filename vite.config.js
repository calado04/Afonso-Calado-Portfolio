import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

/**
 * Builds dist/index.html with JS, CSS and photos inlined, plus the project
 * media from /public (videos, screens) copied next to it. Keep dist/ together
 * and open index.html by double-clicking — no server needed.
 */
export default defineConfig({
  base: './', // relative paths, so dist/ works from any folder or straight from disk
  plugins: [react(), viteSingleFile()],
  build: {
    assetsInlineLimit: 100_000_000, // inline the photos as data URIs
  },
});
