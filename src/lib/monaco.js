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

// These match --surface and --muted in styles.css.
monaco.editor.defineTheme('explainer-light', {
  base: 'vs',
  inherit: true,
  rules: [],
  colors: { 'editor.background': '#ffffff', 'editorLineNumber.foreground': '#5d5e63' },
});
monaco.editor.defineTheme('explainer-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [],
  colors: { 'editor.background': '#1a1c1f', 'editorLineNumber.foreground': '#a2a3a8' },
});

export function editorTheme() {
  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  return isDark ? 'explainer-dark' : 'explainer-light';
}
