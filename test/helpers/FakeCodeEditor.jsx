export default function FakeCodeEditor({ code, onChange, highlights, activeLines }) {
  return (
    <textarea
      aria-label="Code to explain"
      value={code}
      onChange={(event) => onChange(event.target.value)}
      data-highlighted={highlights !== null}
      data-active-lines={activeLines ? `${activeLines.startLine}-${activeLines.endLine}` : ''}
    />
  );
}
