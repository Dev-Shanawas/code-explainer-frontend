import { LANGUAGE_LABELS } from '../lib/text.js';

/** Explains a failure and offers the action that fits it. */
export function ErrorCard({ error, confirmed = [], language, onRetry }) {
  return (
    <div className="notice" role="alert">
      <p>{error.message}</p>
      <div className="actions">
        {error.suggestedLanguage && (
          <button
            className="button primary"
            onClick={() => onRetry(confirmed, { language: error.suggestedLanguage })}
          >
            Explain as {LANGUAGE_LABELS[error.suggestedLanguage]}
          </button>
        )}
        <button
          className="button"
          onClick={() => onRetry(error.kind ? [...confirmed, error.kind] : confirmed)}
        >
          {retryLabel(error, language)}
        </button>
      </div>
    </div>
  );
}

function retryLabel({ kind }, language) {
  if (kind === 'secrets') return 'Send it anyway';
  if (kind === 'language') return `Keep ${LANGUAGE_LABELS[language]}`;
  if (kind === 'notCode') return 'Explain it anyway';
  return 'Try again';
}
