import { useStore } from '../store/useStore.jsx';

export default function Notes({ noteKey }) {
  const { notes, setNote } = useStore();
  return (
    <label className="notes">
      <span>My notes for this chapter</span>
      <textarea value={notes[noteKey] || ''} onChange={(e) => setNote(noteKey, e.target.value)} rows="4" placeholder="Write it in your own words. It saves as you type." />
    </label>
  );
}
