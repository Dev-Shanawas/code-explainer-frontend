import Editor from '@monaco-editor/react';
import { useEffect, useRef, useState } from 'react';
import { toDecorations } from '../lib/decorations.js';
import { EDITOR_OPTIONS, editorTheme } from '../lib/monaco.js';

export default function CodeEditor({ code, language, onChange, highlights, activeLines }) {
  const [editor, setEditor] = useState(null);
  const decorations = useRef(null);

  useEffect(() => {
    if (!editor) return;
    decorations.current ??= editor.createDecorationsCollection();
    decorations.current.set(toDecorations(highlights, activeLines));
    if (activeLines) {
      editor.revealLinesInCenterIfOutsideViewport(activeLines.startLine, activeLines.endLine);
    }
  }, [editor, highlights, activeLines]);

  return (
    <Editor
      value={code}
      language={language}
      theme={editorTheme()}
      onChange={(value) => onChange(value ?? '')}
      onMount={setEditor}
      options={{ ...EDITOR_OPTIONS, ariaLabel: 'Code to explain', lineDecorationsWidth: 22 }}
    />
  );
}
