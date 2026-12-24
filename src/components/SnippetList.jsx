import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { LANGUAGE_LABELS, snippetTitle } from '../lib/text.js';

const STATUS_LABELS = {
  idle: 'Not explained',
  loading: 'Explaining…',
  done: 'Explained',
  error: 'Needs attention',
};

export function SnippetList({ store }) {
  const { snippets, active, canSave, add, select, remove } = store;
  const [examples, setExamples] = useState([]);

  useEffect(() => {
    // Examples are optional, so the page works without them.
    api.getExamples().then(setExamples, () => {});
  }, []);

  return (
    <nav className="sidebar" aria-label="Snippets">
      <button className="button primary" onClick={() => add({ language: active.language })}>
        New snippet
      </button>
      <section>
        <h2>Your snippets</h2>
        <ul className="snippet-list">
          {snippets.map((item) => {
            const title = snippetTitle(item.code);
            return (
              <li key={item.id} className={item.id === active.id ? 'active' : ''}>
                <button
                  className="snippet"
                  aria-current={item.id === active.id}
                  onClick={() => select(item.id)}
                >
                  <span className="snippet-title">{title}</span>
                  <span className={`muted status status-${item.explain.status}`}>
                    {LANGUAGE_LABELS[item.language]} · {STATUS_LABELS[item.explain.status]}
                  </span>
                </button>
                <button
                  className="remove"
                  aria-label={`Delete ${title}`}
                  onClick={() => remove(item.id)}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {!canSave && (
        <p className="notice">
          This browser can&apos;t save your history. It will be lost when you close the page.
        </p>
      )}
      {examples.length > 0 && (
        <section>
          <h2>Try an example</h2>
          <ul className="example-list">
            {examples.map(({ title, language, code }) => (
              <li key={title}>
                <button className="example" onClick={() => add({ language, code })}>
                  {title} <span className="muted">{LANGUAGE_LABELS[language]}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </nav>
  );
}
