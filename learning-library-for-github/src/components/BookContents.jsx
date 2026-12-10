import { Check } from 'lucide-react';
import Bi from './Bi.jsx';
import { partsOf } from '../content/index.js';
import { useStore } from '../store/useStore.jsx';

const COLUMNS = [['learn', 'Learn'], ['code', 'Code'], ['practice', 'Practise']];

// The contents list on a book's front page: which topic is on which page.
export default function BookContents({ book, goPage }) {
  const { lang, completed } = useStore();
  const english = lang !== 'ne';
  const nepali = lang !== 'en';

  const pageLink = (index, name) => (
    <button className="page-link" onClick={() => goPage(index)} aria-label={`${name}, page ${index + 1}`}>{index + 1}</button>
  );

  return (
    <section className="contents" id="contents" aria-labelledby="contents-heading">
      <h2 id="contents-heading">
        {english && <span>Contents</span>}
        {nepali && <span className="ne" lang="ne">विषयसूची</span>}
      </h2>
      <Bi en="The numbers are page numbers. Select one to open that page." ne="अङ्कहरू पेज नम्बर हुन्। पेज खोल्न अङ्क थिच्नुहोस्।" />
      <Bi en="Learn: the explanation. Code: the example. Practise: questions and summary." ne="Learn: व्याख्या। Code: उदाहरण। Practise: प्रश्न र सारांश।" />
      <table>
        <colgroup><col />{COLUMNS.map(([id]) => <col key={id} className="num" />)}</colgroup>
        <thead>
          <tr>
            <th scope="col">Chapter</th>
            {COLUMNS.map(([id, name]) => <th key={id} scope="col">{name}</th>)}
          </tr>
        </thead>
        {partsOf(book.lessons).map((part) => (
          <tbody key={part.name}>
            <tr className="contents-part">
              <th colSpan={4} scope="colgroup">
                {english && <span>{part.name}</span>}
                {nepali && part.ne && <span className="ne" lang="ne">{part.ne}</span>}
              </th>
            </tr>
            {part.lessons.map((lesson) => {
              const { parts } = book.pages[lesson.firstPage];
              return (
                <tr key={lesson.key}>
                  <th scope="row">
                    <button className="contents-title" onClick={() => goPage(lesson.firstPage)}>
                      <span className="toc-num">{completed[lesson.key] ? <Check size={15} aria-label="completed" /> : lesson.number}</span>
                      <span>
                        {english && <span>{lesson.title.en}</span>}
                        {nepali && <span className="ne" lang="ne">{lesson.title.ne}</span>}
                      </span>
                    </button>
                  </th>
                  {COLUMNS.map(([id, name]) => {
                    const offset = parts.indexOf(id);
                    return <td key={id}>{offset < 0 ? '–' : pageLink(lesson.firstPage + offset, `${lesson.title.en}, ${name}`)}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        ))}
        <tfoot>
          <tr>
            <th scope="row" colSpan={3}>Book quiz</th>
            <td>{pageLink(book.pages.length - 1, 'Book quiz')}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
