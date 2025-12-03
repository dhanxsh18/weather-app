// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react'; // <--- This line is the import on line 2

export default defineConfig({
  plugins: [react()],
});