// Every folder in ./books becomes a book automatically. See README.md.
import { parseLessons } from './parser.js';
import planned from './planned.json';

const metas = import.meta.glob('./books/*/book.json', { eager: true, import: 'default' });
const files = import.meta.glob('./books/*/*.txt', { eager: true, query: '?raw', import: 'default' });

export const books = Object.entries(metas).map(([path, meta]) => {
  const dir = path.replace('book.json', '');
  const lessons = Object.keys(files).filter((f) => f.startsWith(dir)).sort()
    .flatMap((f) => parseLessons(files[f]))
    .map((l, i) => ({ ...l, number: i + 1, key: `${meta.id}/${l.id}` }));

  // Page 1 is the title page, each lesson takes up to three pages, the last page is the book quiz.
  const pages = [{ type: 'title' }];
  for (const lesson of lessons) {
    const parts = ['learn', ...(lesson.code ? ['code'] : []), 'practice'];
    lesson.firstPage = pages.length;
    parts.forEach((part) => pages.push({ type: 'lesson', lesson, part, parts }));
  }
  pages.push({ type: 'exam' });
  return { ...meta, lessons, pages };
}).sort((a, b) => a.order - b.order);

// Chapters grouped by the part of the book they belong to, in order.
export const partsOf = (lessons) => {
  const parts = [];
  for (const lesson of lessons) {
    const name = lesson.part?.en || 'Chapters';
    if (parts.at(-1)?.name !== name) parts.push({ name, ne: lesson.part?.ne, lessons: [] });
    parts.at(-1).lessons.push(lesson);
  }
  return parts;
};

export const plannedBooks = planned;
export const findBook = (id) => books.find((b) => b.id === id);
