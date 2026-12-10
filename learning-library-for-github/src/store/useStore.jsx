import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'my-learning-library:v1';
const EMPTY = { completed: {}, bookmarks: [], notes: {}, quiz: {}, last: {}, lastBook: null };
const PREFS = { lang: 'both', theme: 'light', size: 1 };

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};

const Store = createContext(null);
export const useStore = () => useContext(Store);

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return { ...EMPTY, ...PREFS, theme: dark ? 'dark' : 'light', ...read() };
  });

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: keep in memory */ }
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.style.setProperty('--reading-scale', state.size);
  }, [state.theme, state.size]);

  const set = useCallback((change) => setState((s) => ({ ...s, ...(typeof change === 'function' ? change(s) : change) })), []);

  const actions = useMemo(() => ({
    set,
    toggleDone: (key) => set((s) => ({ completed: { ...s.completed, [key]: !s.completed[key] } })),
    toggleBookmark: (mark) => set((s) => {
      const same = (b) => b.bookId === mark.bookId && b.page === mark.page;
      return { bookmarks: s.bookmarks.some(same) ? s.bookmarks.filter((b) => !same(b)) : [...s.bookmarks, mark] };
    }),
    setNote: (key, text) => set((s) => {
      const notes = { ...s.notes, [key]: text };
      if (!text) delete notes[key];
      return { notes };
    }),
    saveQuiz: (key, score, total) => set((s) => ({
      quiz: { ...s.quiz, [key]: { score, total, best: Math.max(score, s.quiz[key]?.best || 0) } },
    })),
    visit: (bookId, page) => set((s) => (s.last[bookId] === page && s.lastBook === bookId ? {} : { last: { ...s.last, [bookId]: page }, lastBook: bookId })),
    reset: () => set(EMPTY),
  }), [set]);

  return <Store.Provider value={{ ...state, ...actions }}>{children}</Store.Provider>;
}

export const bookProgress = (book, completed) => {
  const done = book.lessons.filter((l) => completed[l.key]).length;
  return { done, total: book.lessons.length, percent: book.lessons.length ? Math.round((done / book.lessons.length) * 100) : 0 };
};
