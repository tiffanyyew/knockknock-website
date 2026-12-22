import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      port: 3000,
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            // Core React — loads first, tiny
            'vendor-react': ['react', 'react-dom', 'react-router-dom'],
            // Firebase — loads after auth check
            'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
            // Animation libs — loads with UI
            'vendor-motion': ['motion/react', 'gsap'],
            // Three.js + R3F — only needed on 3D pages
            'vendor-three': ['three', '@react-three/fiber', '@react-three/drei'],
            // Zustand state
            'vendor-state': ['zustand'],
          },
        },
      },
    },
  };
});
