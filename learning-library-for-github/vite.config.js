import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { syncPictures } from './scripts/sync-pictures.mjs';

// Copies the pictures named in lesson files before building, and again when a lesson changes.
const pictures = () => ({
  name: 'lesson-pictures',
  buildStart() { syncPictures(); },
  handleHotUpdate({ file }) { if (file.endsWith('.txt') || file.endsWith('book.json')) syncPictures(); },
});

// `vite build --mode single` makes one self-contained index.html (works by double-click).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [pictures(), react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', chunkSizeWarningLimit: 4000 },
}));
