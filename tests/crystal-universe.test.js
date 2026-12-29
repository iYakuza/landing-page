'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const page=read('crystal-lab/universe/index.html');
const style=read('crystal-lab/universe/universe.css');
const scene=read('crystal-lab/universe/universe.js');
const sitemap=read('sitemap.xml');
const routeConfig=read('shared/storybook/routes.js');
const crystalRoutes=read('shared/crystal/tools/constellation.js');
const starPatterns=read('shared/crystal/tools/star-patterns.js');
const scorecard=read('poetry-scorecard/index.html');

test('universe remains isolated, unlisted and self-hosted',()=>{
  assert.match(page,/name="robots" content="noindex,nofollow"/);
  assert.match(page,/Content-Security-Policy/);
  assert.match(page,/shared\/storybook\/routes\.js/);
  assert.match(page,/universe\.css/);
  assert.match(page,/universe\.js/);
  assert.doesNotMatch(sitemap,/crystal-lab\/universe/);
  assert.equal(page.includes('https://'),false);
  assert.equal(page.includes('http://'),false);
});

test('universe carries the official Green Dream visual identity',()=>{
  assert.match(page,/assets\/va-logo-green-dream\.svg/);
  assert.match(page,/KNOW YOURSELF TO BE YOURSELF/);
  assert.match(style,/#EFF000/i);
  assert.match(style,/"Avenir Next","Segoe UI",Arial,sans-serif/);
  assert.match(style,/\.wordmark-logo/);
  assert.match(scene,/vec4\(\.58,\.59,\.12,uAlpha\)/);
});

test('universe uses native WebGL and no third-party runtime code',()=>{
  assert.match(scene,/getContext\("webgl"/);
  assert.match(scene,/createShader/);
  assert.match(scene,/createProgram/);
  assert.match(scene,/drawArrays\(gl\.POINTS/);
  assert.doesNotMatch(scene,/https?:\/\//);
  assert.doesNotMatch(scene,/from\s+["']three/);
  assert.doesNotMatch(scene,/gsap|p5\.js|three\.js/i);
});

test('the scene reads public sitemap routes and canonical hierarchy metadata',()=>{
  assert.match(scene,/fetch\(BASE\+"sitemap\.xml"/);
  assert.match(scene,/querySelectorAll|url > loc/);
  assert.match(scene,/VAH_PUBLIC_ROUTE_CONFIG/);
  assert.match(scene,/group==="movement"/);
  assert.match(routeConfig,/group:'movement'/);
  assert.equal((sitemap.match(/<url>/g)||[]).length,15,'the current public sitemap contains 15 destinations');
  assert.match(sitemap,/poetry-scorecard/);
  assert.equal(sitemap.includes("/cms/"),false);
});


test('Poetry Scorecard is a first-class public Crystal destination',()=>{
  assert.match(scorecard,/game-ui\.css\?v=20261118-shared-layout-3/);
  assert.match(scorecard,/game-ui\.js\?v=20261215-old-school-choice-1/);
  assert.match(scorecard,/rel="canonical" href="https:\/\/iyakuza\.github\.io\/landing-page\/poetry-scorecard\/"/);
  assert.match(crystalRoutes,/\["POETRY SCORECARD","POETIC ANALYSIS","\/landing-page\/poetry-scorecard\/","poetry","main"\]/);
  assert.match(crystalRoutes,/poetry:\[84,88\]/);
  assert.match(crystalRoutes,/main:\[[^\]]*"cv","poetry"\]/);
  assert.doesNotMatch(routeConfig,/poetry-scorecard/,'the scorecard is a utility, not a Storybook chapter');
  assert.match(starPatterns,/node\.dataset\.node !== "poetry"/);
  const patternLines=starPatterns.split('\n').filter(line=>/^\s*"(orion|ursa-major|cassiopeia|cygnus|scorpius|hello-smile|heart-signal|north-star|after-hours|waveform)":/.test(line));
  assert.equal(patternLines.length,10);
  for(const line of patternLines)assert.equal((line.match(/\[\d+,\d+\]/g)||[]).length,12,'existing constellation presets must retain their original 12 stars');
});

test('selectable constellation presets and cinematic camera sequences are available',()=>{
  for(const name of ['ursa','scorpius','heart','dream'])assert.match(scene,new RegExp(name+':\\{points:'));
  assert.match(page,/id="constellation-select"/);
  assert.match(page,/id="tour-view"/);
  assert.match(scene,/function focusPage\(/);
  assert.match(scene,/function startTour\(/);
  assert.match(scene,/function updateTour\(/);
  assert.match(scene,/function flyCamera\(/);
  assert.match(scene,/function updateFlight\(/);
});

test('main pages form a sequential route and subpages remain attached to their parent',()=>{
  assert.match(scene,/for\(let i=0;i<main\.length-1;i\+\+\)strong\.push\(\.\.\.main\[i\]\.position,\.\.\.main\[i\+1\]\.position\)/);
  assert.match(scene,/pages\.filter\(p=>p\.group==="child"\)/);
  assert.match(scene,/journeyStep/);
  assert.match(scene,/function drawJourney\(/);
  assert.match(scene,/journeyBuffer/);
  assert.match(scene,/drawLines\(strongBuffer/);
  assert.match(scene,/drawLines\(weakBuffer/);
  assert.match(scene,/\.88\)/);
  assert.match(scene,/\.2\)/);
  assert.match(style,/\.star-node\.is-main/);
  assert.match(style,/\.star-node\.is-child/);
});

test('orbit, zoom, accessible navigation and reduced motion remain supported',()=>{
  for(const pattern of [/pointerdown/,/pointermove/,/wheel/,/function select\(/,/accessible-destinations/,/prefers-reduced-motion/,/visibilitychange/,/reset-view/,/id="zoom-in"/,/id="zoom-out"/,/function zoomBy\(/,/const activePointers=new Map\(\)/,/activePointers\.size>=2/,/pinchDistance\/nextDistance/,/pointercancel/])assert.match(page+style+scene,pattern);
  assert.match(style,/#sky\{[^}]*touch-action:none/);
});
