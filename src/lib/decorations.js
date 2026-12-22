const KINDS = { functions: 'function', loops: 'loop', branches: 'branch' };

/** Turns the parser's line ranges into editor decorations. */
export function toDecorations(highlights, activeLines) {
  const structure = Object.entries(KINDS).flatMap(([list, kind]) =>
    (highlights?.[list] ?? []).map(({ startLine, endLine }) =>
      decoration(startLine, endLine, { linesDecorationsClassName: `mark mark-${kind}` }),
    ),
  );
  if (!activeLines) return structure;
  const { startLine, endLine } = activeLines;
  return [...structure, decoration(startLine, endLine, { className: 'active-lines' })];
}

function decoration(startLineNumber, endLineNumber, options) {
  return {
    range: { startLineNumber, startColumn: 1, endLineNumber, endColumn: 1 },
    options: { isWholeLine: true, ...options },
  };
}
