'use strict';

const assert = require('node:assert/strict');
const vm = require('node:vm');
const test = require('node:test');

function createClient(fetchImpl, initialStorage = {}) {
  const values = new Map(Object.entries({
    'vha.github.token.v1': 'github_pat_test',
    ...initialStorage
  }));
  const storage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
  const context = vm.createContext({
    window: { dispatchEvent() {} },
    sessionStorage: storage,
    fetch: fetchImpl,
    Headers,
    URL,
    Blob,
    ArrayBuffer,
    Uint8Array,
    TextEncoder,
    TextDecoder,
    btoa: value => Buffer.from(value, 'binary').toString('base64'),
    atob: value => Buffer.from(value, 'base64').toString('binary')
  });
  vm.runInContext(
    require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'cms', 'github-client.js'), 'utf8'),
    context,
    { filename: 'cms/github-client.js' }
  );
  return { client: context.window.VHAGitHub, values };
}

function response(body, status = 200) {
  return { ok: status < 400, status, text: async () => JSON.stringify(body) };
}

test('restoreSession reuses a short-lived verified tab session across page loads', async () => {
  const calls = [];
  const fetchImpl = async url => {
    const path = new URL(url).pathname;
    calls.push(path);
    if (path === '/user') return response({ login: 'iYakuza', name: 'iYakuza' });
    if (path === '/repos/iYakuza/landing-page') return response({ full_name: 'iYakuza/landing-page', private: false });
    if (path === '/repos/iYakuza/iyakuza-cms-private') return response({ full_name: 'iYakuza/iyakuza-cms-private', private: true });
    throw new Error('Unexpected request: ' + path);
  };
  const { client, values } = createClient(fetchImpl);

  const first = await client.restoreSession();
  const reloadedClient = createClient(fetchImpl, Object.fromEntries(values)).client;
  const second = await reloadedClient.restoreSession();

  assert.equal(first.user.login, 'iYakuza');
  assert.equal(second.user.login, 'iYakuza');
  assert.equal(second.repositories.private.private, true);
  assert.deepEqual(calls, [
    '/user',
    '/repos/iYakuza/landing-page',
    '/repos/iYakuza/iyakuza-cms-private'
  ]);
  assert.ok(values.has('vha.github.session-cache.v1'));
});

test('restoreSession preserves the tab token when GitHub is temporarily unreachable', async () => {
  const { client, values } = createClient(async () => {
    throw new TypeError('Network unavailable');
  });

  await assert.rejects(client.restoreSession(), error => error.code === 'NETWORK_ERROR');
  assert.equal(values.get('vha.github.token.v1'), 'github_pat_test');
});

test('readJsonFiles batches multiple private JSON blobs into one GraphQL request', async () => {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    const path = new URL(url).pathname;
    calls.push({ path, body: options.body ? JSON.parse(options.body) : null });
    if (path !== '/graphql') throw new Error('Unexpected request: ' + path);
    return response({
      data: {
        repository: {
          file0: { text: '{"title":"First draft"}' },
          file1: { text: '{"title":"Second draft"}' }
        }
      }
    });
  };
  const { client } = createClient(fetchImpl);

  const records = await client.readJsonFiles('private', [
    'cms-data/v1/drafts/transmissions/first.json',
    'cms-data/v1/drafts/transmissions/second.json'
  ], { atCommit: 'immutable-commit-sha' });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].path, '/graphql');
  assert.ok(calls[0].body.query.includes('immutable-commit-sha:cms-data/v1/drafts/transmissions/first.json'));
  assert.equal(records.get('cms-data/v1/drafts/transmissions/first.json').title, 'First draft');
  assert.equal(records.get('cms-data/v1/drafts/transmissions/second.json').title, 'Second draft');
});
