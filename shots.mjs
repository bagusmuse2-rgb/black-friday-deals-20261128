// Takes the entry's screenshots with chrome-headless-shell: renders the site
// at the views in shots.json and writes JPEGs into screenshots/.
// Usage: node shots.mjs   (serves nothing itself: run `node serve.ts` first)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const CHROME =
  '/home/hatch/workspace/toon-shorts-pack/toon-shorts-pack/engine/node_modules/.remotion/chrome-headless-shell/linux64/chrome-headless-shell-linux64/chrome-headless-shell';
const PORT = process.env.PORT ?? '8080';
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));

mkdirSync(join(here, 'screenshots'), { recursive: true });
for (const shot of shots) {
  const url = `http://localhost:${PORT}${shot.path}`;
  const png = join(here, 'screenshots', shot.file.replace(/\.jpe?g$/i, '.png'));
  execFileSync(
    CHROME,
    [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--hide-scrollbars',
      `--window-size=${shot.viewport.width},${shot.viewport.height}`,
      `--screenshot=${png}`,
      url,
    ],
    { stdio: 'inherit' },
  );
  console.log(`captured ${shot.file} at ${shot.viewport.width}x${shot.viewport.height}`);
}
console.log('done — convert to JPEG with shots-to-jpg.py');
