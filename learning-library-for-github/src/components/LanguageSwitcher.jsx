import { useStore } from '../store/useStore.jsx';

const OPTIONS = [['en', 'English'], ['ne', 'नेपाली'], ['both', 'Both']];

export default function LanguageSwitcher() {
  const { lang, set } = useStore();
  return (
    <div className="segmented" role="group" aria-label="Reading language">
      {OPTIONS.map(([id, label]) => (
        <button key={id} className={lang === id ? 'on' : ''} aria-pressed={lang === id} onClick={() => set({ lang: id })}>{label}</button>
      ))}
    </div>
  );
}
