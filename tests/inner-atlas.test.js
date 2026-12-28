'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const page = fs.readFileSync(path.join(__dirname, '..', 'self-integration-map/index.html'), 'utf8');
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const appScript = scripts.at(-1)?.[1] || '';

test('Inner Atlas interaction script is valid JavaScript', () => {
  assert.ok(appScript.length > 0, 'page should include its interactive application script');
  assert.doesNotThrow(() => new vm.Script(appScript));
});

test('both radar maps expose keyboard-accessible dimension and Self controls', () => {
  assert.match(page, /id="radar-center"[^>]+role="button"[^>]+tabindex="0"/);
  assert.match(page, /id="result-center"[^>]+role="button"[^>]+tabindex="0"/);
  assert.match(appScript, /setAttribute\("role","button"\)/);
  assert.match(appScript, /event\.key==="Enter"\|\|event\.key===" "/);
  assert.match(appScript, /function selectDimension\(prefix,index\)/);
  assert.match(appScript, /function selectSelf\(prefix\)/);
});

test('the six established dimensions remain individually explorable', () => {
  for (const key of ['roles', 'identity', 'shadow', 'opposites', 'perspective', 'integration']) {
    assert.match(appScript, new RegExp('key:"' + key + '"'));
  }
  assert.match(appScript, /dimension\.items\.forEach/);
  assert.match(appScript, /EXPLOREAZĂ ACEASTĂ DIMENSIUNE/);
  assert.match(page, /id="radar-detail"/);
  assert.match(page, /id="result-detail"/);
});

test('interactive controls have visible hover affordances and clear instructions', () => {
  assert.match(page, /\.choice label:hover/);
  assert.match(page, /\.radar \.axis-control:hover text/);
  assert.match(page, /id="answer-hint"/);
  assert.match(page, /aria-describedby="answer-hint"/);
  assert.match(page, /Harta este interactivă: selectează numele unei dimensiuni/);
});

test('the live radar reflects partial answers instead of waiting for all four items', () => {
  assert.match(appScript, /return vals\.length\?\(\(vals\.reduce\(\(a,b\)=>a\+b,0\)\/vals\.length-1\)\/4\)\*100:null/);
  assert.match(appScript, /answered\+" \/ 24 răspunsuri · "\+started\+" \/ 6 dimensiuni conturate"/);
});
