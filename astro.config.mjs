import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://wufei-png.github.io',
  base: '/wufei-png',
  trailingSlash: 'always',
  publicDir: './site',
});
