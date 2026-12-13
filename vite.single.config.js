import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
export default defineConfig({
  base: './', publicDir: false,
  define: { 'import.meta.env.VITE_SINGLE': JSON.stringify('1'), __APP_VERSION__: JSON.stringify(process.env.VITE_APP_VERSION || '1.0.0') },
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: { outDir: 'dist-single', assetsInlineLimit: 100000000, chunkSizeWarningLimit: 100000, cssCodeSplit: false },
});
