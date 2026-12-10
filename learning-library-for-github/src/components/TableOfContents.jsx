import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search } from 'lucide-react';
import BookmarkManager from './BookmarkManager.jsx';
import { pick } from './Bi.jsx';
import { books, partsOf } from '../content/index.js';
import { useStore } from '../store/useStore.jsx';

const textOf = (l) => [
  l.title.en, l.title.ne, ...[...l.intro, ...l.why, ...l.life, ...l.summary].flatMap((p) => [p.en, p.ne]),
  ...l.points.flatMap((p) => [p.term, p.en, p.ne]), l.code,
].join('\n').toLowerCase();

export default function TableOfContents({ book, current, page, goPage }) {
  const { completed, lang } = useStore();
  const [tab, setTab] = useState('chapters');
  const [query, setQuery] = useState('');
  const list = useRef();
  const q = query.trim().toLowerCase();

  const index = useMemo(() => book.lessons.map((lesson) => ({ lesson, text: textOf(lesson) })), [book]);
  const results = q.length > 1 ? index.filter((x) => x.text.includes(q)).map((x) => x.lesson) : null;

  const parts = partsOf(book.lessons);

  useEffect(() => {
    const el = list.current?.querySelector('[aria-current="true"]');
    if (el) list.current.scrollTop = el.offsetTop - list.current.clientHeight / 3;
  }, [current, tab]);

  const item = (lesson) => (
    <li key={lesson.id}>
      <button aria-current={current === lesson.id} onClick={() => goPage(lesson.firstPage)}>
        <span className="toc-num">{completed[lesson.key] ? <Check size={15} aria-label="completed" /> : lesson.number}</span>
        <span className={lang === 'ne' ? 'ne' : ''}>{pick(lang, lesson.title.en, lesson.title.ne)}</span>
        <span className="toc-page">{lesson.firstPage + 1}</span>
      </button>
    </li>
  );

  return (
    <div className="toc">
      <label className="toc-search">
        <Search size={16} aria-hidden="true" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search in this book" aria-label="Search in this book" />
      </label>
      <div className="segmented toc-tabs">
        <button className={tab === 'chapters' ? 'on' : ''} onClick={() => setTab('chapters')}>Contents</button>
        <button className={tab === 'marks' ? 'on' : ''} onClick={() => setTab('marks')}>Bookmarks</button>
      </div>
      <div className="toc-list" ref={list}>
        {results ? (
          <>
            <p className="toc-count">{results.length} {results.length === 1 ? 'lesson mentions' : 'lessons mention'} “{query}”</p>
            <ol>{results.map(item)}</ol>
          </>
        ) : tab === 'marks' ? (
          <BookmarkManager books={books} bookId={book.id} open={(_, p) => goPage(p)} />
        ) : (
          <>
            <button className="toc-extra" aria-current={page === 0} onClick={() => goPage(0)}>Front page and contents</button>
            {parts.map((part) => (
              <section key={part.name}>
                <h3>
                  <span className={lang === 'ne' ? 'ne' : ''}>{pick(lang, part.name, part.ne)}</span>
                  <small>{part.lessons.filter((l) => completed[l.key]).length}/{part.lessons.length}</small>
                </h3>
                <ol>{part.lessons.map(item)}</ol>
              </section>
            ))}
            <button className="toc-extra" aria-current={page === book.pages.length - 1} onClick={() => goPage(book.pages.length - 1)}>Book quiz</button>
          </>
        )}
      </div>
    </div>
  );
}
