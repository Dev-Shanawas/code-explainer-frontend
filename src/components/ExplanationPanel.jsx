import { lineLabel } from '../lib/text.js';
import { isStale } from '../state/snippets.js';
import { ErrorCard } from './ErrorCard.jsx';
import { RichText } from './RichText.jsx';

export function ExplanationPanel({
  snippet,
  activeSentence,
  onChooseSentence,
  onRetry,
  onOptimize,
}) {
  const { status, data, error } = snippet.explain;
  return (
    <section className="panel explanation" aria-label="Explanation" aria-live="polite">
      {status === 'idle' && (
        <div className="empty">
          <svg viewBox="0 0 120 72" aria-hidden="true">
            <path d="M0 26h120v20H0z" fill="var(--marker)" />
            <path
              d="M10 12h52M10 36h88M10 60h36"
              fill="none"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
          <h2>What does this code do?</h2>
          <p className="muted">
            Paste a snippet and press Explain. Each sentence links to the lines it describes.
          </p>
        </div>
      )}
      {status === 'loading' && <p className="working">Reading the code and checking the answer…</p>}
      {status === 'error' && (
        <ErrorCard
          error={error}
          confirmed={snippet.explain.confirmed}
          language={snippet.language}
          onRetry={onRetry}
        />
      )}
      {status === 'done' && (
        <Explanation
          data={data}
          isOutdated={isStale(snippet, 'explain')}
          isOptimizing={snippet.optimize.status === 'loading'}
          {...{ activeSentence, onChooseSentence, onOptimize }}
        />
      )}
    </section>
  );
}

function Explanation({
  data,
  isOutdated,
  isOptimizing,
  activeSentence,
  onChooseSentence,
  onOptimize,
}) {
  return (
    <>
      <div className="panel-bar">
        <h2>Explanation</h2>
        <CheckStatus status={data.status} />
      </div>
      {isOutdated && (
        <p className="notice">
          The code changed after this explanation. Press Explain to update it.
        </p>
      )}
      {data.notices.map(({ kind, message }) => (
        <p key={kind} className="notice">
          {message}
        </p>
      ))}
      {data.problems.map((problem) => (
        <p key={problem} className="notice">
          {problem}
        </p>
      ))}
      <ol className="sentences">
        {data.sentences.map((sentence, index) => (
          <Sentence
            key={index}
            sentence={sentence}
            isActive={index === activeSentence}
            isDisabled={isOutdated}
            onChoose={() => onChooseSentence(index)}
          />
        ))}
      </ol>
      {data.limitation && (
        <p className="limitation">
          <strong>Can&apos;t tell from this snippet:</strong> <RichText text={data.limitation} />
        </p>
      )}
      <Complexity complexity={data.complexity} />
      <button className="button" onClick={onOptimize} disabled={isOutdated || isOptimizing}>
        {isOptimizing ? 'Looking for improvements…' : 'Suggest an optimized version'}
      </button>
    </>
  );
}

function CheckStatus({ status }) {
  return status === 'checked' ? (
    <span
      className="badge good"
      title="The names and lines it mentions exist in your code. The meaning is not guaranteed."
    >
      Names and lines checked
    </span>
  ) : (
    <span className="badge warn">Some details failed the check</span>
  );
}

function Sentence({ sentence, isActive, isDisabled, onChoose }) {
  return (
    <li className={sentence.problems.length > 0 ? 'has-problem' : ''}>
      <button className="sentence" aria-pressed={isActive} disabled={isDisabled} onClick={onChoose}>
        <span>
          <RichText text={sentence.text} />
        </span>
        <span className="lines">{lineLabel(sentence)}</span>
      </button>
      {sentence.problems.map((problem) => (
        <p key={problem} className="warn-text">
          {problem}
        </p>
      ))}
    </li>
  );
}

function Complexity({ complexity }) {
  const { time, space, reason, maxLoopDepth, recursiveFunctions, mismatch } = complexity;
  return (
    <section className="complexity" aria-label="Complexity">
      <dl>
        <div>
          <dt>Time</dt>
          <dd>{time}</dd>
        </div>
        <div>
          <dt>Extra space</dt>
          <dd>{space}</dd>
        </div>
      </dl>
      <p>
        <RichText text={reason} />
      </p>
      <p className="muted">
        This is an AI estimate. The parser found{' '}
        {describeEvidence(maxLoopDepth, recursiveFunctions)}.
      </p>
      {mismatch && <p className="warn-text">{mismatch}</p>}
    </section>
  );
}

function describeEvidence(maxLoopDepth, recursiveFunctions) {
  const loops =
    ['no loops', 'loops, none nested'][maxLoopDepth] ?? `loops nested ${maxLoopDepth} deep`;
  return recursiveFunctions.length > 0
    ? `${loops} and recursion in ${recursiveFunctions.join(', ')}`
    : loops;
}
