"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const html=fs.readFileSync(path.join(root,"poetry-scorecard/index.html"),"utf8");
const css=fs.readFileSync(path.join(root,"poetry-scorecard/hud.css"),"utf8");
const hudJs=fs.readFileSync(path.join(root,"poetry-scorecard/hud.js"),"utf8");
const world=fs.readFileSync(path.join(root,"poetry-scorecard/world.js"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/deploy-pages.yml"),"utf8");
const threeCore=fs.readFileSync(path.join(root,"poetry-scorecard/vendor/three.core.js"),"utf8");

test("Scorecard preserves the live evaluator, editor, archive and all six workspaces",()=>{
 assert.match(html,/function run\(\)/);
 assert.match(html,/id="poem"/);
 assert.match(html,/id="verseWorkbench"/);
 assert.match(html,/id="verseRadar"/);
 assert.match(html,/id="verseArchiveList"/);
 assert.match(html,/id="verseCompare"/);
 assert.match(html,/id="versePreviewProposal"/);
 for(const id of ["draft","analysis","profile","versions","editorial","reader"]){
  assert.match(html,new RegExp('id="hud-pane-'+id+'"'));
  assert.match(html,new RegExp('id="hud-tab-'+id+'"'));
 }
 assert.equal((html.match(/role="tabpanel"/g)||[]).length,6);
 assert.match(html,/verse-evaluator\.js/);
 assert.match(html,/window\.PoetryScorecardCore=/);
 assert.match(html,/not uploaded or synchronised/i);
});

test("Scorecard uses one clean desktop shell matching the supplied split-screen reference",()=>{
 assert.match(html,/<div id="scorecardHud">[\s\S]*?<header class="hud-top">[\s\S]*?<main class="hud-main">[\s\S]*?<nav class="hud-nav"/);
 assert.match(html,/<canvas id="scorecardHudCanvas" class="scorecard-hud-canvas" aria-hidden="true"><\/canvas>/);
 assert.match(css,/#scorecardHud\{[\s\S]*?position:fixed;inset:0 auto 0 0;[\s\S]*?width:50vw;max-width:50vw/);
 assert.match(css,/#scorecardHud>\.hud-main\{[\s\S]*?grid-template-columns:116px minmax\(0,1fr\)/);
 assert.match(css,/#scorecardHud>\.hud-main>\.hud-nav\{[\s\S]*?flex-direction:column!important/);
 assert.match(css,/#scorecardHud>\.hud-main>\.hud-stage\{[\s\S]*?overflow:hidden/);
 assert.match(css,/\.hud-pane\.is-active\{display:block!important\}/);
 assert.match(css,/#scorecardHud \.hud-pane>\.panel\{[\s\S]*?min-height:100%/);
 assert.match(css,/#scorecardHud \.hud-pane\[data-pane="draft"\]>.panel\{display:flex;flex-direction:column/);
 assert.match(css,/#scorecardHud \.hud-pane \.editor-shell\{[\s\S]*?height:clamp/);
 assert.match(css,/#scorecardHud \.hud-pane \.stats[\s\S]*?grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(css,/#scorecardHud \.hud-rail\{display:none!important\}/);
 assert.match(css,/@media\(max-width:1100px\)[\s\S]*?grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.doesNotMatch(css,/Unified panel composition|Canvas HUD recovery|Compact split-screen HUD|One layout contract/);
 assert.equal((css.match(/#scorecardHud>\.hud-main\{/g)||[]).length,1);
 assert.equal((css.match(/#scorecardHud>\.hud-main>\.hud-nav\{/g)||[]).length,1);
 assert.equal((css.match(/#scorecardHud>\.hud-main>\.hud-stage\{/g)||[]).length,1);
});

test("Nexus remains interactive on the right half and shares the exact desktop breakpoint",()=>{
 assert.match(world,/from "\.\/vendor\/three\.module\.js"/);
 assert.match(world,/renderer\.xr\.enabled = true/);
 assert.match(world,/canvas\.addEventListener\("pointerdown"/);
 assert.match(world,/canvas\.addEventListener\("keydown"/);
 assert.match(world,/scorecard:navigate/);
 assert.match(world,/const worldWidth = window\.innerWidth >= 1101 \? window\.innerWidth \* 0\.5 : window\.innerWidth/);
 assert.match(css,/\.world-canvas\{position:fixed;inset:0 0 0 50vw/);
 assert.match(css,/@media\(max-width:1100px\)[\s\S]*?\.world-canvas\{inset:0;width:100%/);
 assert.match(world,/prefers-reduced-motion/);
 assert.match(world,/requestSession\("immersive-vr"/);
 assert.doesNotMatch(world,/https?:\/\//);
 const uuidStart=threeCore.indexOf("function generateUUID()");
 const uuidEnd=threeCore.indexOf("\n}",uuidStart)+2;
 assert.match(threeCore.slice(uuidStart,uuidEnd),/crypto\.getRandomValues\( uuidWords \)/);
 assert.doesNotMatch(threeCore.slice(uuidStart,uuidEnd),/Math\.random/);
});

test("HUD navigation, analysis grouping, paging and telemetry hooks remain wired",()=>{
 assert.match(hudJs,/definitions=\[\["draft"/);
 assert.match(hudJs,/function activate\(key\)/);
 assert.match(hudJs,/dataset\.analysisPanel/);
 assert.match(hudJs,/function addPager/);
 assert.match(hudJs,/addPager\(document\.querySelector\("#lineanalysis"\)/);
 assert.match(hudJs,/scorecard:navigate/);
 assert.match(hudJs,/hudWordSignal/);
 assert.match(hudJs,/matchMedia\("\(max-width:1100px\)"\)/);
 assert.match(hudJs,/document\.documentElement\.classList\.add\("scorecard-hud-ready"\)/);
 assert.match(hudJs,/canvasResizeObserver\?\.observe\(hud\)/);
});

test("GitHub Pages checks the rebuilt Scorecard assets after deployment",()=>{
 for(const marker of ["hud.css?v=20261227-clean-rebuild-9","hud.js?v=20261227-clean-rebuild-9","world.js?v=20261227-clean-rebuild-9"]){
  assert.ok(html.includes(marker));
  assert.ok(workflow.includes(marker));
 }
 assert.match(workflow,/poetry-scorecard\/index\.html/);
 assert.match(workflow,/for route in "" human-archive\/ poetry-scorecard\//);
 assert.ok(workflow.includes("Reference-matched Scorecard shell keeps the native editor and six workspaces in a two-column HUD."));
});
