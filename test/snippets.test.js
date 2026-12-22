import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toDecorations } from '../src/lib/decorations.js';
import { lineLabel, snippetTitle, splitCode } from '../src/lib/text.js';
import { createSnippet, initialState, isStale, snippetsReducer } from '../src/state/snippets.js';

const reduce = (state, ...actions) => actions.reduce(snippetsReducer, state);
const start = (id, requestId, task = 'explain') => ({
  type: 'started',
  id,
  task,
  requestId,
  confirmed: [],
});
const finish = (id, requestId, data) => ({
  type: 'finished',
  id,
  task: 'explain',
  requestId,
  data,
});

describe('snippetsReducer', () => {
  it('attaches each result to its own snippet when they finish out of order', () => {
    const [a, b] = [createSnippet({ code: 'a' }), createSnippet({ code: 'b' })];
    const state = reduce(
      initialState([a, b]),
      start(a.id, 1),
      start(b.id, 2),
      finish(b.id, 2, 'B'),
      finish(a.id, 1, 'A'),
    );
    assert.deepEqual(
      state.snippets.map(({ explain }) => explain.data),
      ['A', 'B'],
    );
  });

  it('ignores the answer to an older request', () => {
    const a = createSnippet();
    const state = reduce(initialState([a]), start(a.id, 1), start(a.id, 2), finish(a.id, 1, 'old'));
    assert.equal(state.snippets[0].explain.status, 'loading');
  });

  it('ignores an answer for a deleted snippet', () => {
    const [a, b] = [createSnippet(), createSnippet()];
    const state = reduce(
      initialState([a, b]),
      start(a.id, 1),
      { type: 'removed', id: a.id },
      finish(a.id, 1, 'A'),
    );
    assert.deepEqual(
      state.snippets.map(({ id }) => id),
      [b.id],
    );
    assert.equal(state.activeId, b.id);
  });

  it('always keeps one snippet', () => {
    const a = createSnippet({ code: 'a' });
    const state = reduce(initialState([a]), { type: 'removed', id: a.id });
    assert.equal(state.snippets.length, 1);
    assert.equal(state.snippets[0].code, '');
  });

  it('replaces unused blank snippets when adding one', () => {
    const [blank, used] = [createSnippet(), createSnippet({ code: 'a' })];
    const added = createSnippet({ code: 'b' });
    const state = reduce(initialState([blank, used]), { type: 'added', snippet: added });
    assert.deepEqual(
      state.snippets.map(({ id }) => id),
      [added.id, used.id],
    );
  });

  it('marks a result as outdated after an edit, and current again after undo', () => {
    const a = createSnippet({ code: 'a' });
    const done = reduce(initialState([a]), start(a.id, 1), finish(a.id, 1, 'A'));
    const edited = reduce(done, { type: 'edited', id: a.id, change: { code: 'b' } });
    const undone = reduce(edited, { type: 'edited', id: a.id, change: { code: 'a' } });
    assert.deepEqual(
      [done, edited, undone].map(({ snippets }) => isStale(snippets[0], 'explain')),
      [false, true, false],
    );
  });

  it('forgets requests that were running when the page closed', () => {
    const a = createSnippet();
    const running = reduce(initialState([a]), start(a.id, 1));
    assert.equal(initialState(running.snippets).snippets[0].explain.status, 'idle');
  });
});

describe('text helpers', () => {
  it('titles a snippet by its first definition', () => {
    assert.equal(snippetTitle('import os\ndef load(path):\n  pass'), 'load');
    assert.equal(snippetTitle('const add = (a) => a'), 'add');
    assert.equal(snippetTitle('\nprint(1)'), 'print(1)');
    assert.equal(snippetTitle('  \n'), 'Empty snippet');
  });

  it('splits code from text and leaves a lone backtick alone', () => {
    assert.deepEqual(
      splitCode('Use `a` now').map(({ isCode }) => isCode),
      [false, true, false],
    );
    assert.deepEqual(splitCode('a ` b'), [{ isCode: false, text: 'a ` b' }]);
  });

  it('labels lines', () => {
    assert.equal(lineLabel({ startLine: 2, endLine: 2 }), 'Line 2');
    assert.equal(lineLabel({ startLine: 2, endLine: 4 }), 'Lines 2–4');
  });
});

describe('toDecorations', () => {
  const highlights = {
    functions: [{ startLine: 1, endLine: 4 }],
    loops: [{ startLine: 2, endLine: 3 }],
    branches: [],
  };

  it('marks structure and the chosen lines', () => {
    const result = toDecorations(highlights, { startLine: 2, endLine: 3 });
    assert.equal(result.length, 3);
    assert.equal(result[2].options.className, 'active-lines');
    assert.equal(result[2].range.endLineNumber, 3);
  });

  it('marks nothing without a result', () => {
    assert.deepEqual(toDecorations(null, null), []);
  });
});
