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


test('the published page has a useful no-JavaScript starting state', () => {
  assert.match(page, /id="question-title"[^>]*>Pot adapta felul în care mă comport/);
  assert.match(page, /id="scale"[\s\S]*?id="answer-5"/);
  assert.match(page, /<noscript>[\s\S]*?JavaScript este dezactivat/);
});

test('the complete Inner Atlas app initializes and completes all 24 answers', () => {
  class Element {
    constructor(tag = 'div') {
      this.tagName = tag;
      this.children = [];
      this.attributes = {};
      this.listeners = {};
      this.style = {};
      this.disabled = false;
      this.checked = false;
      this.value = '';
      this._text = '';
      this.classList = {
        values: new Set(),
        add: value => this.classList.values.add(value),
        remove: value => this.classList.values.delete(value),
        contains: value => this.classList.values.has(value)
      };
    }
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return this.attributes[name] ?? null; }
    append(...nodes) { this.children.push(...nodes); }
    appendChild(node) { this.children.push(node); return node; }
    replaceChildren(...nodes) { this.children = [...nodes]; }
    addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
    dispatch(type, event = {}) { for (const callback of this.listeners[type] || []) callback({ preventDefault() {}, ...event }); }
    focus() {}
    scrollIntoView() {}
    set textContent(value) { this._text = String(value); this.children = []; }
    get textContent() { return this._text + this.children.map(node => node.textContent || '').join(''); }
    querySelectorAll(selector) {
      const matches = [];
      const visit = node => {
        for (const child of node.children || []) {
          const match = selector === '[data-dimension]' ? typeof child.getAttribute === 'function' && child.getAttribute('data-dimension') !== null
            : selector === '.vertex-control' ? child.getAttribute?.('class') === 'vertex-control'
            : false;
          if (match) matches.push(child);
          visit(child);
        }
      };
      visit(this);
      return matches;
    }
  }
  const elements = new Map();
  for (const [, id] of page.matchAll(/id="([^"]+)"/g)) elements.set(id, new Element());
  const document = {
    getElementById: id => elements.get(id) || null,
    createElement: tag => new Element(tag),
    createElementNS: (_namespace, tag) => new Element(tag),
    createTextNode: text => ({ textContent: String(text), children: [] })
  };
  const window = { scrollTo() {}, dispatchEvent() {}, addEventListener() {} };
  class CustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail; } }
  assert.doesNotThrow(() => vm.runInNewContext(appScript, { document, window, CustomEvent, Math, Array, String, Number, Object }));
  const question = elements.get('question-title');
  const scale = elements.get('scale');
  const next = elements.get('next');
  assert.ok(question.textContent.length > 20, 'the first question should render');
  assert.equal(scale.children.length, 5, 'five answer choices should render');
  assert.equal(elements.get('radar-labels').children.length, 6, 'six radar dimensions should render');
  assert.equal(next.disabled, true, 'progress should wait for an answer');
  for (let i = 0; i < 24; i++) {
    const input = scale.children[0].children[0];
    input.dispatch('change');
    assert.equal(next.disabled, false, 'answer ' + (i + 1) + ' should enable progress');
    next.dispatch('click');
    if (i < 23) assert.ok(question.textContent.length > 20, 'question ' + (i + 2) + ' should render');
  }
  assert.ok(elements.get('results').classList.contains('show'), 'the result panel should appear after 24 answers');
  assert.equal(elements.get('score-list').children.length, 6, 'all six dimension scores should render');
  assert.equal(elements.get('result-labels').children.length, 6, 'the result radar should expose all six dimensions');
});
