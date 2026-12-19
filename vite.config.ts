import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vercel では Framework Preset が Vite として自動検出され、
// Build Command: npm run build / Output Directory: dist でそのままデプロイできます。
// index.html（ゲーム画面）と notices.html（お知らせ一覧）の2ページをビルドします。
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        notices: 'notices.html',
      },
    },
  },
});
