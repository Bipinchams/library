import { useMemo, useState } from 'react';
import { BarChart3, BookOpen, Moon, Search, Sun, X } from 'lucide-react';
import BookCard from './BookCard.jsx';
import BookCover from './BookCover.jsx';
import ProgressTracker from './ProgressTracker.jsx';
import { plannedBooks } from '../content/index.js';
import { bookProgress, useStore } from '../store/useStore.jsx';

const has = (text, q) => text.toLowerCase().includes(q);

export default function Library({ books, openBook, openProgress }) {
  const { theme, set, lastBook, last, completed } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [preview, setPreview] = useState(null);
  const q = query.trim().toLowerCase();

  const categories = ['All', ...new Set([...books, ...plannedBooks].map((b) => b.category))];
  const inCategory = (b) => category === 'All' || b.category === category;
  const matches = (b) => !q || has(`${b.title} ${b.titleNe || ''} ${b.description || ''}`, q);
  const shown = books.filter((b) => inCategory(b) && (matches(b) || b.lessons.some((l) => has(`${l.title.en} ${l.title.ne}`, q))));
  const planned = plannedBooks.filter((b) => inCategory(b) && matches(b));

  // Lessons with the word in their title come before lessons that only mention it as a key idea.
  const lessonHits = useMemo(() => {
    if (q.length < 2) return [];
    const rank = (l) => (has(`${l.title.en} ${l.title.ne}`, q) ? 0 : has(l.points.map((p) => p.term).join(' '), q) ? 1 : 2);
    return books.flatMap((book) => book.lessons.map((lesson) => ({ book, lesson, rank: rank(lesson) })))
      .filter((hit) => hit.rank < 2)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 8);
  }, [q, books]);

  const current = books.find((b) => b.id === lastBook);
  const currentPage = current && current.pages[last[current.id] || 0];

  return (
    <div className="library">
      <header className="masthead">
        <div className="masthead-bar">
          <button className="btn" onClick={openProgress}><BarChart3 size={18} /> My progress</button>
          <button className="icon-btn" onClick={() => set({ theme: theme === 'dark' ? 'light' : 'dark' })} aria-label="Switch light or dark mode">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
        <h1>My Learning Library</h1>
        <p className="masthead-ne ne" lang="ne">मेरो सिकाइ पुस्तकालय</p>
        <p className="masthead-sub">Pick a book from the shelf. Every lesson is explained in simple English and Nepali.</p>
        <label className="search">
          <Search size={20} aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search: loop, join, form" aria-label="Search books and lessons" />
          {query && <button className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}
        </label>
        {lessonHits.length > 0 && (
          <ul className="hits">
            {lessonHits.map(({ book, lesson }) => (
              <li key={lesson.key}>
                <button onClick={() => openBook(book.id, lesson.firstPage)}>
                  <strong>{lesson.title.en}</strong> <span>{book.title}, chapter {lesson.number}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main>
        {current && !q && (
          <section className="continue">
            <BookOpen size={28} aria-hidden="true" />
            <div>
              <h2>Continue: {current.title}</h2>
              <p>{currentPage?.lesson ? `Chapter ${currentPage.lesson.number}, ${currentPage.lesson.title.en}` : 'Front page'}, page {(last[current.id] || 0) + 1} of {current.pages.length}</p>
              <ProgressTracker percent={bookProgress(current, completed).percent} />
            </div>
            <button className="btn btn-primary" onClick={() => openBook(current.id)}>Continue reading</button>
          </section>
        )}

        <div className="chips" role="group" aria-label="Subject categories">
          {categories.map((c) => (
            <button key={c} className={c === category ? 'chip on' : 'chip'} aria-pressed={c === category} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>

        {shown.length > 0 && (
          <section aria-label="Books ready to read">
            <h2 className="shelf-title">Ready to read</h2>
            <div className="shelf">{shown.map((book) => <BookCard key={book.id} book={book} openBook={openBook} />)}</div>
          </section>
        )}

        {planned.length > 0 && (
          <section aria-label="Books not written yet">
            <h2 className="shelf-title">Not written yet</h2>
            <p className="shelf-note">These shelves are reserved. Select a book to see its planned chapters.</p>
            <div className="shelf shelf-small">
              {planned.map((book) => (
                <article className="book-card" key={book.id}>
                  <button className="book-stand" onClick={() => setPreview(book)} aria-label={`Planned chapters of ${book.title}`}>
                    <BookCover book={book} planned />
                  </button>
                  <div className="plank" aria-hidden="true" />
                  <p>{book.category}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {!shown.length && !planned.length && <p className="empty">No book matches “{query}”. Try a shorter word.</p>}
      </main>

      {preview && (
        <div className="modal-back" onClick={() => setPreview(null)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label={preview.title} onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn modal-close" onClick={() => setPreview(null)} aria-label="Close"><X size={18} /></button>
            <h2>{preview.title}</h2>
            <p>This book has no lessons yet. Planned chapters:</p>
            <ol>{preview.outline.map((c) => <li key={c}>{c}</li>)}</ol>
          </div>
        </div>
      )}
    </div>
  );
}
