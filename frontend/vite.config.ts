import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

function syncFrappeWwwHtml(): Plugin {
  return {
    name: 'sync-frappe-www-html',
    closeBundle() {
      const builtIndexPath = resolve(__dirname, '../smarty_group_manager/public/frontend/index.html');
      const wwwTargetPath = resolve(__dirname, '../smarty_group_manager/www/group_manager.html');
      try {
        const builtHtml = readFileSync(builtIndexPath, 'utf8');
        const injectedBoot = builtHtml.replace(
          '<div id="root"></div>',
          `<div id="root"></div>
    <script>
      window.csrf_token = "{{ csrf_token }}";
      window.sgcm_boot = {
        siteName: "{{ site_name }}",
        currentUser: "{{ current_user }}"
      };
    </script>`
        );
        writeFileSync(wwwTargetPath, injectedBoot, 'utf8');
      } catch {
        // Ignore when running vite dev server without production dist output.
      }
    }
  };
}

export default defineConfig(({ command }) => ({
  root: __dirname,
  base: command === 'build' ? '/assets/smarty_group_manager/frontend/' : '/',
  plugins: [react(), syncFrappeWwwHtml()],
  resolve: {
    alias: {
      '@shared': resolve(__dirname, '../shared/src')
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8000',
      '/assets': 'http://127.0.0.1:8000'
    }
  },
  build: {
    outDir: resolve(__dirname, '../smarty_group_manager/public/frontend'),
    emptyOutDir: true,
    sourcemap: false
  }
}));
