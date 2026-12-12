import { defineConfig } from 'astro/config';

// Static portfolio site for Muhammad Navis Ihsan.
// Output is fully static HTML/CSS/JS in dist/.
export default defineConfig({
  site: 'https://navis-portfolio.local',
  output: 'static',
  build: {
    inlineStylesheets: 'auto'
  },
  compressHTML: true
});
