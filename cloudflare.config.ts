import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'lifewell-neon',
    compatibilityDate: '2026-12-21',
    assets: {
      notFoundHandling: 'single-page-application',
    },
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
  },
});
