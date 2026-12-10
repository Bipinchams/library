import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProgressTracker from './ProgressTracker.jsx';

// Nepali (०-९) and full-width (０-９) digits work as well as 0-9.
const toNumber = (text) => {
  const digits = text.trim().normalize('NFKC').replace(/[०-९]/g, (d) => d.charCodeAt(0) - 0x0966);
  return /^\d+$/.test(digits) ? Number(digits) : NaN;
};

// Type a page number and press Enter (or Go) to jump there.
function GoToPage({ page, total, goPage }) {
  const [text, setText] = useState(String(page + 1));
  const [wrong, setWrong] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    const number = toNumber(text);
    if (!(number >= 1 && number <= total)) return setWrong(true);
    setWrong(false);
    setText(String(number));
    document.activeElement?.blur(); // closes the phone keyboard; arrow keys turn pages again
    goPage(number - 1);
  };

  return (
    <form className="goto" onSubmit={submit} noValidate>
      <label htmlFor="goto-page">Page</label>
      <input
        id="goto-page" inputMode="numeric" enterKeyHint="go" autoComplete="off"
        value={text} aria-invalid={wrong}
        onChange={(e) => { setText(e.target.value); setWrong(false); }}
        onFocus={(e) => e.target.select()}
      />
      <span>of {total}</span>
      <button className="btn" type="submit">Go</button>
      {wrong && <p role="alert">Type a number from 1 to {total}</p>}
    </form>
  );
}

export default function ChapterNavigation({ page, total, goPage }) {
  return (
    <nav className="pager" aria-label="Pages">
      <button className="btn" aria-label="Previous page" onClick={() => goPage(page - 1)} disabled={page === 0}><ChevronLeft size={18} /><span className="pager-word">Previous<span className="wide"> page</span></span></button>
      <div className="pager-mid">
        <GoToPage key={page} page={page} total={total} goPage={goPage} />
        <ProgressTracker percent={Math.round(((page + 1) / total) * 100)} />
      </div>
      <button className="btn btn-primary" aria-label="Next page" onClick={() => goPage(page + 1)} disabled={page === total - 1}><span className="pager-word">Next<span className="wide"> page</span></span><ChevronRight size={18} /></button>
    </nav>
  );
}
