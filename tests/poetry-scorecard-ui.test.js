"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/index.html"),"utf8");
const hudCss=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/hud.css"),"utf8");
const hudJs=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/hud.js"),"utf8");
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
test("Poetry Scorecard uses a viewport-locked HUD without changing evaluator behavior",()=>{
 assert.match(html,/poetry-scorecard\/hud\.css/);
 assert.match(html,/poetry-scorecard\/hud\.js/);
 assert.match(hudCss,/overflow:hidden!important/);
 assert.match(hudCss,/height:100dvh/);
 assert.match(hudJs,/definitions=\[\["draft"/);
 assert.match(hudJs,/dataset\.analysisPanel/);\n assert.match(hudJs,/function addPager/);\n assert.match(hudJs,/addPager\(document\.querySelector\("#lineanalysis"\)/);
 assert.match(hudJs,/workbenchAnchor\.append\(workbench\)/);
 assert.match(hudJs,/\["reader","06","Reader assessment"\]/);
 assert.match(hudJs,/closest\("section\.panel"\)/);
 assert.doesNotMatch(hudJs,/PoetryScorecardCore|VerseEvaluator/); // evaluator remains independent
});
