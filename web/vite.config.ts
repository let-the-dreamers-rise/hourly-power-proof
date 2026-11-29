import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import wasm from 'vite-plugin-wasm';

// The Midnight onchain runtime ships as WebAssembly loaded with top-level
// await. ES2022 output supports top-level await natively, so only the wasm
// plugin is needed.
//
// HOURMARK_BASE sets the path the site is served under, for example
// /hourly-power-proof/ on GitHub Pages; Vercel serves it at /. Routes are
// hash-based, so no server rewrites are needed.
const base = process.env.HOURMARK_BASE ?? '/';
if (!/^\/([A-Za-z0-9._-]+\/)*$/.test(base)) throw new Error(`HOURMARK_BASE must look like /name/ (got ${base})`);

export default defineConfig({
  base,
  plugins: [react(), wasm()],
  build: { target: 'es2022', chunkSizeWarningLimit: 4096 },
  optimizeDeps: { exclude: ['@midnightntwrk/onchain-runtime-v4'] },
  server: { port: 5199, strictPort: true },
  preview: { port: 5199, strictPort: true },
});
