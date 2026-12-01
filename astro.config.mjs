// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://mareks2004.github.io',
  base: '/Editorial_Linux',
  vite: {
    plugins: [tailwindcss()],
  },
});
