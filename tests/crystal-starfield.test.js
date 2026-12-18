'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = read('crystal-lab/index.html');
const style = read('crystal-lab/starfield.css');
const scene = read('crystal-lab/starfield.js');

test('Campfire Effects replaces the prior Crystal Lab experiment and remains unlisted', () => {
  assert.match(page, /name="robots" content="noindex,nofollow"/);
  assert.match(page, /campfire-lab\.css/);
  assert.match(page, /campfire-lab\.js/);
  assert.match(page, /CAMPFIRE <i>EFFECTS<\/i>/);
  assert.doesNotMatch(page, /starfield\.css|starfield\.js|crystal-lab\.js|crystal-loader\.js/);
  assert.match(page, /#EFF000/);
  assert.match(page, /va-logo-green-dream\.svg/);
  assert.doesNotMatch(page, /https?:\/\//);
});

test('the scene is a dependency-free native WebGL 1 implementation', () => {
  assert.match(scene, /getContext\("webgl"/);
  assert.match(scene, /createShader/);
  assert.match(scene, /createProgram/);
  assert.match(scene, /createFramebuffer/);
  assert.match(scene, /drawArrays\(gl\.POINTS, 0, COUNT\)/);
  assert.match(scene, /blendFunc\(gl\.SRC_ALPHA, gl\.ONE\)/);
  assert.doesNotMatch(scene, /https?:\/\//);
  assert.doesNotMatch(scene, /from\s+["']three/);
  assert.doesNotMatch(scene, /import\s*\(/);
});

test('the requested star count, geometry ranges and fixed palette remain intact', () => {
  assert.match(scene, /const COUNT = 4200, DEPTH = 30/);
  assert.match(scene, /\(Math\.random\(\) - 0\.5\) \* 24/);
  assert.match(scene, /\(Math\.random\(\) - 0\.5\) \* 16/);
  assert.match(scene, /\(Math\.random\(\) - 0\.5\) \* DEPTH/);
  for (const value of ['#0a0a24', '#aee9ff', '#c79bff', '#aef6cf', '#5fe6a0', '#eafff2']) {
    assert.ok(scene.includes(value), 'missing colour: ' + value);
  }
  for (const value of ['0.2', '1.85', '2.35', '0.03', '0.35', '8', '6', '0.1', '0.6']) {
    assert.ok(scene.includes(value), 'missing fixed setting: ' + value);
  }
});

test('scroll, cursor, reduced motion and visibility are handled', () => {
  assert.match(scene, /crystal-starfield-scroll-host/);
  assert.match(scene, /scrollCurrent = lerp\(scrollCurrent, scrollSmooth, 0\.06\)/);
  assert.match(scene, /pointer\.activity = lerp\(pointer\.activity, want, 0\.06\)/);
  assert.match(scene, /prefers-reduced-motion: reduce/);
  assert.match(scene, /visibilitychange/);
  assert.match(scene, /requestAnimationFrame/);
  assert.match(scene, /vha-crystal-mode-change/);
  assert.match(scene, /webglcontextlost/);
});

test('the starfield stays behind the existing interactive constellation', () => {
  assert.match(style, /\.crystal-starfield-canvas/);
  assert.match(style, /z-index:0!important/);
  assert.match(style, /\.vha-constellation-field/);
  assert.match(style, /z-index:1!important/);
  assert.match(style, /pointer-events:none!important/);
});
