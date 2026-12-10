import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import ProgressTracker from './ProgressTracker.jsx';
import BookmarkManager from './BookmarkManager.jsx';
import { bookProgress, useStore } from '../store/useStore.jsx';

export default function Dashboard({ books, openBook, home }) {
  const { completed, quiz, notes, bookmarks, reset } = useStore();
  const [confirm, setConfirm] = useState(false);
  const lessons = books.flatMap((b) => b.lessons.map((l) => ({ book: b, lesson: l })));
  const done = lessons.filter((x) => completed[x.lesson.key]).length;
  const scores = Object.entries(quiz);
  const correct = scores.reduce((n, [, s]) => n + s.score, 0);
  const asked = scores.reduce((n, [, s]) => n + s.total, 0);
  const title = (key) => {
    const found = lessons.find((x) => x.lesson.key === key);
    if (found) return `${found.book.title}: ${found.lesson.title.en}`;
    return `${books.find((b) => key === `${b.id}/exam`)?.title || key}: book quiz`;
  };
  const open = (key) => {
    const found = lessons.find((x) => x.lesson.key === key);
    if (found) openBook(found.book.id, found.lesson.firstPage);
    else {
      const book = books.find((b) => key === `${b.id}/exam`);
      if (book) openBook(book.id, book.pages.length - 1);
    }
  };

  return (
    <div className="dashboard">
      <button className="btn" onClick={home}><ArrowLeft size={18} /> Back to library</button>
      <h1>My progress</h1>
      <dl className="stats">
        <div><dt>Lessons completed</dt><dd>{done} <small>of {lessons.length}</small></dd></div>
        <div><dt>Quiz answers correct</dt><dd>{asked ? Math.round((correct / asked) * 100) : 0}%<small> {correct} of {asked}</small></dd></div>
        <div><dt>Bookmarks</dt><dd>{bookmarks.length}</dd></div>
        <div><dt>Notes</dt><dd>{Object.keys(notes).length}</dd></div>
      </dl>

      <section>
        <h2>Books</h2>
        {books.map((book) => {
          const p = bookProgress(book, completed);
          return (
            <button className="row" key={book.id} onClick={() => openBook(book.id)}>
              <strong>{book.title}</strong>
              <ProgressTracker percent={p.percent} label={`${p.done} of ${p.total}`} />
            </button>
          );
        })}
      </section>

      <section>
        <h2>Quiz scores</h2>
        {!scores.length && <p className="empty">No scores yet. Answer the questions at the end of any lesson.</p>}
        {scores.map(([key, s]) => (
          <button className="row" key={key} onClick={() => open(key)}><span>{title(key)}</span><strong>{s.score}/{s.total} <small>best {s.best}</small></strong></button>
        ))}
      </section>

      <section>
        <h2>Bookmarks</h2>
        <BookmarkManager books={books} open={openBook} />
      </section>

      <section>
        <h2>Notes</h2>
        {!Object.keys(notes).length && <p className="empty">No notes yet. Write one under any lesson.</p>}
        {Object.entries(notes).map(([key, text]) => (
          <button className="row row-note" key={key} onClick={() => open(key)}><strong>{title(key)}</strong><span>{text}</span></button>
        ))}
      </section>

      {confirm ? (
        <p className="confirm">This erases completed lessons, scores, notes and bookmarks on this device.{' '}
          <button className="btn btn-danger" onClick={() => { reset(); setConfirm(false); }}>Erase my progress</button>{' '}
          <button className="btn" onClick={() => setConfirm(false)}>Keep it</button>
        </p>
      ) : <button className="btn" onClick={() => setConfirm(true)}>Reset progress</button>}
    </div>
  );
}
