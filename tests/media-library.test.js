'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'cms', 'media-library.js'), 'utf8');

function createElement() {
  const listeners = {};
  return {
    value: '', checked: false, indeterminate: false, disabled: false, hidden: false,
    textContent: '', innerHTML: '', dataset: {}, listeners, style: {},
    classList: { toggle() {} },
    addEventListener(type, callback) { (listeners[type] ||= []).push(callback); },
    dispatch(type, event = {}) { for (const callback of listeners[type] || []) callback(event); },
    querySelector() { return createElement(); },
    scrollIntoView() {},
    closest() { return null; }
  };
}

test('Media Library explains hidden selections and opens file details by keyboard button', async () => {
  const elements = new Map();
  const getElement = id => {
    if (!elements.has(id)) elements.set(id, createElement());
    return elements.get(id);
  };
  let authListener;
  let confirmation = '';
  const items = [
    { path: 'media/library/used.png', name: 'used.png', type: 'image', used: true, date: '2026-12-01', size: 100, url: '/used.png', mime_type: 'image/png' },
    { path: 'media/library/unused.mp3', name: 'unused.mp3', type: 'audio', used: false, date: '2026-12-02', size: 200, url: '/unused.mp3', mime_type: 'audio/mpeg' }
  ];
  const window = {
    VHAGitHub: {
      onAuthStateChange(callback) { authListener = callback; },
      restoreSession: async () => null
    },
    VHACMSStore: {
      getMediaLibrary: async () => ({ items, totalFiles: items.length, totalBytes: 300, commitSha: 'test-commit' }),
      deleteMediaFiles: async paths => ({ deleted: paths.length, commitSha: 'delete-commit' })
    },
    confirm(value) { confirmation = value; return false; }
  };
  const context = vm.createContext({
    window,
    document: { getElementById: getElement },
    URL,
    Intl,
    Set,
    Map
  });
  vm.runInContext(source, context, { filename: 'cms/media-library.js' });
  await window.__vhaMediaLibraryReady;
  authListener('SIGNED_IN', { user: { login: 'tester' } });
  await new Promise(resolve => setImmediate(resolve));

  const table = getElement('media-table-body');
  assert.match(table.innerHTML, /<button class="media-row-open"/);

  const selectAll = getElement('media-select-all');
  selectAll.checked = true;
  selectAll.dispatch('change', { target: selectAll });
  const usage = getElement('media-usage-filter');
  usage.value = 'used';
  usage.dispatch('change');
  assert.equal(getElement('media-selection-count').textContent, '2 selected · 1 hidden by filters');

  table.dispatch('click', {
    target: {
      closest(selector) {
        return selector === '[data-media-open]'
          ? { dataset: { mediaOpen: 'media/library/unused.mp3' } }
          : null;
      }
    }
  });
  assert.equal(getElement('media-details').hidden, false);
  assert.equal(getElement('media-title').value, '');

  getElement('media-bulk-delete').dispatch('click');
  assert.match(confirmation, /1 selected file is hidden by the current filters/);
});
