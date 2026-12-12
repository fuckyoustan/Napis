// Build-time: decode public/profile.jpg.b64 -> public/profile.jpg
// Runs via npm prebuild/predev hooks so Vercel (and local) get the binary photo
// from the text-only base64 file that's pushed to GitHub.
import fs from 'fs';
import path from 'path';

const b64Path = path.join(process.cwd(), 'public', 'profile.jpg.b64');
const outPath = path.join(process.cwd(), 'public', 'profile.jpg');

if (fs.existsSync(b64Path)) {
  const b64 = fs.readFileSync(b64Path, 'utf8').trim();
  fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
  console.log('decode-photo: public/profile.jpg restored from profile.jpg.b64 (' + b64.length + ' chars)');
} else {
  console.log('decode-photo: profile.jpg.b64 not found, skipping');
}
