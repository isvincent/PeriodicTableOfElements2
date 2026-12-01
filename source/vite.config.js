import { defineConfig } from 'vite';
import { classroomFonts } from './scripts/classroom-fonts.mjs';

export default defineConfig({
  base: './',
  plugins: [classroomFonts()],
  server: {
    watch: {
      ignored: ['**/.qa/**', '**/.npm-cache/**', '**/.npm-local-cache/**', '**/.taste-skill/**'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three/build/three.core.js')) return 'three-core';
          if (id.includes('/three/build/three.module.js')) return 'three-renderer';
        },
      },
    },
  },
});
