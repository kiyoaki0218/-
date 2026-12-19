import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vercel では Framework Preset が Vite として自動検出され、
// Build Command: npm run build / Output Directory: dist でそのままデプロイできます。
export default defineConfig({
  plugins: [react()],
});
