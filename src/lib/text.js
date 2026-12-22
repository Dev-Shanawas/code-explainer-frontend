export const LANGUAGE_LABELS = { python: 'Python', javascript: 'JavaScript' };

const DEFINITION = /(?:def|class|function\*?|const|let|var)\s+([\p{L}_$][\p{L}\p{N}_$]*)/u;

/** A short name for the snippet list. */
export function snippetTitle(code) {
  const defined = code.match(DEFINITION)?.[1];
  const firstLine = code
    .split('\n')
    .find((line) => line.trim() !== '')
    ?.trim();
  return defined ?? firstLine?.slice(0, 40) ?? 'Empty snippet';
}

/** Splits text into plain and `code` parts. */
export function splitCode(text) {
  return text
    .split(/(`[^`]+`)/)
    .filter(Boolean)
    .map((part) =>
      /^`[^`]+`$/.test(part)
        ? { isCode: true, text: part.slice(1, -1) }
        : { isCode: false, text: part },
    );
}

export function lineLabel({ startLine, endLine }) {
  return startLine === endLine ? `Line ${startLine}` : `Lines ${startLine}–${endLine}`;
}
