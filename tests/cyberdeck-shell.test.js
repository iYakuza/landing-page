'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('shared Cyberdeck bootstrap loads the current shell once', () => {
  const bootstrap = read('game-ui.js');
  assert.match(bootstrap, /shared\/cyberdeck\.js\?v=20261229-parent-child-v1/);
  assert.match(read('shared/cyberdeck.js'), /__gdCyberdeckMounted/);
  const presentation = read('presentation/index.html');
  assert.ok(presentation.includes('cyberdeck.js?v=20261229-parent-child-v1'));
  assert.ok(presentation.includes('cyberdeck.css?v=20261229-cyberdeck-v2'));
});

test('all standalone routes load the same cache-busted Cyberdeck assets', () => {
  const routes = ['404.html','cms/index.html','cms/media.html','cv/index.html','capitalism-exe/index.html','self-integration-map/index.html','green-dream/guest-notes/architecture-of-harm/index.html','crystal-lab/index.html','crystal-lab/cinematic/index.html','crystal-lab/faceted/index.html','crystal-lab/universe/index.html'];
  for (const route of routes) {
    assert.ok(read(route).includes('cyberdeck.js?v=20261229-parent-child-v1'), 'stale Cyberdeck script in ' + route);
  }
  for (const route of ['capitalism-exe/index.html','self-integration-map/index.html']) {
    assert.ok(read(route).includes('cyberdeck.css?v=20261229-cyberdeck-v2'), 'stale Cyberdeck stylesheet in ' + route);
  }
  assert.match(read('shared/crystal/crystal-loader.js'), /cyberdeck\.js", "20261229-parent-child-v1"/);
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


test('the Parent Style and exactly one Child Style cover every public route', () => {
  const script = read('shared/cyberdeck.js');
  const parent = read('shared/design/parent.css');
  const children = read('shared/design/children.css');
  const match = script.match(/const routeStyles=(\[[\s\S]*?\]);/);
  assert.ok(match, 'route Child Style registry exists');
  const routes = JSON.parse(match[1]);
  const expected = [
    '/', '/404.html', '/green-dream', '/explore', '/human-archive', '/signals', '/transmissions',
    '/transmissions/the-awakening', '/transmissions/the-descent', '/transmissions/the-reconnection',
    '/transmissions/the-transformation', '/transmissions/the-return', '/cv', '/poetry-scorecard',
    '/self-integration-map', '/presentation', '/secure-your-soul', '/capitalism-exe', '/cms',
    '/cms/media.html', '/crystal-lab', '/crystal-lab/cinematic', '/crystal-lab/faceted',
    '/crystal-lab/universe', '/green-dream/guest-notes',
    '/green-dream/guest-notes/architecture-of-harm',
    '/green-dream/guest-notes/integration-without-assimilation',
    '/green-dream/guest-notes/revision-history',
    '/green-dream/guest-notes/ethical-coexistence-initiative',
    '/green-dream/guest-notes/ethical-coexistence-initiative/ro',
    '/green-dream/guest-notes/ethical-coexistence-initiative/first-year-plan',
    '/green-dream/guest-notes/ethical-coexistence-initiative/foundations/ethical-framework',
    '/green-dream/guest-notes/ethical-coexistence-initiative/foundations/ethical-framework/ro',
    '/green-dream/guest-notes/ethical-coexistence-initiative/governance-and-accountability',
    '/green-dream/guest-notes/ethical-coexistence-initiative/governance-and-first-year-plan',
    '/green-dream/guest-notes/ethical-coexistence-initiative/implementation-blueprint',
    '/green-dream/guest-notes/ethical-framework',
    '/green-dream/guest-notes/ethical-framework/ro'
  ];
  assert.deepEqual(routes.map(route => route.path).sort(), expected.sort());
  assert.equal(new Set(routes.map(route => route.id)).size, routes.length, 'Child Style IDs are unique');
  assert.deepEqual(routes.filter(route => route.computer).map(route => route.path), ['/']);
  for (const route of routes) {
    assert.ok(children.includes('data-gd-child-style="' + route.id + '"'), 'missing Child Style: ' + route.id);
    const file = route.path === '/' ? 'index.html' : route.path === '/404.html' ? '404.html' : route.path.endsWith('.html') ? route.path.slice(1) : route.path.slice(1) + '/index.html';
    const html = read(file);
    assert.ok(html.includes('game-ui.js') || html.includes('shared/cyberdeck.js'), 'route does not load the Parent/Child design bootstrap: ' + route.path);
  }
  assert.match(script, /dataset\.gdChildStyle=routeStyle\.id/);
  assert.match(script, /addStylesheet\("parent"/);
  assert.match(script, /addStylesheet\("children"/);
  assert.match(script, /link\[href\*="cyberdeck\.css"\]/);
  assert.match(parent, /--gd-accent:#EFF000/);
  assert.match(parent, /prefers-reduced-motion:reduce/);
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
