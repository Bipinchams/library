import { useState } from 'react';
import { Check, CheckCircle2, ChevronRight } from 'lucide-react';
import Bi from './Bi.jsx';
import Picture from './Picture.jsx';
import Code, { Snippet, lineLanguages } from './Code.jsx';
import Quiz from './Quiz.jsx';
import Notes from './Notes.jsx';
import Visual from './visuals/Visual.jsx';
import { useStore } from '../store/useStore.jsx';

const PART_NAMES = { learn: 'Understand', code: 'Try the code', practice: 'Practise' };

const Heading = ({ en, ne }) => {
  const { lang } = useStore();
  return (
    <h2>
      {lang !== 'ne' && <span>{en}</span>}
      {lang !== 'en' && <span className="ne" lang="ne">{ne}</span>}
    </h2>
  );
};

const Prose = ({ items }) => items.map((p, i) => <Bi key={i} en={p.en} ne={p.ne} />);

function Reveal({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="reveal">
      <button className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide answer' : label}</button>
      {open && <div className="reveal-body">{children}</div>}
    </div>
  );
}

function Output({ lesson }) {
  const { lang: language } = useStore();
  if (!lesson.output) return null;
  const rows = lesson.output.split('\n');
  const isTable = lesson.lang === 'sql' && rows[0].includes('|');
  return (
    <>
      <Heading en="Output" ne="नतिजा" />
      {isTable ? (
        <div className="scroll-x" key={language}>
          <table>
            <thead><tr>{rows[0].split('|').map((c, i) => <th key={i}>{c.trim()}</th>)}</tr></thead>
            <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.split('|').map((c, k) => <td key={k}>{c.trim()}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : <pre className="output" tabIndex="0">{lesson.output}</pre>}
    </>
  );
}

// HTML and page-script lessons also show what the browser draws.
function BrowserPreview({ lesson }) {
  const isPage = lesson.lang === 'html' || /<!-- page -->/.test(lesson.code);
  if (!isPage) return null;
  return (
    <>
      <Heading en="What the browser shows" ne="Browser मा देखिने कुरा" />
      <div className="browser">
        <div className="browser-bar" aria-hidden="true"><i /><i /><i /></div>
        <iframe title={`Result of the ${lesson.title.en} example`} sandbox="allow-scripts allow-forms allow-modals" srcDoc={`<style>body{font:15px system-ui,sans-serif;margin:14px;color:#1c2730;background:#fff}</style>${lesson.code}`} />
      </div>
    </>
  );
}

function Learn({ lesson }) {
  const { lang } = useStore();
  return (
    <>
      <Heading en="What is it?" ne="यो के हो?" />
      <Prose items={lesson.intro} />

      {lesson.why.length > 0 && <><Heading en="Why do we need it?" ne="यो किन चाहिन्छ?" /><Prose items={lesson.why} /></>}

      {lesson.life.length > 0 && (
        <section className="life">
          <Heading en="Real-life example" ne="दैनिक जीवनको उदाहरण" />
          {lesson.pics.length > 0 && (
            <ul className="pictures">
              {lesson.pics.map((p, i) => (
                <li key={i}>
                  <Picture icon={p.icon} size={76} />
                  {lang !== 'ne' && <span>{p.en}</span>}
                  {lang !== 'en' && p.ne && <span className="ne" lang="ne">{p.ne}</span>}
                </li>
              ))}
            </ul>
          )}
          <Prose items={lesson.life} />
        </section>
      )}

      {lesson.visuals.length > 0 && <><Heading en="See how it works" ne="चित्रमा बुझ्नुहोस्" />{lesson.visuals.map((v, i) => <Visual key={i} visual={v} />)}</>}

      {lesson.points.length > 0 && (
        <>
          <Heading en="Key ideas" ne="मुख्य कुराहरू" />
          <dl className="points">
            {lesson.points.map((p) => (
              <div key={p.term}>
                <dt>{p.term}</dt>
                <dd><Bi en={p.en} ne={p.ne} /></dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </>
  );
}

function CodePage({ lesson }) {
  const codeLines = lesson.code.split('\n');
  const languages = lineLanguages(codeLines, lesson.lang);
  const lineText = (ref) => {
    const [a, b = a] = ref.split('-').map(Number);
    return codeLines.slice(a - 1, b).map((l) => l.trim()).join(' ');
  };
  return (
    <>
      <Heading en="Example" ne="उदाहरण" />
      <Code code={lesson.code} lang={lesson.lang} />
      {lesson.lines.length > 0 && (
        <>
          <Heading en="Line by line" ne="हरेक लाइनको अर्थ" />
          <ol className="line-notes">
            {lesson.lines.map((l) => (
              <li key={l.ref}>
                <div className="line-ref"><span>{l.ref.includes('-') ? 'Lines' : 'Line'} {l.ref}</span><Snippet code={lineText(l.ref)} lang={languages[parseInt(l.ref, 10) - 1]} /></div>
                <Bi en={l.en} ne={l.ne} />
              </li>
            ))}
          </ol>
        </>
      )}
      <Output lesson={lesson} />
      <BrowserPreview lesson={lesson} />
      {lesson.run.length > 0 && <><Heading en="What happens when it runs" ne="चलाउँदा के हुन्छ?" /><Prose items={lesson.run} /></>}
      {lesson.use.length > 0 && <><Heading en="Used in the real world" ne="वास्तविक काममा प्रयोग" /><Prose items={lesson.use} /></>}
    </>
  );
}

function Practice({ lesson }) {
  return (
    <>
      <Heading en="Multiple-choice questions" ne="बहुविकल्पीय प्रश्न" />
      <Quiz key={lesson.key} quizKey={lesson.key} questions={lesson.mcq} />

      {lesson.qa.length > 0 && <Heading en="Short answer" ne="छोटो उत्तर" />}
      {lesson.qa.map((x, i) => (
        <div className="exercise" key={`${lesson.key}-qa-${i}`}>
          <Bi en={x.q.en} ne={x.q.ne} className="q-text" />
          <Reveal label="Show answer"><Bi en={x.answer?.en} ne={x.answer?.ne} /></Reveal>
        </div>
      ))}

      {lesson.task.length > 0 && <Heading en="Practical exercise" ne="आफैँ गरेर हेर्नुहोस्" />}
      {lesson.task.map((x, i) => (
        <div className="exercise" key={`${lesson.key}-task-${i}`}>
          <Bi en={x.q.en} ne={x.q.ne} className="q-text" />
          <Reveal label="Show a solution">
            {x.code && <Code code={x.code} lang={lesson.lang} />}
            {x.answer && <Bi en={x.answer.en} ne={x.answer.ne} />}
          </Reveal>
        </div>
      ))}

      <section className="summary">
        <Heading en="Summary" ne="सारांश" />
        <Prose items={lesson.summary} />
      </section>
    </>
  );
}

export default function LessonContent({ book, current, page, goPage }) {
  const { lesson, part, parts } = current;
  const { completed, toggleDone, lang } = useStore();
  const done = !!completed[lesson.key];
  const next = book.lessons[lesson.number];

  return (
    <>
      {lang !== 'ne' && <h1>{lesson.title.en}</h1>}
      {lang !== 'en' && <p className={`title-ne ne${lang === 'ne' ? ' solo' : ''}`} lang="ne">{lesson.title.ne}</p>}

      <div className="part-tabs" role="tablist" aria-label="Lesson pages">
        {parts.map((p) => (
          <button key={p} role="tab" aria-selected={p === part} onClick={() => goPage(lesson.firstPage + parts.indexOf(p))}>
            {PART_NAMES[p]}
          </button>
        ))}
      </div>

      {part === 'learn' && <Learn lesson={lesson} />}
      {part === 'code' && <CodePage lesson={lesson} />}
      {part === 'practice' && <Practice lesson={lesson} />}

      {part !== 'practice' && (
        <button className="btn btn-turn" onClick={() => goPage(page + 1)}>
          {PART_NAMES[parts[parts.indexOf(part) + 1]]} <ChevronRight size={18} />
        </button>
      )}

      {part === 'practice' && (
        <div className="finish">
          <button className={`btn ${done ? 'btn-done' : 'btn-primary'}`} onClick={() => toggleDone(lesson.key)} aria-pressed={done}>
            {done ? <CheckCircle2 size={18} /> : <Check size={18} />} {done ? 'Completed' : 'Mark lesson as completed'}
          </button>
          {next && <button className="btn" onClick={() => goPage(next.firstPage)}>Next chapter: {next.title.en} <ChevronRight size={18} /></button>}
        </div>
      )}

      <Notes noteKey={lesson.key} />
    </>
  );
}
