import { lazy, Suspense } from 'react';
import { LANGUAGE_LABELS } from '../lib/text.js';

const CodeEditor = lazy(() => import('#code-editor'));

const LEGEND = { function: 'Function', loop: 'Loop', branch: 'Branch' };

export function CodePanel({ snippet, onEdit, onExplain, highlights, activeLines }) {
  const isLoading = snippet.explain.status === 'loading';
  return (
    <section className="panel code-panel" aria-label="Code">
      <div className="panel-bar">
        <label className="inline-label">
          Language
          <select
            value={snippet.language}
            onChange={(event) => onEdit({ language: event.target.value })}
          >
            {Object.entries(LANGUAGE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button primary"
          onClick={onExplain}
          disabled={isLoading || snippet.code.trim() === ''}
        >
          {isLoading ? 'Explaining…' : 'Explain'}
        </button>
      </div>
      <div className="editor">
        <Suspense fallback={<p className="muted">Loading the editor…</p>}>
          <CodeEditor
            key={snippet.id}
            code={snippet.code}
            language={snippet.language}
            onChange={(code) => onEdit({ code })}
            highlights={highlights}
            activeLines={activeLines}
          />
        </Suspense>
      </div>
      <p className="legend">
        {highlights ? (
          Object.entries(LEGEND).map(([kind, label]) => (
            <span key={kind} className={`key key-${kind}`}>
              {label}
            </span>
          ))
        ) : (
          <span className="muted">
            Up to 500 lines or 20,000 characters. Don&apos;t paste passwords or private keys.
          </span>
        )}
      </p>
    </section>
  );
}
