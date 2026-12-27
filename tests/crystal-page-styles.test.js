'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');

function collectHtml(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === '.git' || entry.name === 'node_modules' ? [] : collectHtml(file);
    return entry.isFile() && entry.name.endsWith('.html') ? [file] : [];
  });
}

test('every HTML page that boots Crystal also loads the shared site interface stylesheet', () => {
  const missing = collectHtml(root).filter(file => {
    const source = fs.readFileSync(file, 'utf8');
    return /(?:game-ui\.js|crystal-loader\.js)/.test(source) && !/game-ui\.css/.test(source);
  }).map(file => path.relative(root, file)).sort();

  assert.deepEqual(missing, [], 'Crystal pages missing game-ui.css: ' + missing.join(', '));
});
