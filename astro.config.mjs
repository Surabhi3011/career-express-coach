import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://surabhi3011.github.io',
  base: '/career-express-coach',
  trailingSlash: 'always',
  integrations: [react()],
});
