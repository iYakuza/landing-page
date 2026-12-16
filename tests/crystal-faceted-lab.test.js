'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('crystal-lab/faceted/index.html');
const style = read('crystal-lab/faceted/faceted-crystal.css');
const script = read('crystal-lab/faceted/faceted-crystal.js');
const storage = read('crystal-lab/faceted/storage-sandbox.js');
const sitemap = read('sitemap.xml');

test('Faceted Gateway is isolated and loads the shared Crystal rather than a copied navigation', () => {
  assert.match(page, /name="robots" content="noindex,nofollow"/);
  assert.match(page, /shared\/crystal\/crystal-loader\.js/);
  assert.match(page, /crystal-lab\/faceted\/faceted-crystal\.js/);
  assert.doesNotMatch(page, /crystal-lab\.js|cinematic\.js/);
  assert.match(page, /id="vha-viewer-tools"/);
  assert.match(page, /aria-controls="vha-world-map"/);
  assert.match(page, /<div class="faceted-chrome" role="banner">/);
  assert.doesNotMatch(page, /<header class="faceted-chrome">/);
  assert.match(page, /class="faceted-fullscreen"/);
  assert.doesNotMatch(sitemap, /crystal-lab/);
});

test('the Crystal control remains the real constellation entry point', () => {
  assert.match(script, /vha-constellation-ready/);
  assert.match(script, /\.vha-map-toggle/);
  assert.match(script, /Enter the website constellation/);
  assert.match(style, /vha-crystal-open/);
  assert.match(page, /shared\/crystal\/crystal-loader\.js/);
});

test('the artwork is a faceted gemstone with accessible motion and fallback handling', () => {
  assert.match(script, /createGem/);
  assert.match(script, /faces\.length!==48/);
  assert.match(script, /faceted-crystal-canvas/);
  assert.match(script, /prefers-reduced-motion/);
  assert.match(script, /ResizeObserver/);
  assert.match(script, /IntersectionObserver/);
  assert.match(script, /dataset\.facetedCrystal="fallback"/);
  assert.doesNotMatch(script, /cubeToSphere|WebGL|three\.js/i);
  assert.match(style, /#EFF000/);
  assert.match(style, /focus-visible/);
  assert.match(style, /width:clamp\(320px,55vw,680px\)/);
  assert.match(script, /Math\.min\(width\*\.42,height\*\.38\)/);
  assert.match(script, /\+dragPitch/);
  assert.match(style, /\.vha-map-toggle:hover \{/);
  assert.match(script, /requestFullscreen/);
  assert.match(script, /exitFullscreen/);
});

test('the experiment uses its own browser-storage namespace', () => {
  assert.match(storage, /crystal-faceted-lab::/);
  assert.match(storage, /localStorage/);
  assert.match(storage, /sessionStorage/);
  assert.match(storage, /crystalFacetedStorage/);
});
