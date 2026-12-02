import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const assets = resolve('public/assets');
const exists = async (path) => access(resolve(assets, path)).then(() => true, () => false);
const find = async (paths) => {
  for (const path of paths) {
    if (await exists(path)) return path;
  }
  return null;
};

await mkdir(assets, { recursive: true });
const [logo, music] = await Promise.all([
  find(['logo/gratia.png', 'logo/gratia.svg', 'logo/gratia.webp', 'logo/gratia.jpg']),
  find(['audio/stille-nacht.mp3', 'audio/stille-nacht.m4a', 'audio/stille-nacht.ogg']),
]);
await writeFile(resolve(assets, 'local.json'), JSON.stringify({ logo, music }));
