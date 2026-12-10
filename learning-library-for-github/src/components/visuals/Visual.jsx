import { Fragment } from 'react';
import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/useStore.jsx';
import { pick } from '../Bi.jsx';

const appear = (i) => ({
  initial: { opacity: 0, y: 8 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { delay: i * 0.08, duration: 0.3 },
});

function Label({ item }) {
  const { lang } = useStore();
  return (
    <>
      <strong className={lang === 'ne' && item.ne ? 'ne' : ''}>{pick(lang, item.en, item.ne)}</strong>
      {lang === 'both' && item.ne && <span className="ne" lang="ne">{item.ne}</span>}
      {item.detail && <code>{item.detail}</code>}
    </>
  );
}

// Steps joined by arrows. "loop" adds the way back to the start.
function Flow({ items, loop }) {
  return (
    <div className="flow">
      {items.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && <ArrowDown className="arrow" size={20} aria-hidden="true" />}
          <motion.div className="node" {...appear(i)}><Label item={item} /></motion.div>
        </Fragment>
      ))}
      {loop && <p className="loop-back"><RotateCcw size={18} aria-hidden="true" /> repeats from the top</p>}
    </div>
  );
}

// Outer box first; each next item sits inside the one before.
function Layers({ items }) {
  const [first, ...rest] = items;
  if (!first) return null;
  return (
    <div className="layer">
      <Label item={first} />
      <Layers items={rest} />
    </div>
  );
}

// Named boxes holding values, like variables in memory.
function Boxes({ items }) {
  return (
    <div className="boxes">
      {items.map((item, i) => (
        <motion.div className="box" key={i} {...appear(i)}>
          <span className="box-value">{item.detail}</span>
          <Label item={{ ...item, detail: '' }} />
        </motion.div>
      ))}
    </div>
  );
}

function Tree({ items }) {
  return (
    <ul className="tree">
      {items.map((item, i) => (
        <li key={i} style={{ marginLeft: `${item.depth * 1.4}rem` }} data-depth={item.depth}>
          <div className="node"><Label item={item} /></div>
        </li>
      ))}
    </ul>
  );
}

function Tables({ tables }) {
  const { lang } = useStore();
  return (
    <div className="tables">
      {tables.map((t, i) => (
        <div className="scroll-x" key={i}>
          <table>
            {t.title && <caption>{pick(lang, t.title.en, t.title.ne)}</caption>}
            <thead><tr>{t.rows[0]?.map((c, n) => <th key={n}>{c}</th>)}</tr></thead>
            <tbody>{t.rows.slice(1).map((r, n) => <tr key={n}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

// Side by side steps, for "A talks to B" pictures.
function Chain({ items }) {
  return (
    <div className="chain">
      {items.map((item, i) => (
        <Fragment key={i}>
          {i > 0 && <ArrowRight className="arrow" size={20} aria-hidden="true" />}
          <motion.div className="node" {...appear(i)}><Label item={item} /></motion.div>
        </Fragment>
      ))}
    </div>
  );
}

export default function Visual({ visual }) {
  const { lang } = useStore();
  const { type, title, items, tables } = visual;
  return (
    <figure className={`visual visual-${type}`}>
      {title && <figcaption>{pick(lang, title.en, title.ne)}</figcaption>}
      {type === 'flow' && <Flow items={items} />}
      {type === 'loop' && <Flow items={items} loop />}
      {type === 'chain' && <Chain items={items} />}
      {type === 'layers' && <Layers items={items} />}
      {type === 'boxes' && <Boxes items={items} />}
      {type === 'tree' && <Tree items={items} />}
      {type === 'table' && <Tables tables={tables} />}
    </figure>
  );
}
