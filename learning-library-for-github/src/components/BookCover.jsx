import Picture from './Picture.jsx';

export default function BookCover({ book, planned }) {
  return (
    <div className={`cover${planned ? ' cover-planned' : ''}`} style={{ '--book': book.color }}>
      <div className="cover-dhaka" aria-hidden="true" />
      <span className="cover-title">{book.title}</span>
      {book.titleNe && <span className="cover-title-ne ne">{book.titleNe}</span>}
      <Picture icon={book.emblem} className="cover-emblem" size={96} />
    </div>
  );
}
