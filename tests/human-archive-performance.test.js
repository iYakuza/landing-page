'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '..', 'human-archive', 'archive.js'), 'utf8');

test('Human Archive does not parse every record body during the initial unfiltered render', () => {
  const filter = source.match(/const filtered=records\.filter\(r=>\((?:.|\\n)*?\);/);
  assert.ok(filter, 'archive record filter should remain present');
  const expression = filter[0];
  assert.ok(expression.indexOf('!query||') < expression.indexOf('searchableBody(r)'),
    'an empty search query must short-circuit before parsing record HTML');
  assert.ok(expression.indexOf('].some(') < expression.indexOf('searchableBody(r)'),
    'metadata matches should be checked before parsing record HTML');
});

test('Human Archive revalidates its large static JSON instead of bypassing the browser cache', () => {
  const fetcher = source.match(/async function fetchArchiveJson\([\s\S]*?\n }/);
  assert.ok(fetcher, 'archive JSON loader should remain present');
  assert.match(fetcher[0], /cache:'no-cache'/);
  assert.doesNotMatch(fetcher[0], /cache:'no-store'/);
});
