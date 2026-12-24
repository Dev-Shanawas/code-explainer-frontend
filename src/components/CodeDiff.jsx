import { useEffect, useRef } from 'react';
import { EDITOR_OPTIONS, editorTheme, monaco } from '../lib/monaco.js';

/**
 * Shows two versions side by side. This uses the editor directly because the
 * React wrapper removes the text before the editor, which raises an error.
 */
export default function CodeDiff({ original, modified, language }) {
  const container = useRef(null);

  useEffect(() => {
    const models = {
      original: monaco.editor.createModel(original, language),
      modified: monaco.editor.createModel(modified, language),
    };
    const editor = monaco.editor.createDiffEditor(container.current, {
      ...EDITOR_OPTIONS,
      theme: editorTheme(),
      readOnly: true,
      renderOverviewRuler: false,
      lineNumbersMinChars: 4,
      originalAriaLabel: 'Your code',
      modifiedAriaLabel: 'Suggested code',
    });
    editor.setModel(models);
    return () => {
      editor.dispose();
      models.original.dispose();
      models.modified.dispose();
    };
  }, [original, modified, language]);

  return <div ref={container} className="fill" />;
}
