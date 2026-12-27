"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const html=fs.readFileSync(path.join(root,"poetry-scorecard/index.html"),"utf8");
const css=fs.readFileSync(path.join(root,"poetry-scorecard/hud.css"),"utf8");
const hudJs=fs.readFileSync(path.join(root,"poetry-scorecard/hud.js"),"utf8");
const workflow=fs.readFileSync(path.join(root,".github/workflows/deploy-pages.yml"),"utf8");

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

test("The six literary passages are navigable from the map and the workspace rail",()=>{
 assert.match(html,/<aside class="poem-journey" id="poemJourney"/);
 for(const [view,label] of [["draft","The Seed"],["analysis","The Excavation"],["profile","The Voice"],["versions","The Layers"],["editorial","Transformation"],["reader","Reflection"]]){
  assert.match(html,new RegExp('class="journey-node[^"]*"[^>]*data-view="'+view+'"'));
  assert.ok(html.includes(label));
 }
 assert.match(html,/id="journeyArtifactTitle"/);
 assert.match(html,/id="journeyArtifactMeta"/);
 assert.match(html,/id="journeyArtifactExcerpt"/);
 assert.match(html,/id="journeyCurrentPassage"/);
 assert.match(html,/id="journeyPassageNote"/);
 assert.match(hudJs,/const passageNotes=/);
 assert.match(hudJs,/journeyNodes\.forEach\(button=>button\.addEventListener/);
 assert.match(hudJs,/function syncJourneyArtifact\(\)/);
 assert.match(hudJs,/journeyCurrentPassage/);
 assert.match(hudJs,/scorecard:navigate/);
});

test("The Scorecard uses native HTML and decorative SVG, with no canvas or WebGL Nexus",()=>{
 assert.doesNotMatch(html,/<canvas\b/i);
 assert.doesNotMatch(html,/world\.js/);
 assert.doesNotMatch(html,/scorecardSpatialMode/);
 assert.doesNotMatch(css,/scorecard-hud-canvas|\.world-canvas|\.world-instructions/);
 assert.doesNotMatch(hudJs,/getContext\(|requestAnimationFrame|canvas/i);
 assert.match(css,/\.poem-journey\{position:fixed;inset:0 0 0 50vw/);
 assert.match(css,/\.journey-route/);
 assert.match(css,/\.journey-node\[aria-pressed=true\]/);
 assert.match(css,/@media\(max-width:1100px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/#scorecardHud\{[\s\S]*?pointer-events:auto/);
});

test("HUD navigation, diagnostics grouping, paging and local readouts remain wired",()=>{
 assert.match(hudJs,/definitions=\[\["draft"/);
 assert.match(hudJs,/function activate\(key\)/);
 assert.match(hudJs,/dataset\.analysisPanel/);
 assert.match(hudJs,/function addPager/);
 assert.match(hudJs,/addPager\(document\.querySelector\("#lineanalysis"\)/);
 assert.match(hudJs,/hudWordSignal/);
 assert.match(hudJs,/matchMedia\("\(max-width:1100px\)"\)/);
 assert.match(hudJs,/document\.documentElement\.classList\.add\("scorecard-hud-ready"\)/);
});

test("GitHub Pages checks the narrative Scorecard assets after deployment",()=>{
 for(const marker of ["hud.css?v=20261227-poem-journey-3","hud.js?v=20261227-poem-journey-3"]){
  assert.ok(html.includes(marker));
  assert.ok(workflow.includes(marker));
 }
 assert.match(workflow,/poetry-scorecard\/index\.html/);
 assert.ok(workflow.includes("POEM JOURNEY — semantic HTML/SVG cartography; no canvas or WebGL surface."));
 assert.match(workflow,/id="poemJourney"/);
});
