// Run `npm run check` after editing lessons. Lists anything missing or malformed.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseLessons } from '../src/content/parser.js';

const root = new URL('../src/content/books/', import.meta.url).pathname;
const problems = [];
let total = 0;
for (const book of readdirSync(root)) {
  if (!existsSync(join(root, book, 'book.json'))) continue;
  const ids = new Set();
  const lessons = readdirSync(join(root, book)).filter((f) => f.endsWith('.txt')).sort()
    .flatMap((f) => parseLessons(readFileSync(join(root, book, f), 'utf8')));
  for (const l of lessons) {
    const bad = (m) => problems.push(`${book}/${l.id}: ${m}`);
    if (ids.has(l.id)) bad('id used twice');
    ids.add(l.id);
    for (const key of ['intro', 'why', 'life', 'pics', 'visuals', 'points', 'summary', 'mcq', 'qa', 'task']) {
      if (!l[key].length) bad(`@${key === 'visuals' ? 'visual' : key} is missing`);
    }
    if (!/[\u0900-\u097F]/.test(l.title.ne)) bad('the title needs a Nepali version after "~"');
    for (const key of ['intro', 'why', 'life', 'run', 'use', 'summary']) {
      l[key].forEach((p) => !/[ऀ-ॿ]/.test(p.ne) && bad(`@${key} needs a Nepali line under the English one`));
    }
    l.mcq.forEach((q, i) => {
      if (q.options.filter((o) => o.correct).length !== 1) bad(`question ${i + 1} needs exactly one "+" option`);
      if (!q.why) bad(`question ${i + 1} has no "!" explanation`);
    });
    const count = l.code ? l.code.split('\n').length : 0;
    l.lines.forEach((n) => n.ref.split('-').some((x) => !(+x >= 1 && +x <= count)) && bad(`@lines ${n.ref} is outside the code`));
    l.visuals.forEach((v) => !(v.items.length || v.tables.length) && bad('empty @visual'));
  }
  console.log(`${book}: ${lessons.length} lessons`);
  total += lessons.length;
}
console.log(`${total} lessons, ${problems.length} problem(s)`);
problems.forEach((p) => console.log(' -', p));
process.exit(problems.length ? 1 : 0);
