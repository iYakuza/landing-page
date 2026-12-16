'use strict';

const assert = require('node:assert/strict');
const vm = require('node:vm');
const test = require('node:test');

function createClient(fetchImpl) {
  const context = vm.createContext({
    window: { dispatchEvent() {} },
    sessionStorage: { getItem: () => 'github_pat_test' },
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
  return context.window.VHAGitHub;
}

test('commitFiles reuses its expected parent and creates independent blobs concurrently', async () => {
  const calls = [];
  let activeBlobs = 0;
  let maxActiveBlobs = 0;
  const fetchImpl = async (url, options = {}) => {
    const method = options.method || 'GET';
    const pathname = new URL(url).pathname;
    calls.push({ method, pathname });
    let body = {};
    if (pathname.endsWith('/git/blobs') && method === 'POST') {
      activeBlobs++;
      maxActiveBlobs = Math.max(maxActiveBlobs, activeBlobs);
      await new Promise(resolve => setTimeout(resolve, 10));
      activeBlobs--;
      body = { sha: 'blob-' + calls.filter(call => call.pathname.endsWith('/git/blobs')).length };
    } else if (pathname.endsWith('/git/commits/base-head') && method === 'GET') {
      body = { tree: { sha: 'base-tree' } };
    } else if (pathname.endsWith('/git/trees') && method === 'POST') {
      body = { sha: 'new-tree' };
    } else if (pathname.endsWith('/git/commits') && method === 'POST') {
      body = { sha: 'new-commit' };
    } else if (pathname.endsWith('/git/refs/heads/main') && method === 'PATCH') {
      body = { ref: 'refs/heads/main' };
    } else {
      throw new Error('Unexpected GitHub request: ' + method + ' ' + pathname);
    }
    return { ok: true, status: 200, text: async () => JSON.stringify(body) };
  };

  const client = createClient(fetchImpl);
  const result = await client.commitFiles('private', [
    { path: 'drafts/one.json', content: '{"one":1}' },
    { path: 'drafts/two.json', content: '{"two":2}' }
  ], { message: 'Save test drafts', expectedHeadSha: 'base-head' });

  assert.equal(result.parentSha, 'base-head');
  assert.equal(result.commitSha, 'new-commit');
  assert.equal(maxActiveBlobs, 2, 'independent blob uploads should overlap');
  assert.equal(calls.some(call => call.pathname.endsWith('/git/ref/heads/main')), false,
    'an expected parent should avoid a redundant branch-head request');
  assert.deepEqual(calls.filter(call => call.method === 'PATCH').map(call => call.pathname), [
    '/repos/iYakuza/iyakuza-cms-private/git/refs/heads/main'
  ]);
});

test('commitFiles still reports a safe edit conflict if the branch moves before ref update', async () => {
  const fetchImpl = async (url, options = {}) => {
    const pathname = new URL(url).pathname;
    const method = options.method || 'GET';
    let body = {};
    let status = 200;
    if (pathname.endsWith('/git/blobs') && method === 'POST') body = { sha: 'blob' };
    else if (pathname.endsWith('/git/commits/base-head') && method === 'GET') body = { tree: { sha: 'base-tree' } };
    else if (pathname.endsWith('/git/trees') && method === 'POST') body = { sha: 'new-tree' };
    else if (pathname.endsWith('/git/commits') && method === 'POST') body = { sha: 'new-commit' };
    else if (pathname.endsWith('/git/refs/heads/main') && method === 'PATCH') {
      status = 422;
      body = { message: 'Update is not a fast forward' };
    } else throw new Error('Unexpected GitHub request: ' + method + ' ' + pathname);
    return { ok: status < 400, status, text: async () => JSON.stringify(body) };
  };

  const client = createClient(fetchImpl);
  await assert.rejects(
    client.commitFiles('private', [{ path: 'drafts/one.json', content: '{}' }], {
      message: 'Save test draft', expectedHeadSha: 'base-head'
    }),
    error => error.code === 'EDIT_CONFLICT' && error.status === 409
  );
});
