import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

// Astro integration: decode public/profile.jpg.b64 -> public/profile.jpg at config-setup.
// Runs during `astro dev` AND `astro build` (inside the Astro lifecycle), so the photo
// binary is produced even if the npm prebuild hook is bypassed (e.g. Vercel runs astro build directly).
function decodePhotoIntegration() {
  return {
    name: 'decode-photo',
    hooks: {
      'astro:config:setup': () => {
        const b64Path = path.join(process.cwd(), 'public', 'profile.jpg.b64');
        const outPath = path.join(process.cwd(), 'public', 'profile.jpg');
        if (fs.existsSync(b64Path)) {
          const b64 = fs.readFileSync(b64Path, 'utf8').trim();
          fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
          console.log('decode-photo: public/profile.jpg restored from b64 (' + b64.length + ' chars)');
        } else {
          console.log('decode-photo: profile.jpg.b64 not found, skipping');
        }
      }
    }
  };
}

export default defineConfig({
  site: 'https://navis-portfolio.local',
  output: 'static',
  integrations: [react(), decodePhotoIntegration()],
  vite: {
    plugins: [tailwindcss()]
  },
  build: {
    inlineStylesheets: 'auto'
  },
  compressHTML: true
});
