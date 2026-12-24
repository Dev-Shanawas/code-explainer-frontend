import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/components/App.jsx';
import { loadSnippets, saveSnippets } from '../src/lib/storage.js';
import { getToken, setToken } from '../src/lib/session.js';
import { createSnippet } from '../src/state/snippets.js';
import { EXPLANATION, fail, mockServer, ok } from './helpers/server.js';

const CODE = 'def total(items):\n    for item in items:\n        pass\n    return 0';

afterEach(() => {
  cleanup();
  localStorage.clear();
  setToken(null);
});

async function openWithCode(answers) {
  saveSnippets([createSnippet({ code: CODE })]);
  const server = mockServer(answers);
  const user = userEvent.setup({ document: globalThis.document });
  render(<App />);
  const editor = await screen.findByLabelText('Code to explain');
  return { server, user, editor };
}
const button = (name) => screen.getByRole('button', { name });
const press = async (user, name) => user.click(await screen.findByRole('button', { name }));

describe('login', () => {
  it('shows an error, then opens the workspace', async () => {
    const server = mockServer({
      '/session': ok({ username: null, sampleMode: false }),
      '/login': [
        fail(401, { code: 'BAD_LOGIN', message: 'The username or password is incorrect.' }),
        ok({ token: 'abc', username: 'tester', sampleMode: false }),
      ],
    });
    const user = userEvent.setup({ document: globalThis.document });
    render(<App />);
    await user.type(await screen.findByLabelText('Username'), 'tester');
    await user.type(screen.getByLabelText('Password'), 'secret');
    await user.click(button('Log in'));
    assert.match((await screen.findByRole('alert')).textContent, /incorrect/);
    await user.click(button('Log in'));
    assert.ok(await screen.findByLabelText('Code to explain'));
    // Later requests prove the login with the token.
    assert.equal(server.sentTo('/examples')[0].headers.Authorization, 'Bearer abc');
  });

  it('keeps the snippet when the session ends', async () => {
    const { user } = await openWithCode({
      '/explain': fail(401, { code: 'NOT_LOGGED_IN', message: 'Log in to continue.' }),
      '/login': ok({ username: 'tester', sampleMode: false }),
    });
    await press(user, 'Explain');
    assert.ok(await screen.findByText(/Your session ended/));
    await user.type(screen.getByLabelText('Username'), 'tester');
    await user.type(screen.getByLabelText('Password'), 'secret');
    await user.click(button('Log in'));
    assert.equal((await screen.findByLabelText('Code to explain')).value, CODE);
  });

  it('clears the history and login at logout, even if the server is down', async () => {
    setToken('abc');
    const { user } = await openWithCode({ '/logout': fail(500, { code: 'X', message: 'Down.' }) });
    await press(user, 'Log out');
    await screen.findByLabelText('Username');
    assert.equal(getToken(), null);
    await waitFor(() => assert.equal(loadSnippets()?.[0].code ?? '', ''));
  });

  it('offers to try again when the server is not running', async () => {
    globalThis.fetch = async () => {
      throw new TypeError('failed');
    };
    render(<App />);
    assert.match((await screen.findByRole('alert')).textContent, /Can't reach the server/);
  });
});

describe('explaining', () => {
  it('shows the explanation and links a sentence to its lines', async () => {
    const { user, editor, server } = await openWithCode({ '/explain': ok(EXPLANATION) });
    await press(user, 'Explain');
    await user.click(await screen.findByRole('button', { name: /It loops over/ }));
    assert.equal(editor.dataset.activeLines, '2-3');
    assert.deepEqual(server.sentTo('/explain')[0].body, {
      language: 'python',
      code: CODE,
      confirmed: [],
    });
  });

  it('marks the result as outdated after an edit', async () => {
    const { user, editor } = await openWithCode({ '/explain': ok(EXPLANATION) });
    await press(user, 'Explain');
    await screen.findByText('Names and lines checked');
    await user.type(editor, '1');
    assert.ok(screen.getByText(/The code changed after this explanation/));
    assert.equal(editor.dataset.highlighted, 'false');
  });

  it('shows which sentence failed the check', async () => {
    const [first, second] = EXPLANATION.sentences;
    const problem = '"ghost" doesn\'t appear in this code.';
    const flagged = {
      ...EXPLANATION,
      status: 'flagged',
      sentences: [first, { ...second, problems: [problem] }],
    };
    const { user } = await openWithCode({ '/explain': ok(flagged) });
    await press(user, 'Explain');
    assert.ok(await screen.findByText('Some details failed the check'));
    assert.ok(within(screen.getByText(problem).closest('li')).getByText(/It loops over/));
  });

  it('shows HTML from an answer as text', async () => {
    const attack = '<img src=x onerror=alert(1)>';
    const sentences = [{ ...EXPLANATION.sentences[0], text: attack }, EXPLANATION.sentences[1]];
    const { user } = await openWithCode({ '/explain': ok({ ...EXPLANATION, sentences }) });
    await press(user, 'Explain');
    assert.ok(await screen.findByText(attack));
    assert.equal(document.querySelector('img'), null);
  });

  it('switches language when the server suggests it', async () => {
    const { user, server } = await openWithCode({
      '/explain': [
        fail(409, {
          code: 'NEEDS_CONFIRMATION',
          message: 'Looks like JavaScript.',
          kind: 'language',
          suggestedLanguage: 'javascript',
        }),
        ok(EXPLANATION),
      ],
    });
    await press(user, 'Explain');
    await press(user, 'Explain as JavaScript');
    await screen.findByText('Names and lines checked');
    assert.equal(server.sentTo('/explain')[1].body.language, 'javascript');
  });

  it('remembers earlier confirmations, including for optimizing', async () => {
    const ask = (kind) => fail(409, { code: 'NEEDS_CONFIRMATION', message: kind, kind });
    const { user, server } = await openWithCode({
      '/explain': [ask('secrets'), ask('notCode'), ok(EXPLANATION)],
      '/optimize': ok({ changed: false, code: CODE, summary: 'Fine.', risks: null, problems: [] }),
    });
    await press(user, 'Explain');
    await press(user, 'Send it anyway');
    await press(user, 'Explain it anyway');
    await press(user, 'Suggest an optimized version');
    await screen.findByText('No change suggested');
    assert.deepEqual(server.sentTo('/optimize')[0].body.confirmed, ['secrets', 'notCode']);
  });

  it('stops the request when its snippet is deleted', async () => {
    const { user, server } = await openWithCode({ '/explain': () => new Promise(() => {}) });
    await press(user, 'Explain');
    await press(user, 'Delete total');
    assert.equal(server.sentTo('/explain')[0].signal.aborted, true);
  });
});

describe('optimizing', () => {
  it('compares the versions and replaces the code on request', async () => {
    const better = 'def total(items):\n    return 0';
    const { user, editor } = await openWithCode({
      '/explain': ok(EXPLANATION),
      '/optimize': ok({
        status: 'checked',
        changed: true,
        code: better,
        summary: 'Shorter.',
        risks: null,
        problems: [],
        notices: [{ kind: 'hidden', message: 'It has invisible characters.' }],
      }),
    });
    await press(user, 'Explain');
    await press(user, 'Suggest an optimized version');
    assert.equal((await screen.findByTestId('original')).textContent, CODE);
    assert.equal(screen.getByTestId('modified').textContent, better);
    assert.ok(screen.getByText('Not executed or tested'));
    assert.ok(screen.getByText('It has invisible characters.'));
    await user.click(button('Replace my code with this version'));
    assert.equal(editor.value, better);
  });
});

describe('several snippets', () => {
  it('keeps a separate result for each', async () => {
    const { user } = await openWithCode({ '/explain': ok(EXPLANATION) });
    await press(user, 'Explain');
    await screen.findByText('Names and lines checked');
    await press(user, 'New snippet');
    assert.equal(screen.getByLabelText('Code to explain').value, '');
    assert.equal(screen.queryByText('Names and lines checked'), null);
    await user.click(button(/^total/));
    assert.ok(screen.getByText('Names and lines checked'));
  });
});

describe('storage', () => {
  it('saves the latest text when the page closes', async () => {
    const { user, editor } = await openWithCode({});
    await user.type(editor, '9');
    window.dispatchEvent(new window.Event('pagehide'));
    assert.equal(loadSnippets()[0].code, `${CODE}9`);
  });

  it('ignores damaged data', () => {
    for (const damaged of ['{oops', '[]', '{"a":1}', '[{"id":"1"}]']) {
      localStorage.setItem('code-explainer.snippets.v1', damaged);
      assert.equal(loadSnippets(), null);
    }
  });
});
