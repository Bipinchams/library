import { createRoot } from 'react-dom/client';
import '@fontsource-variable/literata';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-600.css';
import './styles/base.css';
import './styles/library.css';
import './styles/reader.css';
import './styles/lesson.css';
import App from './App.jsx';
import { StoreProvider } from './store/useStore.jsx';

createRoot(document.getElementById('root')).render(<StoreProvider><App /></StoreProvider>);
