import { Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore.jsx';

export default function BookmarkManager({ books, bookId, open }) {
  const { bookmarks, toggleBookmark } = useStore();
  const list = bookmarks.filter((b) => !bookId || b.bookId === bookId).sort((a, b) => a.page - b.page);
  if (!list.length) return <p className="empty">No bookmarks yet. Use the bookmark button while reading.</p>;
  return (
    <ul className="bookmarks">
      {list.map((mark) => {
        const book = books.find((b) => b.id === mark.bookId);
        if (!book) return null;
        return (
          <li key={`${mark.bookId}-${mark.page}`}>
            <button onClick={() => open(mark.bookId, mark.page)}>
              <strong>{mark.label}</strong>
              <span>{!bookId && `${book.title}, `}page {mark.page + 1}</span>
            </button>
            <button className="icon-btn" onClick={() => toggleBookmark(mark)} aria-label={`Remove bookmark ${mark.label}`}><Trash2 size={15} /></button>
          </li>
        );
      })}
    </ul>
  );
}
