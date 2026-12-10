import { useMemo, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import Bi from './Bi.jsx';
import { useStore } from '../store/useStore.jsx';

// Shuffles with a seed, so the order stays put until the reader asks to try again.
const shuffle = (list, seed) => {
  let h = [...seed].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) | 0, 7);
  const next = () => (h = (Math.imul(h ^ (h >>> 15), 2246822519) + 3266489917) | 0) >>> 0;
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = next() % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export default function Quiz({ quizKey, questions, sample }) {
  const { saveQuiz, quiz } = useStore();
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState({});
  const set = useMemo(() => {
    const seed = `${quizKey}:${round}`;
    const chosen = sample ? shuffle(questions, seed).slice(0, sample) : questions;
    return chosen.map((q, i) => ({ ...q, options: shuffle(q.options, `${seed}:${i}`) }));
  }, [quizKey, round, questions, sample]);

  const answered = Object.keys(picked).length;
  const score = set.filter((q, i) => q.options[picked[i]]?.correct).length;

  const choose = (i, o) => {
    const next = { ...picked, [i]: o };
    setPicked(next);
    if (Object.keys(next).length === set.length) saveQuiz(quizKey, set.filter((q, n) => q.options[next[n]]?.correct).length, set.length);
  };

  return (
    <div className="quiz">
      {set.map((question, i) => (
        <fieldset key={`${round}-${i}`}>
          <legend><span className="q-num">{i + 1}</span><span><Bi as="span" en={question.q.en} ne={question.q.ne} className="q-text" /></span></legend>
          {question.options.map((option, o) => {
            const done = picked[i] !== undefined;
            const state = !done ? '' : option.correct ? 'right' : picked[i] === o ? 'wrong' : 'faded';
            return (
              <button key={o} className={`option ${state}`} disabled={done} onClick={() => choose(i, o)}>
                <span><Bi as="span" en={option.en} ne={option.ne} className="q-text" /></span>
                {state === 'right' && <Check size={18} aria-label="correct answer" />}
                {state === 'wrong' && <X size={18} aria-label="your answer, not correct" />}
              </button>
            );
          })}
          {picked[i] !== undefined && question.why && (
            <div className="why" role="status"><Bi en={question.why.en} ne={question.why.ne} /></div>
          )}
        </fieldset>
      ))}
      <div className="quiz-foot">
        {answered === set.length
          ? <strong role="status">Score: {score} of {set.length}</strong>
          : <span>{answered} of {set.length} answered{quiz[quizKey] ? `. Best so far: ${quiz[quizKey].best}` : ''}</span>}
        {answered > 0 && <button className="btn" onClick={() => { setPicked({}); setRound(round + 1); }}><RotateCcw size={16} /> Try again</button>}
      </div>
    </div>
  );
}
