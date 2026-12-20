import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
export default defineConfig({
  root: 'spa',
  base: './',
  publicDir: path.resolve(__dirname, 'public'),
  plugins: [react(), { name: 'rel-img', enforce: 'pre', transform(code, id) { if (id.includes('/src/') && /\.(tsx?|json)$/.test(id)) return code.replace(/(["'`])\/img\//g, '$1./img/'); } }],
  resolve: { alias: [
    { find: 'next/link', replacement: path.resolve(__dirname, 'spa/shims/link.tsx') },
    { find: 'next/image', replacement: path.resolve(__dirname, 'spa/shims/image.tsx') },
    { find: 'next/navigation', replacement: path.resolve(__dirname, 'spa/shims/router.tsx') },
    { find: '@', replacement: path.resolve(__dirname, 'src') },
  ] },
  define: { 'process.env.NEXT_PUBLIC_STATIC': JSON.stringify('1'), 'process.env.NEXT_PUBLIC_ADMIN_HASH': JSON.stringify(process.env.ADMIN_HASH || ''), 'process.env.NODE_ENV': JSON.stringify('production') },
  css: { postcss: path.resolve(__dirname) },
  build: { outDir: path.resolve(__dirname, 'dist-artifact'), emptyOutDir: true, chunkSizeWarningLimit: 2000, assetsInlineLimit: 0 },
});
