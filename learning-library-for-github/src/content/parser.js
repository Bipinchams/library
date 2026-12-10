// Turns the plain-text lesson format into objects. No dependencies, so Node scripts can use it too.
const SECTIONS = 'intro|why|life|pics|visual|points|code|lines|output|run|use|mcq|qa|task|summary';
const HEADER = new RegExp(`^@(${SECTIONS})(?:\\s+(.+))?\\s*$`);

// Picture file name for an emoji, e.g. 📦 -> "1f4e6".
export const codeOf = (emoji, stripVariant = false) =>
  [...emoji].map((c) => c.codePointAt(0)).filter((n) => !(stripVariant && n === 0xfe0f))
    .map((n) => n.toString(16).padStart(4, '0')).join('-');

// "English ~ नेपाली"
export const bi = (s = '') => {
  const i = s.indexOf(' ~ ');
  return i < 0 ? { en: s.trim(), ne: '' } : { en: s.slice(0, i).trim(), ne: s.slice(i + 3).trim() };
};
// "key :: value"
const kv = (s) => {
  const i = s.indexOf(' :: ');
  return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 4).trim()];
};
const filled = (lines) => lines.map((l) => l.trim()).filter(Boolean);
// Prose: English line, then Nepali line.
const prose = (lines) => {
  const l = filled(lines);
  const out = [];
  for (let i = 0; i < l.length; i += 2) out.push({ en: l[i], ne: l[i + 1] || '' });
  return out;
};
const block = (lines) => lines.join('\n').replace(/^\s*\n/, '').replace(/\s+$/, '');

const questions = (lines) => {
  const out = [];
  let q = null;
  for (const raw of lines) {
    const mark = raw.slice(0, 2);
    const rest = raw.slice(2);
    if (mark === '? ') out.push((q = { q: bi(rest), options: [], answer: null, why: null, code: [] }));
    else if (!q) continue;
    else if (mark === '+ ' || mark === '- ') q.options.push({ ...bi(rest), correct: mark === '+ ' });
    else if (mark === '! ') { q.answer = bi(rest); q.why = q.answer; }
    else q.code.push(raw);
  }
  return out.map((x) => ({ ...x, code: block(x.code) }));
};

const visual = (type, lines) => {
  const v = { type, title: null, items: [], tables: [] };
  let table = null;
  for (const raw of lines) {
    if (!raw.trim()) { table = null; continue; }
    if (raw.startsWith('> ')) {
      if (type === 'table') v.tables.push((table = { title: bi(raw.slice(2)), rows: [] }));
      else v.title = bi(raw.slice(2));
    } else if (type === 'table') {
      if (!table) v.tables.push((table = { title: null, rows: [] }));
      table.rows.push(raw.split('|').map((c) => c.trim()));
    } else {
      const [label, detail] = kv(raw.trim());
      v.items.push({ ...bi(label), detail, depth: Math.floor((raw.length - raw.trimStart().length) / 2) });
    }
  }
  return v;
};

function parseOne(id, body) {
  const lesson = {
    id, title: { en: id, ne: '' }, intro: [], why: [], life: [], pics: [], visuals: [], points: [],
    code: '', lang: '', lines: [], output: '', run: [], use: [], mcq: [], qa: [], task: [], summary: [],
  };
  const chunks = [];
  let current = null;
  for (const line of body.split('\n')) {
    const m = line.match(HEADER);
    if (m) chunks.push((current = { name: m[1], arg: (m[2] || '').trim(), lines: [] }));
    else if (current) current.lines.push(line);
    else if (line.startsWith('# ')) lesson.title = bi(line.slice(2));
  }
  for (const { name, arg, lines } of chunks) {
    if (['intro', 'why', 'life', 'run', 'use', 'summary'].includes(name)) lesson[name] = prose(lines);
    else if (name === 'pics') lesson.pics = filled(lines).map((l) => { const [icon, cap] = kv(l); return { icon, ...bi(cap) }; });
    else if (name === 'visual') lesson.visuals.push(visual(arg || 'flow', lines));
    else if (name === 'points') lesson.points = filled(lines).map((l) => { const [term, text] = kv(l); return { term, ...bi(text) }; });
    else if (name === 'lines') lesson.lines = filled(lines).map((l) => { const [ref, text] = kv(l); return { ref, ...bi(text) }; });
    else if (name === 'code') { lesson.code = block(lines); lesson.lang = arg; }
    else if (name === 'output') lesson.output = block(lines);
    else lesson[name] = questions(lines);
  }
  return lesson;
}

export function parseLessons(text) {
  const src = text.replace(/\r\n/g, '\n');
  const part = src.match(/^%part (.+)$/m);
  const pieces = src.split(/^=== ([a-z0-9-]+)[ \t]*$/m);
  const out = [];
  for (let i = 1; i < pieces.length; i += 2) {
    out.push({ ...parseOne(pieces[i], pieces[i + 1]), part: part ? bi(part[1]) : null });
  }
  return out;
}
