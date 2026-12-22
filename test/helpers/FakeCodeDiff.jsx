export default function FakeCodeDiff({ original, modified }) {
  return (
    <div>
      <pre data-testid="original">{original}</pre>
      <pre data-testid="modified">{modified}</pre>
    </div>
  );
}
