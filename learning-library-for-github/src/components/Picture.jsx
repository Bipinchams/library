import { codeOf } from '../content/parser.js';

const urls = import.meta.glob('../assets/pictures/*.webp', { eager: true, query: '?url', import: 'default' });

// icon is an emoji, or "photo:name.jpg" for your own file in public/images.
export default function Picture({ icon, alt = '', size = 72, className = '' }) {
  const src = icon.startsWith('photo:') ? `images/${icon.slice(6)}` : urls[`../assets/pictures/${codeOf(icon)}.webp`];
  if (!src) return <span className={className} style={{ fontSize: size * 0.8 }} role="img" aria-label={alt}>{icon}</span>;
  return <img className={className} src={src} alt={alt} width={size} height={size} draggable="false" />;
}
