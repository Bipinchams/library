import { useStore } from '../store/useStore.jsx';

// Shows English, Nepali, or both, following the reader's language choice.
export default function Bi({ en, ne, as: Tag = 'p', className = '' }) {
  const { lang } = useStore();
  const showNe = ne && lang !== 'en';
  const showEn = en && (lang !== 'ne' || !ne);
  return (
    <>
      {showEn && <Tag className={className} lang="en">{en}</Tag>}
      {showNe && <Tag className={`${className} ne`} lang="ne">{ne}</Tag>}
    </>
  );
}

export const pick = (lang, en, ne) => (lang === 'ne' && ne ? ne : en);
