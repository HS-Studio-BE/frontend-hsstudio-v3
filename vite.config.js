import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';

// Libraries every page needs go into one long-cached "vendor" chunk, so a
// content update doesn't make visitors re-download React etc. Keep this a
// single chunk: splitting these into several vendor chunks lets Rollup
// create cycles between them (react-i18next then runs before React is
// initialised and the app fails to start). Page-specific libraries (the
// contact form's phone/date pickers) stay in their own lazy chunks.
const VENDOR = ['react', 'react-dom', 'scheduler', 'react-router', 'react-router-dom', 'i18next', 'react-i18next', 'simplebar-react', 'simplebar-core'];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Don't watch video files: while a big video is still being copied in,
      // Windows keeps it locked and the watcher's EBUSY error takes the dev
      // server down. After swapping a video, refresh the page yourself.
      ignored: ['**/*.mp4', '**/*.mov', '**/*.webm'],
    },
  },
  build: {
    // Read by scripts/prerender.mjs to preload each page's (hashed) hero image.
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const pkg = id.split(/[\\/]node_modules[\\/]/).pop()?.split(/[\\/]/)[0];
          return id.includes('node_modules') && VENDOR.includes(pkg) ? 'vendor' : undefined;
        },
      },
    },
  },
});
