import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({
  base: './', publicDir: false,
  define: { 'import.meta.env.VITE_SINGLE': JSON.stringify('1') },
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: { outDir: 'dist-single', assetsInlineLimit: 100000000, chunkSizeWarningLimit: 100000, cssCodeSplit: false },
});
