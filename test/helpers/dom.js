/** Gives Node a browser-like page. scripts/test.js loads it before React. */
import { JSDOM } from 'jsdom';

const { window } = new JSDOM('<!doctype html><body></body>', { url: 'http://localhost/' });

for (const name of [
  'window',
  'document',
  'localStorage',
  'sessionStorage',
  'FormData',
  'HTMLElement',
  'Node',
]) {
  Object.defineProperty(globalThis, name, {
    value: name === 'window' ? window : window[name],
    configurable: true,
    writable: true,
  });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
