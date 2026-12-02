import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const { VITE_PUBLIC_URL } = loadEnv(mode, process.cwd(), 'VITE_');
  const base = VITE_PUBLIC_URL ? new URL('.', VITE_PUBLIC_URL.replace(/\/?$/, '/')) : null;
  return {
    base: './',
    plugins: [{
      name: 'share-image',
      transformIndexHtml(html) {
        return html.replace('__SHARE_IMAGE__', base ? new URL('assets/christmas-preview.jpg', base).href : './assets/christmas-preview.jpg');
      },
    }],
  };
});
