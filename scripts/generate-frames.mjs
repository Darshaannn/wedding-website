import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ffmpeg from 'ffmpeg-static';

const assestsDir = path.resolve('assests');
const outBase = path.resolve('public/assets/frames');
const desktopDir = path.join(outBase, 'desktop');
const mobileDir = path.join(outBase, 'mobile');

fs.mkdirSync(desktopDir, { recursive: true });
fs.mkdirSync(mobileDir, { recursive: true });

const files = fs.readdirSync(assestsDir);
const clip1 = files.find((f) => f.startsWith('Camera_tracking_riverside') && f.endsWith('.mp4'));
const clip2 = files.find((f) => f.startsWith('Camera_moving_toward') && f.endsWith('.mp4'));
const clip3 = files.find((f) => f.startsWith('Camera_moving_through') && f.endsWith('.mp4'));

if (!clip1 || !clip2 || !clip3) {
  console.error('Missing source clips in assests/');
  process.exit(1);
}

const clips = [
  path.join(assestsDir, clip1),
  path.join(assestsDir, clip2),
  path.join(assestsDir, clip3),
];

// Extract desktop (1280x720, WebP q=85) and mobile (720x405, WebP q=82) frames
// Using offline xfade bridges (0.58s / ~14 frames each) at clip boundaries for seamless scroll transitions
const xfadeFilter =
  '[0:v][1:v]xfade=transition=fade:duration=0.58:offset=3.45[v01];' +
  '[v01][2:v]xfade=transition=fade:duration=0.58:offset=6.90[v]';

console.log('Extracting desktop WebP frames with xfade bridges (1280x720, q=85)...');
execFileSync(
  ffmpeg,
  [
    '-y',
    '-i', clips[0],
    '-i', clips[1],
    '-i', clips[2],
    '-filter_complex', xfadeFilter,
    '-map', '[v]',
    '-c:v', 'libwebp',
    '-quality', '85',
    '-preset', 'picture',
    path.join(desktopDir, 'frame-%04d.webp'),
  ],
  { stdio: 'inherit' },
);

console.log('Extracting mobile WebP frames with xfade bridges (720x405, q=82)...');
execFileSync(
  ffmpeg,
  [
    '-y',
    '-i', clips[0],
    '-i', clips[1],
    '-i', clips[2],
    '-filter_complex', `${xfadeFilter};[v]scale=720:405:flags=lanczos[vm]`,
    '-map', '[vm]',
    '-c:v', 'libwebp',
    '-quality', '82',
    '-preset', 'picture',
    path.join(mobileDir, 'frame-%04d.webp'),
  ],
  { stdio: 'inherit' },
);

const desktopFiles = fs.readdirSync(desktopDir).filter((f) => f.endsWith('.webp')).sort();
const mobileFiles = fs.readdirSync(mobileDir).filter((f) => f.endsWith('.webp')).sort();

const desktopBytes = desktopFiles.reduce((sum, f) => sum + fs.statSync(path.join(desktopDir, f)).size, 0);
const mobileBytes = mobileFiles.reduce((sum, f) => sum + fs.statSync(path.join(mobileDir, f)).size, 0);

const manifest = {
  frameCount: desktopFiles.length,
  fps: 24,
  desktop: {
    width: 1280,
    height: 720,
    totalBytes: desktopBytes,
    paths: desktopFiles.map((f) => `/assets/frames/desktop/${f}`),
  },
  mobile: {
    width: 720,
    height: 405,
    totalBytes: mobileBytes,
    paths: mobileFiles.map((f) => `/assets/frames/mobile/${f}`),
  },
  scenes: [
    { id: 'arrival', startFrame: 0, endFrame: Math.floor(desktopFiles.length * 0.33) },
    { id: 'approach', startFrame: Math.floor(desktopFiles.length * 0.33), endFrame: Math.floor(desktopFiles.length * 0.66) },
    { id: 'entrance', startFrame: Math.floor(desktopFiles.length * 0.66), endFrame: desktopFiles.length - 1 },
  ],
};

fs.writeFileSync(path.join(outBase, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Manifest written: ${manifest.frameCount} frames | Desktop: ${(desktopBytes / 1024 / 1024).toFixed(2)} MB | Mobile: ${(mobileBytes / 1024 / 1024).toFixed(2)} MB`);
