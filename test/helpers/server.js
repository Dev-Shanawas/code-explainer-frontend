export const EXPLANATION = {
  status: 'checked',
  sentences: [
    { text: 'The function `total` adds numbers.', startLine: 1, endLine: 4, problems: [] },
    { text: 'It loops over `items`.', startLine: 2, endLine: 3, problems: [] },
  ],
  problems: [],
  complexity: {
    time: 'O(n)',
    space: 'O(1)',
    reason: 'One pass.',
    maxLoopDepth: 1,
    recursiveFunctions: [],
    mismatch: null,
  },
  limitation: null,
  notices: [],
  highlights: { functions: [], loops: [], branches: [] },
  attempts: 1,
};

const json = (status, data) =>
  new Response(status === 204 ? null : JSON.stringify(data), { status });

export const ok = (data) => () => json(200, data);
export const fail = (status, error) => () => json(status, { error });

/**
 * Replaces fetch with fixed answers, keyed by path. Each answer is a function,
 * or a list of functions used in order.
 */
export function mockServer(answers) {
  const all = {
    '/session': ok({ username: 'tester', sampleMode: false }),
    '/examples': ok([]),
    '/logout': () => json(204),
    ...answers,
  };
  const calls = [];
  globalThis.fetch = async (url, { body, headers, signal }) => {
    const path = url.replace('https://api.example.com/api', '');
    calls.push({ path, body: body && JSON.parse(body), headers, signal });
    const answer = Array.isArray(all[path]) ? all[path].shift() : all[path];
    return answer();
  };
  return { calls, sentTo: (path) => calls.filter((call) => call.path === path) };
}
