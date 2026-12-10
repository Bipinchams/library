import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AArrowDown, AArrowUp, ArrowLeft, Bookmark, BookmarkCheck, List, Moon, Sun, X } from 'lucide-react';
import TableOfContents from './TableOfContents.jsx';
import ChapterNavigation from './ChapterNavigation.jsx';
import LanguageSwitcher from './LanguageSwitcher.jsx';
import LessonContent from './LessonContent.jsx';
import BookCover from './BookCover.jsx';
import BookContents from './BookContents.jsx';
import Quiz from './Quiz.jsx';
import Bi from './Bi.jsx';
import { bookProgress, useStore } from '../store/useStore.jsx';

const SIZES = [0.9, 1, 1.12, 1.25, 1.4];

export default function BookReader({ book, page, goPage, home }) {
  const { theme, size, set, visit, bookmarks, toggleBookmark, completed } = useStore();
  const [drawer, setDrawer] = useState(false);
  const direction = useRef(1);
  const previous = useRef(page);
  if (previous.current !== page) {
    direction.current = page > previous.current ? 1 : -1;
    previous.current = page;
  }

  const current = book.pages[page];
  const lesson = current.lesson;
  const marked = bookmarks.some((b) => b.bookId === book.id && b.page === page);
  const label = lesson ? `${lesson.title.en} (${current.part})` : current.type === 'exam' ? 'Book quiz' : 'Front page';

  const turn = (next) => {
    if (next < 0 || next >= book.pages.length || next === page) return;
    goPage(next);
    setDrawer(false);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => { visit(book.id, page); }, [book.id, page, visit]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, pre, .scroll-x') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') turn(page + 1);
      if (e.key === 'ArrowLeft') turn(page - 1);
      if (e.key === 'Escape') setDrawer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const step = (d) => set({ size: SIZES[Math.min(SIZES.length - 1, Math.max(0, SIZES.indexOf(size) + d))] });

  return (
    <div className="reader" style={{ '--book': book.color }}>
      <header className="reader-bar">
        <button className="btn" onClick={home}><ArrowLeft size={18} /> <span className="wide">Library</span></button>
        <button className="icon-btn toc-toggle" onClick={() => setDrawer(true)} aria-label="Open table of contents"><List size={20} /></button>
        <strong className="reader-title">{book.title}</strong>
        <LanguageSwitcher />
        <div className="tools">
          <button className="icon-btn" onClick={() => step(-1)} disabled={size === SIZES[0]} aria-label="Smaller text"><AArrowDown size={18} /></button>
          <button className="icon-btn" onClick={() => step(1)} disabled={size === SIZES.at(-1)} aria-label="Larger text"><AArrowUp size={18} /></button>
          <button className={`icon-btn${marked ? ' on' : ''}`} onClick={() => toggleBookmark({ bookId: book.id, page, label })} aria-pressed={marked} aria-label={marked ? 'Remove bookmark' : 'Bookmark this page'}>
            {marked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
          <button className="icon-btn" onClick={() => set({ theme: theme === 'dark' ? 'light' : 'dark' })} aria-label="Switch light or dark mode">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="reader-body">
        {drawer && <div className="scrim" onClick={() => setDrawer(false)} />}
        <aside className={`sidebar${drawer ? ' open' : ''}`}>
          <button className="icon-btn sidebar-close" onClick={() => setDrawer(false)} aria-label="Close table of contents"><X size={18} /></button>
          <TableOfContents book={book} current={lesson?.id} page={page} goPage={turn} />
        </aside>

        <main className="desk">
          <div className="paper-wrap">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={page}
                className="paper"
                initial={{ opacity: 0, rotateY: direction.current * 22 }}
                animate={{ opacity: 1, rotateY: 0, transitionEnd: { transform: 'none' } }}
                exit={{ opacity: 0, rotateY: direction.current * -14 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <div className="running-head">
                  <span>{lesson ? `Chapter ${lesson.number}` : book.title}</span>
                  <span>{lesson?.part?.en || (current.type === 'exam' ? 'Book quiz' : '')}</span>
                </div>

                {current.type === 'title' && (
                  <>
                  <div className="title-page">
                    <div className="title-cover"><BookCover book={book} /></div>
                    <h1>{book.title}</h1>
                    <Bi en={book.description} ne={book.descriptionNe} />
                    <p>{book.lessons.length} chapters, {book.pages.length} pages. You have completed {bookProgress(book, completed).done}.</p>
                    <div className="title-actions">
                      <button className="btn btn-primary" onClick={() => turn(book.lessons[0].firstPage)}>Open chapter 1</button>
                      <button className="btn" onClick={() => document.getElementById('contents')?.scrollIntoView({ behavior: 'smooth' })}>See contents</button>
                    </div>
                  </div>
                  <BookContents book={book} goPage={turn} />
                  </>
                )}

                {current.type === 'lesson' && <LessonContent book={book} current={current} page={page} goPage={turn} />}

                {current.type === 'exam' && (
                  <>
                    <h1>Book quiz</h1>
                    <Bi en="Ten questions picked from the whole book. Try again for a new set." ne="पूरा किताबबाट छानिएका दश प्रश्न। नयाँ प्रश्नका लागि फेरि प्रयास गर्नुहोस्।" />
                    <Quiz quizKey={`${book.id}/exam`} questions={book.lessons.flatMap((l) => l.mcq)} sample={10} />
                  </>
                )}

                <div className="folio">{page + 1}</div>
              </motion.article>
            </AnimatePresence>
          </div>
          <ChapterNavigation page={page} total={book.pages.length} goPage={turn} />
        </main>
      </div>
    </div>
  );
}
