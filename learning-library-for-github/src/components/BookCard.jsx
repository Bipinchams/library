import { useRef } from 'react';
import BookCover from './BookCover.jsx';
import ProgressTracker from './ProgressTracker.jsx';
import { bookProgress, useStore } from '../store/useStore.jsx';

export default function BookCard({ book, openBook }) {
  const { completed, last } = useStore();
  const stand = useRef();
  const { percent, done } = bookProgress(book, completed);
  const open = () => openBook(book.id, undefined, stand.current.getBoundingClientRect());

  return (
    <article className="book-card">
      <button className="book-stand" ref={stand} onClick={open} aria-label={`Open ${book.title}`}>
        <BookCover book={book} />
        {percent > 0 && <span className="ribbon">{percent}%</span>}
      </button>
      <div className="plank" aria-hidden="true" />
      <h3>{book.title}</h3>
      <p>{book.description}</p>
      <p className="ne" lang="ne">{book.descriptionNe}</p>
      <div className="book-meta">
        <span>{book.lessons.length} chapters</span>
        <span>{book.level}</span>
      </div>
      <ProgressTracker percent={percent} label={`${done} of ${book.lessons.length} completed`} />
      <button className="btn btn-primary" onClick={open}>{done || last[book.id] ? 'Continue reading' : 'Start reading'}</button>
    </article>
  );
}
