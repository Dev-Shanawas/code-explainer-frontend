import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readApiUrl } from '../scripts/api-url.js';

describe('readApiUrl', () => {
  it('stops the build when no address is set', () => {
    assert.throws(() => readApiUrl({}), /Set API_URL/);
  });

  it('accepts an HTTPS address, or HTTP on this computer', () => {
    assert.equal(readApiUrl({ API_URL: 'http://127.0.0.1:3000' }), 'http://127.0.0.1:3000');
    assert.equal(readApiUrl({ API_URL: 'https://api.example.com' }), 'https://api.example.com');
  });

  it('refuses paths, missing protocols and unprotected addresses', () => {
    for (const bad of [
      'https://a.example/',
      'https://a.example/api',
      'a.example',
      'http://a.example',
    ]) {
      assert.throws(() => readApiUrl({ API_URL: bad }), /API_URL must/);
    }
  });
});
