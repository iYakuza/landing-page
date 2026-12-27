"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/index.html"),"utf8");
const hudCss=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/hud.css"),"utf8");
const hudJs=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/hud.js"),"utf8");
const deployWorkflow=fs.readFileSync(path.join(__dirname,"../.github/workflows/deploy-pages.yml"),"utf8");
const threeCore=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/vendor/three.core.js"),"utf8");
test("Poetry Scorecard keeps the existing live evaluator and loads the unified literary layer",()=>{
 assert.match(html,/function run\(\)/);
 assert.match(html,/MATTR lexical diversity/);
 assert.match(html,/id="poem"/);
 assert.match(html,/id="verseWorkbench"/);
 assert.match(html,/verse-evaluator\.js/);
 assert.match(html,/window\.PoetryScorecardCore=/);
});
test("the unified layer keeps a single fixed eight-axis radar and local-only archive",()=>{
 assert.match(html,/id="verseRadar"/);
 assert.match(html,/id="verseArchiveList"/);
 assert.match(html,/not uploaded or synchronised/i);
 assert.match(html,/id="verseCompare"/);
 assert.match(html,/id="versePreviewProposal"/);
});
test("Poetry Scorecard uses a responsive HUD without changing evaluator behavior",()=>{
 assert.match(html,/poetry-scorecard\/hud\.css/);
 assert.match(html,/poetry-scorecard\/hud\.js/);
 assert.match(html,/<html lang="en" class="scorecard-hud-pending">/);
 assert.match(hudCss,/html\.scorecard-hud-pending body>main\.wrap,html\.scorecard-hud-pending body>#verseWorkbench\{visibility:hidden!important\}/);
 assert.match(hudJs,/classList\.remove\("scorecard-hud-pending"\)/);
 assert.match(hudCss,/html\.scorecard-hud-ready,html\.scorecard-hud-ready body\{height:100%;min-height:0;overflow:hidden!important\}/);
 assert.doesNotMatch(hudCss,/html,body\{[^}]*overflow:hidden!important/);
 assert.match(hudJs,/document\.documentElement\.classList\.add\("scorecard-hud-ready"\)/);
 assert.match(hudCss,/height:100dvh/);
 assert.match(hudCss,/#scorecardHud\{[\s\S]*?position:fixed;[\s\S]*?inset:0;/);
 assert.match(hudCss,/body\.vha-game-interface #scorecardHud>\.hud-top\{display:flex!important\}/);
 assert.doesNotMatch(hudCss,/\.hud-main\{[^}]*height:100%;/);
 assert.match(hudCss,/@media\(max-width:620px\)[\s\S]*?position:relative;[\s\S]*?height:auto/);

 assert.doesNotMatch(hudCss,/@media\(max-width:(1050|900|560)px\)/);
 assert.equal((hudCss.match(/@media\(max-width:/g)||[]).length,5);
 assert.match(hudCss,/\.hud-pane>\.panel>\*\{pointer-events:auto\}/);
 assert.match(hudCss,/\.hud-pane>\.panel\{height:100%;min-height:0;overflow:auto/);
 assert.match(hudCss,/@media\(max-width:1100px\)[\s\S]*?\.hud-rail\{display:none\}/);
 assert.match(hudCss,/@media\(max-width:1100px\)[\s\S]*?grid-template-rows:auto minmax\(0,1fr\)/);
 assert.doesNotMatch(hudCss,/\.hud-main\{[^}]*grid-template-rows:minmax\(0,1fr\)/);
 assert.doesNotMatch(hudCss,/\.hud-nav,\.hud-stage,\.hud-rail\{height:100%;/);
 assert.match(hudCss,/@media\(max-width:760px\)[\s\S]*?grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(hudCss,/@media\(max-width:620px\)[\s\S]*?overflow-y:auto!important/);
 assert.match(hudCss,/@media\(max-height:700px\) and \(min-width:761px\)/);


 assert.match(hudJs,/definitions=\[\["draft"/);
 assert.match(hudJs,/dataset\.analysisPanel/);
 assert.match(hudJs,/function addPager/);
 assert.match(hudJs,/addPager\(document\.querySelector\("#lineanalysis"\)/);
 assert.match(hudJs,/workbenchAnchor\.append\(workbench\)/);
 assert.match(hudJs,/const workbench=document\.getElementById\("verseWorkbench"\)/);
 assert.match(hudJs,/\["reader","06","Reader assessment"\]/);
 assert.match(hudJs,/closest\("section\.panel"\)/);
 assert.doesNotMatch(hudJs,/PoetryScorecardCore|VerseEvaluator/); // evaluator remains independent
});
test("the immersive world is locally hosted, XR-capable, and keeps the evaluator independent",()=>{
 const world=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/world.js"),"utf8");
 assert.match(html,/type="module" src="\/landing-page\/poetry-scorecard\/world\.js/);
 assert.match(html,/hud\.css\?v=20261227-desktop-grid-sizing-1/);
 assert.match(world,/from "\.\/vendor\/three\.module\.js"/);
 assert.match(world,/renderer\.xr\.enabled = true/);
 assert.match(world,/camera\.position\.set\(0, 0, 0\)/);
 assert.match(world,/camera\.position\.copy\(desktopCameraPosition\)/);
 assert.match(world,/requestSession\("immersive-vr"/);
 assert.match(world,/dom-overlay/);
 assert.match(world,/scorecard:navigate/);
 assert.match(world,/prefers-reduced-motion/);
 assert.match(world,/function syncRenderLoop\(\)/);
 assert.doesNotMatch(world,/https?:\/\//);
 assert.match(hudJs,/hud-main/);
 assert.match(hudJs,/hudSpatialState/);
 assert.ok(hudJs.indexOf("const spatialButton")<hudJs.indexOf("top.append(brand,sub,spatialButton,toolbar)"));
 assert.match(hudJs,/scorecard:navigate/);
 assert.match(hudJs,/setAttribute\("role","tablist"\)/);
 assert.match(hudJs,/setAttribute\("role","tabpanel"\)/);
 assert.match(hudJs,/nav\.addEventListener\("keydown"/);
 assert.match(world,/scorecard:workspace/);
 assert.match(world,/const skyline = new THREE\.Group\(\)/);
 assert.match(hudJs,/updateNavOrientation/);
 assert.doesNotMatch(hudJs,/let target=current/);
 const uuidStart=threeCore.indexOf("function generateUUID()");
 const uuidEnd=threeCore.indexOf("\n}",uuidStart)+2;
 const uuidBody=threeCore.slice(uuidStart,uuidEnd);
 assert.match(uuidBody,/crypto\.getRandomValues\( uuidWords \)/);
 assert.doesNotMatch(uuidBody,/Math\.random/);
});
test("GitHub Pages preflight and post-deploy smoke checks include Poetry Scorecard",()=>{
 assert.match(deployWorkflow,/poetry-scorecard\/index\.html/);
 assert.match(deployWorkflow,/for route in "" human-archive\/ poetry-scorecard\//);
});