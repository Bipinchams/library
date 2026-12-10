import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { books, findBook } from './content/index.js';
import Library from './components/Library.jsx';
import BookReader from './components/BookReader.jsx';
import Dashboard from './components/Dashboard.jsx';
import BookCover from './components/BookCover.jsx';
import { useStore } from './store/useStore.jsx';

// Routes live in the URL hash: #/  #/progress  #/book/java/12
const parse = () => {
  const [, name, id, page] = window.location.hash.split('/');
  if (name === 'book' && findBook(id)) return { name, id, page: Number(page) || 0 };
  if (name === 'progress') return { name };
  return { name: 'home' };
};

export default function App() {
  const [route, setRoute] = useState(parse);
  const [opening, setOpening] = useState(null);
  const reduced = useReducedMotion();
  const { last } = useStore();
  const timer = useRef();

  useEffect(() => {
    const onHash = () => setRoute(parse());
    window.addEventListener('hashchange', onHash);
    return () => { window.removeEventListener('hashchange', onHash); clearTimeout(timer.current); };
  }, []);

  const go = useCallback((next) => {
    setRoute(next);
    const hash = next.name === 'book' ? `#/book/${next.id}/${next.page}` : next.name === 'progress' ? '#/progress' : '#/';
    try { window.history[next.replace ? 'replaceState' : 'pushState'](null, '', hash); } catch { /* sandboxed */ }
  }, []);

  // Without a page number the book opens where you left off.
  const openBook = useCallback((id, page, from) => {
    const target = { name: 'book', id, page: page ?? last[id] ?? 0 };
    if (!from || reduced) { go(target); window.scrollTo(0, 0); return; }
    setOpening({ book: findBook(id), from });
    timer.current = setTimeout(() => {
      go(target);
      window.scrollTo(0, 0);
      timer.current = setTimeout(() => setOpening(null), 150);
    }, 750);
  }, [go, last, reduced]);

  const home = () => { go({ name: 'home' }); window.scrollTo(0, 0); };

  return (
    <MotionConfig reducedMotion="user">
      {route.name === 'home' && <Library books={books} openBook={openBook} openProgress={() => go({ name: 'progress' })} />}
      {route.name === 'progress' && <Dashboard books={books} openBook={openBook} home={home} />}
      {route.name === 'book' && (
        <BookReader
          key={route.id}
          book={findBook(route.id)}
          page={Math.min(route.page, findBook(route.id).pages.length - 1)}
          goPage={(page) => go({ name: 'book', id: route.id, page, replace: true })}
          home={home}
        />
      )}
      <AnimatePresence>
        {opening && <Opening {...opening} />}
      </AnimatePresence>
    </MotionConfig>
  );
}

// The chosen book moves to the middle of the screen and its cover swings open.
function Opening({ book, from }) {
  const width = Math.min(280, window.innerWidth * 0.55);
  const height = width * 1.38;
  return (
    <motion.div className="opening" exit={{ opacity: 0 }} initial={{ backgroundColor: 'rgba(10,20,26,0)' }} animate={{ backgroundColor: 'rgba(10,20,26,.72)' }}>
      <motion.div
        className="opening-book"
        initial={{ left: from.left, top: from.top, width: from.width, height: from.height }}
        animate={{ left: (window.innerWidth - width) / 2, top: (window.innerHeight - height) / 2, width, height }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
      >
        <div className="opening-page" />
        <motion.div className="opening-cover" initial={{ rotateY: 0 }} animate={{ rotateY: -150 }} transition={{ delay: 0.35, duration: 0.45, ease: 'easeIn' }}>
          <BookCover book={book} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
