import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const WORDS = {
  java: 'abstract boolean break byte case catch char class continue default do double else enum extends final finally float for if implements import instanceof int interface long new package private protected public record return short static super switch synchronized this throw throws try var void while yield String true false null',
  javascript: 'async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while yield true false null undefined',
  sql: 'add all alter and as asc begin between by case check commit constraint create database default delete desc distinct drop else end except exists foreign from full grant group having in index inner insert intersect into is join key left like limit not null offset on or order outer primary procedure references revoke right rollback savepoint select set table then transaction trigger union unique update user values view when where with',
};
WORDS.js = WORDS.javascript;
WORDS.php = 'abstract array as break case catch class const continue default do echo else elseif endforeach exit extends final finally fn float for foreach function if implements include include_once int interface match namespace new null private protected public readonly require require_once return self static string switch throw trait try use void while true false bool';

function highlight(code, lang) {
  const words = new Set((WORDS[lang] || '').split(' '));
  const block = '\\/\\*[\\s\\S]*?\\*\\/';
  const comment = lang === 'sql' ? '--.*' : lang === 'html' ? '<!--[\\s\\S]*?-->' : lang === 'css' ? block
    : lang === 'php' ? `\\/\\/.*|#.*|${block}` : `\\/\\/.*|${block}`;
  // Group 3 marks the words that give the language its shape: tags, CSS properties, PHP variables.
  const tag = lang === 'html' ? '<\\/?[a-zA-Z][\\w-]*|\\/?>' : lang === 'css' ? '--[\\w-]+|[a-z-]+(?=\\s*:[^{]*(?:;|\\}|$))|@[a-z-]+'
    : lang === 'php' ? '<\\?php|<\\?=|\\?>|\\$\\w+' : '(?!)';
  const re = new RegExp(`(${comment})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(${tag})|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_]\\w*)`, 'g');
  const out = [];
  let last = 0;
  for (const m of code.matchAll(re)) {
    const [text, c, s, t, n, w] = m;
    const type = c ? 'com' : s ? 'str' : t ? 'key' : n ? 'num' : w && words.has(lang === 'sql' ? w.toLowerCase() : w) ? 'key' : null;
    if (!type) continue;
    out.push(code.slice(last, m.index), <span key={m.index} className={`tk-${type}`}>{text}</span>);
    last = m.index + text.length;
  }
  out.push(code.slice(last));
  return out;
}

export function Snippet({ code, lang }) {
  return <code>{highlight(code, lang)}</code>;
}

// Inside <script> or <style> in an HTML page the lines are another language, so colour them that way.
const EMBEDDED = { script: 'javascript', style: 'css' };
export const lineLanguages = (lines, lang) => {
  let inside = null;
  return lines.map((line) => {
    if (lang !== 'html') return lang;
    if (inside && line.includes(`</${inside}>`)) inside = null;
    const own = inside ? EMBEDDED[inside] : 'html';
    const open = line.match(/<(script|style)[^>]*>/)?.[1];
    if (open && !line.includes(`</${open}>`)) inside = open;
    return own;
  });
};

export default function Code({ code, lang }) {
  const lines = code.split('\n');
  const languages = lineLanguages(lines, lang);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard blocked */ }
  };
  return (
    <figure className="code">
      <figcaption>
        <span>{lang === 'html' && code.includes('<style') ? 'HTML + CSS' : { java: 'Java', html: 'HTML', sql: 'SQL', javascript: 'JavaScript', js: 'JavaScript', php: 'PHP', bash: 'Terminal' }[lang] || lang}</span>
        <button onClick={copy} aria-label="Copy code">{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}</button>
      </figcaption>
      <pre tabIndex="0">
        {lines.map((line, i) => (
          <div className="code-line" key={i}><span className="ln">{i + 1}</span><Snippet code={line || ' '} lang={languages[i]} /></div>
        ))}
      </pre>
    </figure>
  );
}
