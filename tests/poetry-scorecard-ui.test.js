"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../poetry-scorecard/index.html"),"utf8");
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
