'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('Living Constellation is a registered public route with a dedicated Child Style', () => {
  const page = read('explore/index.html');
  const bootstrap = read('shared/cyberdeck.js');
  const children = read('shared/design/children.css');
  assert.match(bootstrap, /"path":"\/explore","id":"living-constellation","family":"spatial","computer":false/);
  assert.match(children, /data-gd-child-style="living-constellation"/);
  assert.match(page, /game-ui\.js/);
  assert.match(page, /canonical" href="https:\/\/iyakuza\.github\.io\/landing-page\/explore\//);
});

test('The spatial field uses the existing vendored Three.js module and eight real destinations', () => {
  const page = read('explore/index.html');
  const renderer = read('explore/constellation.js');
  assert.match(page, /type="module" src="constellation\.js/);
  assert.match(renderer, /\.\.\/poetry-scorecard\/vendor\/three\.module\.js/);
  assert.equal((renderer.match(/\{id:"(?:world|archive|transmissions|signals|scorecard|atlas|dialogue|manuscript)"/g) || []).length, 8);
  for (const route of ['/green-dream/','/human-archive/','/transmissions/','/signals/','/poetry-scorecard/','/self-integration-map/','/green-dream/guest-notes/','/presentation/']) {
    assert.ok(renderer.includes(route), 'missing destination: ' + route);
  }
});

test('The field provides direct controls, search, filters, a directory and reduced-motion behavior', () => {
  const page = read('explore/index.html');
  const renderer = read('explore/constellation.js');
  const styles = read('explore/explore.css');
  for (const id of ['map-reset','map-zoom-out','map-zoom-in','destination-search','destination-grid']) assert.ok(page.includes('id="' + id + '"'));
  assert.match(renderer, /pointerdown/);
  assert.match(renderer, /intersectObjects/);
  assert.match(renderer, /function filterDestinations/);
  assert.match(styles, /prefers-reduced-motion:reduce/);
});
