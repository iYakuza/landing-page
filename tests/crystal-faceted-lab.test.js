'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('crystal-lab/faceted/index.html');
const style = read('crystal-lab/faceted/energy-fibres.css');
const script = read('crystal-lab/faceted/energy-fibres.js');
const sitemap = read('sitemap.xml');

test('Ambrel Energy Fibres replaces the Faceted experiment without becoming a public route', () => {
  assert.match(page, /name="robots" content="noindex,nofollow"/);
  assert.match(page, /id="track"/);
  assert.match(page, /id="stage"/);
  assert.match(page, /fibre-canvas/);
  assert.match(page, /energy-fibres\.js/);
  assert.doesNotMatch(page, /crystal-loader|vha-viewer-tools|faceted-crystal\.js/);
  assert.match(page, /Ambrel Grid/);
  assert.doesNotMatch(sitemap, /crystal-lab/);
});

test('the fibre renderer uses WebGL2, additive light, bloom and scroll-driven story time', () => {
  assert.match(script, /getContext\('webgl2'/);
  assert.match(script, /drawArraysInstanced/);
  assert.match(script, /gl\.ONE,gl\.ONE/);
  assert.match(script, /EXT_color_buffer_float/);
  assert.match(script, /uBlurQ/);
  assert.match(script, /uBlurE/);
  assert.match(script, /storyTime/);
  assert.match(script, /monotone/);
  assert.match(script, /requestAnimationFrame/);
});

test('the story retains the four content moments and dashboard data', () => {
  assert.match(page, /GRID INTELLIGENCE/);
  assert.match(page, /ABOUT THE PLATFORM/);
  assert.match(page, /THE SOLUTION/);
  assert.match(page, /Energy Dashboard/);
  for (const value of ['19,270', '284', '1,140', '12.45', '$5,343.00', 'Wind Park', 'Solar Park', 'Hydro Unit', 'Battery Hub']) {
    assert.ok(page.includes(value), 'missing dashboard value: ' + value);
  }
});

test('the experience has responsive and reduced-motion fallbacks', () => {
  assert.match(style, /max-width:820px/);
  assert.match(style, /prefers-reduced-motion:reduce/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(script, /no-webgl/);
  assert.match(script, /visibilitychange/);\n  assert.match(script, /if\\(reduce\\.matches\\)\\{smoothS=targetS/);
});
