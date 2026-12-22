import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor/editor.api.js';
import 'monaco-editor/features/register.all.js';
import 'monaco-editor/languages/definitions/javascript/register.js';
import 'monaco-editor/languages/definitions/python/register.js';

// Use our own copy of the editor. The wrapper would load it from a CDN.
self.MonacoEnvironment = { getWorker: () => new Worker('/editor.worker.js') };
loader.config({ monaco });

export { monaco };

export const EDITOR_OPTIONS = {
  automaticLayout: true,
  fontSize: 14,
  lineNumbersMinChars: 3,
  minimap: { enabled: false },
  padding: { top: 12, bottom: 12 },
  scrollBeyondLastLine: false,
  wordWrap: 'on',
};

export function editorTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'vs-dark' : 'light';
}
