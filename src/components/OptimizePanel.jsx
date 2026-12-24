import { lazy, Suspense } from 'react';
import { isStale } from '../state/snippets.js';
import { RichText } from './RichText.jsx';

const CodeDiff = lazy(() => import('#code-diff'));

export default function OptimizePanel({ snippet, onUse }) {
  const { status, data, error, code: originalCode } = snippet.optimize;
  if (status === 'loading') {
    return <p className="panel wide working">Looking for a better version…</p>;
  }
  if (status === 'error') {
    return (
      <p className="panel wide error-text" role="alert">
        {error.message}
      </p>
    );
  }
  return (
    <section className="panel wide" aria-label="Optimized version">
      <div className="panel-bar">
        <h2>{data.changed ? 'Suggested version' : 'No change suggested'}</h2>
        {data.changed && <span className="badge warn">Not executed or tested</span>}
      </div>
      <p>
        <RichText text={data.summary} />
      </p>
      {/* Results saved in the browser before notices existed don't have any. */}
      {data.notices?.map(({ kind, message }) => (
        <p key={kind} className="notice">
          {message}
        </p>
      ))}
      {data.changed && (
        <>
          {data.risks && (
            <p className="notice">
              <strong>Check before using:</strong> <RichText text={data.risks} />
            </p>
          )}
          {data.problems.map((problem) => (
            <p key={problem} className="warn-text">
              {problem}
            </p>
          ))}
          <div className="diff">
            <Suspense fallback={<p className="muted">Loading the comparison…</p>}>
              <CodeDiff
                original={originalCode}
                modified={data.code}
                language={snippet.optimize.language}
              />
            </Suspense>
          </div>
          <button
            className="button"
            onClick={() => onUse(data.code)}
            disabled={isStale(snippet, 'optimize')}
          >
            Replace my code with this version
          </button>
        </>
      )}
    </section>
  );
}
