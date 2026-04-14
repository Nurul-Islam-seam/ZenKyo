import fs from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';

// ADDED: Serve local KanjiVG files from /data/svg/{unicode}.svg without external fetches.
const createLocalKanjiSvgPlugin = (): Plugin => {
  const kanjiRoot = path.resolve(__dirname, 'kanji');

  const serveSvgFile = (req: any, res: any, next: () => void) => {
    const rawUrl = typeof req.url === 'string' ? req.url.split('?')[0] : '';
    const relativeFile = decodeURIComponent(rawUrl).replace(/^\/+/, '');

    if (!relativeFile || !relativeFile.toLowerCase().endsWith('.svg')) {
      next();
      return;
    }

    if (relativeFile.includes('..')) {
      res.statusCode = 400;
      res.end('Invalid SVG path');
      return;
    }

    const resolved = path.resolve(kanjiRoot, relativeFile);
    const normalizedRoot = kanjiRoot.toLowerCase();
    const normalizedResolved = resolved.toLowerCase();
    const inRoot = normalizedResolved === normalizedRoot || normalizedResolved.startsWith(`${normalizedRoot}${path.sep.toLowerCase()}`);

    if (!inRoot) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }

    fs.readFile(resolved, (error, data) => {
      if (error) {
        next();
        return;
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.end(data);
    });
  };

  return {
    name: 'local-kanji-svg',
    configureServer(server) {
      server.middlewares.use('/data/svg', serveSvgFile);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/data/svg', serveSvgFile);
    },
    closeBundle() {
      if (!fs.existsSync(kanjiRoot)) return;
      const outDir = path.resolve(__dirname, 'dist', 'data', 'svg');
      fs.mkdirSync(path.dirname(outDir), { recursive: true });
      fs.cpSync(kanjiRoot, outDir, { recursive: true, force: true });
    }
  };
};

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    // MODIFIED: Added local KanjiVG static serving/copy plugin.
    plugins: [react(), tailwindcss(), createLocalKanjiSvgPlugin()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
