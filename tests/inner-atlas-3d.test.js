'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const page = fs.readFileSync(path.join(__dirname, '..', 'self-integration-map/index.html'), 'utf8');
const renderer = fs.readFileSync(path.join(__dirname, '..', 'self-integration-map/atlas-3d.js'), 'utf8');

test('Inner Atlas provides two Three.js scenes with a native radar fallback', () => {
  assert.match(page, /data-atlas="radar"/);
  assert.match(page, /data-atlas="result"/);
  assert.match(page, /radar-fallback/);
  assert.match(page, /atlas-3d\.js/);
  assert.match(renderer, /poetry-scorecard\/vendor\/three\.module\.js/);
  assert.match(renderer, /new THREE\.WebGLRenderer/);
});

test('3D nodes, accessible controls and questionnaire state share selection and score events', () => {
  assert.match(page, /atlas:request-select/);
  assert.match(page, /atlas:select/);
  assert.match(page, /atlas:values/);
  assert.match(renderer, /atlas:request-select/);
  assert.match(renderer, /atlas:select/);
  assert.match(renderer, /atlas:values/);
  assert.match(renderer, /pointerdown/);
  assert.match(renderer, /addEventListener\("wheel"/);
  assert.match(renderer, /aria-pressed/);
});

test('3D failure preserves the interactive 2D radar and reduced-motion preference', () => {
  assert.match(renderer, /is-fallback/);
  assert.match(renderer, /prefers-reduced-motion/);
  assert.match(page, /id="radar-center"/);
  assert.match(page, /id="result-center"/);
});
