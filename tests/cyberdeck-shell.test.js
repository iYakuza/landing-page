'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('shared Cyberdeck bootstrap loads the current shell once', () => {
  const bootstrap = read('game-ui.js');
  assert.match(bootstrap, /shared\/cyberdeck\.js\?v=20261229-cyberdeck-v2/);
  assert.match(read('shared/cyberdeck.js'), /__gdCyberdeckMounted/);
  const presentation = read('presentation/index.html');
  assert.ok(presentation.includes('cyberdeck.js?v=20261229-cyberdeck-v2'));
  assert.ok(presentation.includes('cyberdeck.css?v=20261229-cyberdeck-v2'));
});

test('all standalone routes load the same cache-busted Cyberdeck assets', () => {
  const routes = ['404.html','cms/index.html','cms/media.html','cv/index.html','capitalism-exe/index.html','self-integration-map/index.html','green-dream/guest-notes/architecture-of-harm/index.html','crystal-lab/index.html','crystal-lab/cinematic/index.html','crystal-lab/faceted/index.html','crystal-lab/universe/index.html'];
  for (const route of routes) {
    assert.ok(read(route).includes('cyberdeck.js?v=20261229-cyberdeck-v2'), 'stale Cyberdeck script in ' + route);
  }
  for (const route of ['capitalism-exe/index.html','self-integration-map/index.html']) {
    assert.ok(read(route).includes('cyberdeck.css?v=20261229-cyberdeck-v2'), 'stale Cyberdeck stylesheet in ' + route);
  }
  assert.match(read('shared/crystal/crystal-loader.js'), /cyberdeck\.js", "20261229-cyberdeck-v2"/);
});

test('Cyberdeck separates global navigation from the route application window', () => {
  const script = read('shared/cyberdeck.js');
  const styles = read('shared/cyberdeck.css');
  assert.match(script, /className="gd-cyberdeck-radio"/);
  assert.match(script, /BASE\+"\/green-dream\/#gd-radio"/);
  assert.match(script, /className="gd-cyberdeck-tabs"/);
  assert.match(script, /className="gd-cyberdeck-windowbar"/);
  assert.match(script, /classList\.add\("gd-cyberdeck-main"\)/);
  assert.match(script, /main:not\(#vha-manuscript\)/);
  assert.match(script, /filter\(main=>!main\.closest\("#scorecardHud"\)\)/);
  assert.match(styles, /\.gd-cyberdeck-tabs\s*\{/);
  assert.match(styles, /\.gd-cyberdeck-windowbar\s*\{/);
  assert.doesNotMatch(styles, /body\.gd-cyberdeck\s+main\s*\{/);
});

test('Cyberdeck preserves route-owned content and protects the active Crystal overlay', () => {
  const script = read('shared/cyberdeck.js');
  const styles = read('shared/cyberdeck.css');
  assert.match(script, /main\.before\(bar\)/);
  assert.match(script, /main\.prepend\(panel\)/);
  assert.match(styles, /@media\(max-width:900px\)/);
  assert.match(styles, /@media\(max-width:640px\)/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
  assert.match(styles, /--deck-acid:#EFF000/);
  assert.match(styles, /--deck-space:8px/);
  assert.match(styles, /\.gd-cyberdeck-app-grid\{display:grid;grid-template-columns:repeat\(5,minmax\(0,1fr\)\);gap:16px\}/);
  assert.match(styles, /\.gd-cyberdeck-hud\{\s*position:fixed;z-index:900/);
  assert.match(styles, /body\.vha-crystal-open \.gd-cyberdeck-rail\{display:none\}/);
});

test('homepage application directory retains ten established destinations', () => {
  const script = read('shared/cyberdeck.js');
  const appList = script.match(/const apps=\[([\s\S]*?)\n   \];/);
  assert.ok(appList, 'homepage app directory exists');
  assert.equal((appList[1].match(/\["[A-Z]+",/g) || []).length, 10);
  for (const route of ['green-dream/','transmissions/','human-archive/','signals/','self-integration-map/','poetry-scorecard/','cv/','secure-your-soul/','capitalism-exe/','cms/']) {
    assert.ok(appList[1].includes(route), 'missing application route: ' + route);
  }
});
