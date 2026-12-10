// Lesson authors just type an emoji in @pics (and "emblem" in book.json).
// This copies the matching 3D picture (Microsoft Fluent Emoji, MIT) into src/assets/pictures.
import { readdirSync, readFileSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeOf, parseLessons } from '../src/content/parser.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'node_modules/@lobehub/fluent-emoji-3d/assets');
const target = join(root, 'src/assets/pictures');

export function syncPictures() {
  mkdirSync(target, { recursive: true });
  const wanted = new Set(['📚']);
  const books = join(root, 'src/content/books');
  for (const id of readdirSync(books)) {
    const dir = join(books, id);
    if (!existsSync(join(dir, 'book.json'))) continue;
    wanted.add(JSON.parse(readFileSync(join(dir, 'book.json'), 'utf8')).emblem);
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.txt'))) {
      for (const lesson of parseLessons(readFileSync(join(dir, f), 'utf8'))) {
        lesson.pics.forEach((p) => p.icon && wanted.add(p.icon));
      }
    }
  }
  for (const b of JSON.parse(readFileSync(join(root, 'src/content/planned.json'), 'utf8'))) wanted.add(b.emblem);
  const missing = [];
  for (const emoji of wanted) {
    const name = [codeOf(emoji), codeOf(emoji, true)].find((c) => existsSync(join(source, `${c}.webp`)));
    if (name) copyFileSync(join(source, `${name}.webp`), join(target, `${codeOf(emoji)}.webp`));
    else missing.push(emoji);
  }
  if (missing.length) console.warn('No picture found for:', missing.join(' '));
  return missing;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) syncPictures();
