import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default ({ mode }: { mode: string }) => {
  process.env = Object.assign(process.env, loadEnv(mode, process.cwd(), ''));

  return defineConfig({
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    },
    
    // 👇 TU BLOQUE 'SERVER' MODIFICADO
    server: {
      open: '/app',
      
      // AÑADE ESTO:
      proxy: {
        '/api': {
          target: 'http://localhost:5007', // La dirección de tu backend
          changeOrigin: true,
        }
      }
      // FIN DE LO AÑADIDO
    }
  });
};