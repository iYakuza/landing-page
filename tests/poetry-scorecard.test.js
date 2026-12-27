"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const evaluator=require("../poetry-scorecard/verse-evaluator.js");
test("the unified profile always has eight fixed 0-10 dimensions",()=>{
 const profile=evaluator.scoreProfile({words:["a","b","c","d"],lines:["a","b"],imageryHits:1,density:.5,mattr:.8,rhymes:1,alliteration:1,assonance:0},{metaphor:7,rhythm:6,coherence:8,originality:9,impact:4});
 assert.deepEqual(Object.keys(profile),["imagery","metaphor","rhythm","sonority","coherence","originality","impact","density"]);
 for(const value of Object.values(profile))assert.ok(value>=0&&value<=10);
 assert.equal(profile.metaphor,7);
 assert.equal(profile.rhythm,6);
});
test("machine indicators use existing metrics and reader ratings remain separate",()=>{
 const core={words:["a","b"],lines:["a","b"],imageryHits:1,density:.4,mattr:.6,rhymes:1,alliteration:0,assonance:0};
 const low=evaluator.scoreProfile(core,{metaphor:2});
 const high=evaluator.scoreProfile(core,{metaphor:9});
 assert.equal(low.imagery,high.imagery);
 assert.equal(low.sonority,high.sonority);
 assert.equal(low.density,high.density);
 assert.equal(low.metaphor,2);
 assert.equal(high.metaphor,9);
});
test("profile comparison reports deltas without selecting a winner",()=>{
 const rows=evaluator.compareProfiles({imagery:7,metaphor:5},{imagery:4,metaphor:6});
 assert.equal(rows.find(x=>x.key==="imagery").delta,3);
 assert.equal(rows.find(x=>x.key==="imagery").direction,"up");
 assert.equal(rows.find(x=>x.key==="metaphor").direction,"down");
});
test("line diff marks removed and added lines independently",()=>{
 const rows=evaluator.diffLines("old line\nkept","new line\nkept");
 assert.deepEqual(rows,[{type:"removed",line:1,text:"old line"},{type:"added",line:1,text:"new line"}]);
});
test("snapshots preserve text, ratings, rationales and fixed-scale scores",()=>{
 const snap=evaluator.makeSnapshot("Test","A poem",{lang:"ro",words:["A"],lines:["A"],density:.4,mattr:.5},{metaphor:8},{metaphor:"strong image"},{metaphor:"A poem"});
 assert.equal(snap.title,"Test");
 assert.equal(snap.text,"A poem");
 assert.equal(snap.ratings.metaphor,8);
 assert.equal(snap.rationales.metaphor,"strong image");
 assert.equal(snap.examples.metaphor,"A poem");
 assert.equal(snap.scores.metaphor,8);
});

test("line diff aligns unchanged lines after an insertion",()=>{
 const rows=evaluator.diffLines("first\nsecond","new\nfirst\nsecond");
 assert.deepEqual(rows,[{type:"added",line:1,text:"new"}]);
});
test("machine indicators use a neutral placeholder when text is insufficient",()=>{
 const profile=evaluator.scoreProfile({words:["one"],lines:["one"],imageryHits:0,density:1,mattr:1},{ });
 assert.equal(profile.imagery,5);
 assert.equal(profile.sonority,5);
 assert.equal(profile.density,5);
});

test("sonority evidence includes concrete line-ending examples",()=>{
 const evidence=evaluator.evidenceFor("sonority",{words:["red","bed"],lines:["The red","A bed"],rhymes:1,alliteration:0,assonance:0,rhymePairs:[{lineA:1,lineB:2,left:"red",right:"bed"}]});
 assert.match(evidence,/red \/ bed/);
});
test("density evidence names the lexical examples used",()=>{
 const evidence=evaluator.evidenceFor("density",{words:["stone","night","and","rain","falls"],contentWords:4,contentWordSamples:["stone","night","rain"],mattr:.75,hapax:.5,hapaxWords:["stone"]});
 assert.match(evidence,/stone, night, rain/);
 assert.match(evidence,/MATTR: 75%/);
});
