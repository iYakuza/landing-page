"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/index.html"),"utf8");
const hudCss=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/hud.css"),"utf8");
const gameUiCss=fs.readFileSync(path.join(__dirname,"../game-ui.css"),"utf8");
const hudJs=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/hud.js"),"utf8");
const deployWorkflow=fs.readFileSync(path.join(__dirname,"../.github/workflows/deploy-pages.yml"),"utf8");
const threeCore=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/vendor/three.core.js"),"utf8");
test("Poetry Scorecard keeps the existing live evaluator and loads the unified literary layer",()=>{
 assert.match(html,/function run\(\)/);
 assert.match(html,/MATTR lexical diversity/);
 assert.match(html,/id="poem"/);
assert.match(html,/class="panel verse-workbench"/);
 assert.match(html,/id="verseWorkbench"/);
 assert.ok(html.indexOf('id="hud-pane-reader"')<html.indexOf("<script>"));
 assert.ok(html.indexOf('id="poem"')<html.indexOf("<script>"));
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
 assert.match(html,/<html lang="en">/);
 assert.match(html,/<div id="scorecardHud">[\s\S]*?<main class="hud-main">[\s\S]*?<nav class="hud-nav"/);
 assert.equal((html.match(/id="hud-pane-(draft|analysis|profile|versions|editorial|reader)"/g)||[]).length,6);
assert.doesNotMatch(html,/scorecardSource|scorecardWorkbenchSource|scorecardToolbarSlot/);
 assert.ok(hudCss.includes("Scorecard left workspace is statically mounted"));
 assert.doesNotMatch(hudJs,/scorecard-hud-pending/);
 assert.match(html,/<canvas id="scorecardHudCanvas" class="scorecard-hud-canvas" aria-hidden="true"><\/canvas>/);
 assert.match(hudJs,/getContext\("2d"/);
 assert.match(hudJs,/scorecard-canvas-active/);
 assert.doesNotMatch(hudJs,/drawCanvasFrame|canvasBounds/);
 assert.match(hudJs,/canvasResizeObserver\?\.observe\(hud\)/);
 assert.match(hudJs,/function drawCanvasHud\(/);
 assert.match(hudJs,/new ResizeObserver\(scheduleCanvasDraw\)/);
 assert.match(hudCss,/\.scorecard-hud-canvas\{/);
 assert.match(hudCss,/\.scorecard-hud-canvas\{[^}]*height:100%/);
 assert.doesNotMatch(hudCss,/scorecard-canvas-active \.hud-pane>\.panel\{background:transparent!important/);
 assert.match(hudCss,/html\.scorecard-hud-ready,html\.scorecard-hud-ready body\{height:100%;min-height:0;overflow:hidden!important\}/);
 assert.doesNotMatch(hudCss,/html,body\{[^}]*overflow:hidden!important/);
 assert.match(hudJs,/document\.documentElement\.classList\.add\("scorecard-hud-ready"\)/);
 assert.match(hudCss,/height:100dvh/);
 assert.ok(hudCss.includes("inset:0 auto 0 0;\n    width:50vw;\n    max-width:50vw;\n    height:auto;"));
 assert.ok(hudCss.includes("grid-template-rows:62px minmax(0,1fr);"));
 assert.ok(!hudCss.includes(".hud-main{\n  display:grid;\n  flex:1 1 0;"));
 assert.match(hudCss,/#scorecardHud\{[\s\S]*?position:fixed;[\s\S]*?inset:0;/);
 assert.ok(hudCss.includes("body.vha-game-interface #scorecardHud>.hud-top{display:flex!important;}"));
 assert.ok(gameUiCss.includes("body.vha-game-interface :is(header,.masthead,.mast,.ha-nav,.gd-nav,.toplinks,.vha-main-nav){display:none!important}"));
 assert.match(hudCss,/#scorecardHud\{[^}]*display:grid;grid-template-rows:62px minmax\(0,1fr\)/);
 assert.match(hudCss,/\.hud-top\{display:flex;min-height:0/);
 assert.match(hudCss,/\.hud-main\{[\s\S]*?display:grid;[\s\S]*?min-height:0;[\s\S]*?height:auto;/);
 assert.doesNotMatch(html,/<footer\b|hud-footer/);
 assert.doesNotMatch(hudCss,/hud-footer/);
 assert.match(hudCss,/@media\(max-width:620px\)[\s\S]*?grid-template-rows:auto auto/);
 assert.match(hudCss,/#scorecardHud\{[^}]*grid-template-rows:62px minmax\(0,1fr\)/);
 assert.doesNotMatch(hudCss,/\.hud-main\{[^}]*height:100%;/);
 assert.match(hudCss,/@media\(max-width:620px\)[\s\S]*?position:relative;[\s\S]*?height:auto/);

 assert.doesNotMatch(hudCss,/@media\\(max-width:(1050|560)px\\)/);
 assert.equal((hudCss.match(/@media\(max-width:/g)||[]).length,6);
 assert.match(hudCss,/\.hud-pane>\.panel>\*\{pointer-events:auto\}/);
 assert.match(hudCss,/\.hud-pane>\.panel\{height:100%;min-height:0;overflow:auto/);
 assert.match(hudCss,/@media\(max-width:900px\)[\s\S]*?\.hud-rail\{display:none\}/);
 assert.match(hudCss,/@media\(max-width:900px\)[\s\S]*?grid-template-rows:auto minmax\(0,1fr\)/);
 assert.ok(hudCss.includes("@media (min-width:901px)"));
 assert.ok(hudCss.includes("width:50vw"));
 assert.ok(hudCss.includes("inset:0 0 0 50vw"));
 assert.match(hudCss,/\.hud-pane \.verse-radar-layout\{height:auto;grid-template-columns:minmax\(0,1fr\)/);
 assert.match(hudCss,/\.hud-pane \.verse-columns\{height:auto;grid-template-columns:minmax\(0,1fr\)/);
 assert.match(hudCss,/\.hud-pane\[data-pane="draft"\]>.panel\{display:flex;flex-direction:column/);
 assert.match(hudCss,/\.hud-pane\[data-pane="draft"\] \.editor-shell\{flex:0 0 auto;width:100%;height:clamp/);
 assert.match(hudCss,/\.hud-pane\[data-pane="analysis"\] \.tiles\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(hudCss,/\.hud-pane\{height:100%;min-height:0;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable\}/);

 assert.doesNotMatch(hudCss,/\.hud-nav,\.hud-stage,\.hud-rail\{height:100%;/);
 assert.match(hudCss,/@media\(max-width:760px\)[\s\S]*?grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/);
 assert.match(hudCss,/@media\(max-width:620px\)[\s\S]*?overflow-y:auto!important/);
 assert.match(hudCss,/@media\(max-height:700px\) and \(min-width:761px\)/);


 assert.match(hudJs,/definitions=\[\["draft"/);
 assert.match(hudJs,/dataset\.analysisPanel/);
 assert.match(hudJs,/function addPager/);
 assert.match(hudJs,/addPager\(document\.querySelector\("#lineanalysis"\)/);
assert.doesNotMatch(hudJs,/workbenchAnchor|append\(workbench\)|scorecardSource/);
 assert.doesNotMatch(hudJs,/main\.replaceWith\(hud\)/);
assert.match(html,/id="hud-pane-draft"[^>]*>[\s\S]*?<section class="panel">/);
 assert.match(html,/id="hud-pane-analysis"[^>]*>[\s\S]*?<section class="panel">/);
 assert.match(html,/id="hud-pane-profile"[^>]*>[\s\S]*?class="panel verse-workbench"/);
 assert.match(html,/id="hud-pane-versions"[^>]*>[\s\S]*?<section class="panel">/);
 assert.match(html,/id="hud-pane-editorial"[^>]*>[\s\S]*?<section class="panel">/);
 assert.match(html,/id="hud-pane-reader"[^>]*>[\s\S]*?<section class="panel">/);
 assert.match(html,/id="hud-tab-reader"[^>]*>Reader assessment<\/button>/);
assert.match(hudJs,/querySelector\(":scope > \.panel"\)/);
 assert.doesNotMatch(hudJs,/PoetryScorecardCore|VerseEvaluator/); // evaluator remains independent
});
test("the immersive world is locally hosted, XR-capable, and keeps the evaluator independent",()=>{
 const world=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/world.js"),"utf8");
 const gameUiCss=fs.readFileSync(path.join(__dirname,"../game-ui.css"),"utf8");
 assert.match(html,/type="module" src="\/landing-page\/poetry-scorecard\/world\.js\?v=20261227-reference-header-fix-8/);
 assert.match(html,/hud\.css\?v=20261227-reference-header-fix-8/);
 assert.match(world,/from "\.\/vendor\/three\.module\.js"/);
 assert.match(world,/renderer\.xr\.enabled = true/);
 assert.match(world,/camera\.position\.set\(0, 0, 0\)/);
 assert.match(world,/const lookTarget = new THREE\.Vector3\(0, 0, 0\)/);
 assert.match(world,/const worldWidth = window\.innerWidth >= 901 \? window\.innerWidth \* 0\.5 : window\.innerWidth/);
 assert.match(world,/renderer\.setSize\(worldWidth, window\.innerHeight\)/);
 assert.doesNotMatch(world,/canvas\.addEventListener\("wheel"/);
 assert.match(world,/canvas\.addEventListener\("pointerdown"/);
 assert.match(world,/orbitYaw = THREE\.MathUtils\.clamp/);
 assert.match(world,/canvas\.addEventListener\("keydown"/);
 assert.match(world,/corePulse = 1/);
 assert.match(world,/world-instructions/);
 assert.match(world,/camera\.position\.copy\(desktopCameraPosition\)/);
 assert.match(world,/requestSession\("immersive-vr"/);
 assert.match(world,/dom-overlay/);
 assert.match(world,/scorecard:navigate/);
 assert.match(world,/prefers-reduced-motion/);
 assert.match(world,/function syncRenderLoop\(\)/);
 assert.doesNotMatch(world,/https?:\/\//);
assert.match(hudJs,/hud-pane-/);
 assert.match(html,/id="hudSpatialState"/);
assert.ok(html.indexOf("id=\"scorecardSpatialMode\"")<html.indexOf("class=\"toolbar hud-toolbar\""));
 assert.match(hudJs,/scorecard:navigate/);
 assert.match(html,/role="tablist"/);
 assert.equal((html.match(/role="tabpanel"/g)||[]).length,6);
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
 assert.match(deployWorkflow,/world\.js\?v=20261227-reference-header-fix-8/);
 assert.ok(deployWorkflow.includes("hud.css?v=20261227-reference-header-fix-8"));
 assert.ok(deployWorkflow.includes("hud.js?v=20261227-reference-header-fix-8"));
 assert.ok(deployWorkflow.includes("Canvas HUD uses native DOM layout, controls and scroll containers."));
 assert.match(deployWorkflow,/for route in "" human-archive\/ poetry-scorecard\//);
});
test("canvas HUD keeps the native workspace interactive and scrollable",()=>{
 assert.match(hudCss,/#scorecardHud \.hud-pane,\s*#scorecardHud \.hud-pane > \.panel,\s*#scorecardHud \.hud-pane > \.panel > \*\{[\s\S]*?pointer-events:auto!important/);
 assert.match(hudCss,/#scorecardHud \.hud-pane\{[\s\S]*?overflow-y:auto/);
 assert.match(hudCss,/#scorecardHud \.hud-pane > \.panel\{[\s\S]*?height:auto;[\s\S]*?overflow:visible/);
 assert.match(hudCss,/@media \(max-width:620px\)[\s\S]*?#scorecardHud \.hud-pane > \.panel\{[\s\S]*?overflow:visible/);
 assert.match(html,/hud\.css\?v=20261227-reference-header-fix-8/);
});

test("Scorecard panel content uses one aligned flow with compact card groups",()=>{
 assert.match(hudCss,/#scorecardHud \.hud-pane > \.panel\{[\s\S]*?flex-direction:column;[\s\S]*?align-items:stretch;[\s\S]*?justify-content:flex-start;[\s\S]*?gap:10px/);
 assert.match(hudCss,/#scorecardHud \.hud-pane \.stats,[\s\S]*?#scorecardHud \.hud-pane \.verse-dimension-list\{[\s\S]*?align-content:start;[\s\S]*?align-items:stretch/);
 assert.match(hudCss,/#scorecardHud \.hud-pane \.verse-columns\{[\s\S]*?grid-template-columns:repeat\(auto-fit,minmax\(min\(100%,260px\),1fr\)\)/);
 assert.match(hudCss,/#scorecardHud \.hud-pane \.analysis-group\.is-active\{[\s\S]*?display:grid;[\s\S]*?align-content:start/);
});


test("Scorecard workspace is isolated from shared global main, nav and section layout rules",()=>{
 assert.match(hudCss,/#scorecardHud > \.hud-main\{[\s\S]*?max-width:none!important;[\s\S]*?margin:0!important;[\s\S]*?padding:0!important/);
 assert.match(hudCss,/#scorecardHud > \.hud-main > \.hud-nav\{[\s\S]*?position:relative!important;[\s\S]*?bottom:auto!important;[\s\S]*?width:auto!important;[\s\S]*?display:flex!important/);
 assert.match(hudCss,/#scorecardHud > \.hud-main > \.hud-stage\{[\s\S]*?height:100%!important;[\s\S]*?padding:8px!important/);
 assert.match(hudCss,/#scorecardHud \.hud-pane section\{\s*padding-block:0!important/);
 assert.match(hudCss,/#scorecardHud \.hud-pane > \.panel\{\s*margin:0!important;\s*padding:14px!important/);
 assert.match(html,/hud\.css\?v=20261227-reference-header-fix-8/);
});


test("compact Scorecard split-screen keeps all tabs contained and the active pane visible",()=>{
 assert.ok(hudCss.includes("#scorecardHud > .hud-main > .hud-nav{"));
 assert.ok(hudCss.includes("display:grid!important;"));
 assert.ok(hudCss.includes("grid-template-columns:repeat(3,minmax(0,1fr))!important;"));
 assert.ok(hudCss.includes("grid-template-rows:repeat(2,minmax(42px,auto))!important;"));
 assert.ok(hudCss.includes("#scorecardHud > .hud-main > .hud-nav > .hud-tab{"));
 assert.ok(hudCss.includes("width:auto!important;"));
 assert.ok(hudCss.includes("flex-direction:column!important;"));
 assert.ok(hudCss.includes("#scorecardHud > .hud-main > .hud-stage{"));
 assert.ok(hudCss.includes("grid-row:2!important;"));
 assert.ok(hudCss.includes("min-height:58svh!important;"));
 assert.ok(hudCss.includes("#scorecardHud .hud-pane.is-active{display:block!important}"));
 assert.ok(html.includes("hud.css?v=20261227-reference-header-fix-8"));
});


test("reference desktop composition keeps the masthead, vertical station rail, editor and Nexus in a half-screen split",()=>{
 const world=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/world.js"),"utf8");
 assert.ok(hudCss.includes("#scorecardHud>.hud-top{display:flex!important;}"));
 assert.ok(hudCss.includes("@media (min-width:901px){"));
 assert.ok(hudCss.includes("width:50vw;"));
 assert.ok(hudCss.includes("grid-template-rows:62px minmax(0,1fr);"));
 assert.ok(hudCss.includes("grid-template-columns:clamp(104px,10vw,138px) minmax(0,1fr);"));
 assert.ok(hudCss.includes("flex-direction:column;"));
 assert.ok(hudCss.includes(".hud-rail{display:none}"));
 assert.ok(world.includes("const worldWidth = window.innerWidth >= 901 ? window.innerWidth * 0.5 : window.innerWidth"));
 assert.ok(html.includes("hud.css?v=20261227-reference-header-fix-8"));
 assert.ok(html.includes("world.js?v=20261227-reference-header-fix-8"));
});
