import { copyFileSync } from 'node:fs';

// Keep the plain scripts available at the same relative URLs in the Pages build.
for (const name of ['puzzle.js', 'art.js', 'game.js', 'studio.js']) {
  copyFileSync(new URL(`../${name}`, import.meta.url), new URL(`../dist/${name}`, import.meta.url));
}
