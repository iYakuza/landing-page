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
test('universe prototype is isolated, unlisted and self-hosted',()=>{
  assert.match(page,/name="robots" content="noindex,nofollow"/);
  assert.match(page,/Content-Security-Policy/);
  assert.match(page,/universe\.css/);
  assert.match(page,/universe\.js/);
  assert.doesNotMatch(sitemap,/crystal-lab\/universe/);
  assert.equal(page.includes('https://'),false);
  assert.equal(page.includes('http://'),false);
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
test('the scene reads every public sitemap route as a destination',()=>{
  assert.match(scene,/fetch\(BASE\+"sitemap\.xml"/);
  assert.match(scene,/querySelectorAll\("url > loc"\)/);
  assert.match(scene,/function positionFor/);
  assert.match(scene,/DESTINATIONS/);
  assert.equal((sitemap.match(/<url>/g)||[]).length,13,'the current public sitemap contains 13 destinations');
  assert.equal(sitemap.includes("/cms/"),false);
});
test('orbit, zoom, selection, accessible navigation and reduced motion are present',()=>{
  for(const pattern of [/pointerdown/,/pointermove/,/wheel/,/function select\(/,/accessible-destinations/,/prefers-reduced-motion/,/visibilitychange/,/reset-view/])assert.match(page+style+scene,pattern);
});
