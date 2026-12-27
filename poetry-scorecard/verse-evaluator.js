(function(root,factory){
  const api=factory();
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root)root.VerseEvaluator=api;
})(typeof window!=="undefined"?window:globalThis,function(){
  "use strict";
  const STORAGE_KEY="poetry-literary-archive-v1";
  const RATIONALE_KEY="poetry-literary-rationales-v1";
  const EXAMPLE_KEY="poetry-literary-examples-v1";
  const HUMAN_KEYS=["metaphor","rhythm","coherence","originality","impact"];
  const DIMENSIONS=[
    {key:"imagery",label:"Imagery",source:"machine",meaning:"Density of words found in the existing sensory/concrete lexicon. This is a cue count, not recognition of symbolic or metaphorical imagery.",formula:"10 × imagery-lexicon hits ÷ word count, scaled to a 0–10 range (15% cue density reaches 10).",strength:"Shows where the draft uses vocabulary associated with sensory or concrete imagery.",limit:"It misses images outside the lexicon and cannot judge freshness, precision, symbolism or figurative force."},
    {key:"metaphor",label:"Metaphor",source:"human",meaning:"Your reading of the depth, coherence and necessity of figurative language, including metaphor, symbol, personification and transformed images.",formula:"Reader-assigned 0–10 rating. No automatic metaphor detector is claimed.",strength:"Makes interpretive judgement explicit and revisable.",limit:"Different readers can reasonably disagree; record the line and your rationale rather than treating the rating as objective truth."},
    {key:"rhythm",label:"Rhythm",source:"human",meaning:"Your assessment of cadence, breath, stress, pace, line breaks and spoken movement. Use the existing syllable/stress guide as evidence, not as a metre detector.",formula:"Reader-assigned 0–10 rating, informed by the existing live syllable counts and editable stress marks.",strength:"Preserves irregular, experimental and speech-led rhythm when it is intentional.",limit:"The syllable engine is heuristic; lexical stress is not metrical ictus and pronunciation varies."},
    {key:"sonority",label:"Sonority",source:"machine",meaning:"A count of the existing approximate end-rhyme, line-initial alliteration and end-vowel echo signals, normalised by the number of adjacent line pairs.",formula:"10 × detected adjacent sound echoes ÷ (3 × adjacent line pairs), capped at 10.",strength:"Points to recurring audible patterns already detected by the sound laboratory.",limit:"Spelling-based phonetic approximations miss slant rhyme, internal echoes, dialect and spoken pronunciation. More echoes are not inherently better."},
    {key:"coherence",label:"Coherence",source:"human",meaning:"Your judgement of the poem's progression, relations between images, tonal continuity, purposeful rupture and relation to its central movement.",formula:"Reader-assigned 0–10 rating. Adjacent-line Jaccard overlap is shown as supporting evidence, not used as a quality score.",strength:"Avoids equating repeated vocabulary with conceptual coherence.",limit:"A deliberate fracture, jump cut or unresolved ending can be coherent as an artistic strategy."},
    {key:"originality",label:"Originality",source:"human",meaning:"Your assessment of freshness, specificity, voice and the degree to which the poem transforms rather than merely repeats familiar language.",formula:"Reader-assigned 0–10 rating. No unsupported comparison against a corpus of all poetry is implied.",strength:"Keeps originality interpretive and contextual.",limit:"The app cannot establish historical novelty or detect every convention, influence or allusion."},
    {key:"impact",label:"Emotional impact",source:"human",meaning:"Your assessment of emotional force, resonance, ambiguity, restraint and the effect the poem leaves after reading.",formula:"Reader-assigned 0–10 rating. The existing affect lexicon is only a word-count signal and is not used as an emotional score.",strength:"Separates emotional effect from explicit emotion vocabulary.",limit:"Impact depends on reader, context, language, culture and intended audience."},
    {key:"density",label:"Poetic density",source:"machine",meaning:"A blended indicator of content-word share and moving-window lexical diversity. It describes compression and lexical variation, not how much meaning a line carries.",formula:"10 × (0.65 × lexical density + 0.35 × MATTR), using the existing computations.",strength:"Combines the existing lexical-density and MATTR measures without duplicating them as separate radar axes.",limit:"Semantic density, ambiguity, resonance and meaningful compression require close reading; this indicator cannot measure them."}
  ];
  function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
  function round(n){return Math.round(n*10)/10;}
  function safeNumber(n,fallback){return Number.isFinite(Number(n))?Number(n):fallback;}
  function scoreProfile(core,ratings){
    core=core||{};ratings=ratings||{};
    const words=Array.isArray(core.words)?core.words.length:0;
    const lines=Array.isArray(core.lines)?core.lines.length:0;
    const pairs=Math.max(0,lines-1);
    const imagery=words>=3?clamp((safeNumber(core.imageryHits,0)/words)/0.15*10,0,10):5;
    const echoes=safeNumber(core.rhymes,0)+safeNumber(core.alliteration,0)+safeNumber(core.assonance,0);
    const sonority=pairs?clamp(echoes/(3*pairs)*10,0,10):5;
    const density=words>=5?clamp(10*(0.65*safeNumber(core.density,0)+0.35*safeNumber(core.mattr,0)),0,10):5;
    const values={
      imagery:round(imagery),
      metaphor:round(clamp(safeNumber(ratings.metaphor,5),0,10)),
      rhythm:round(clamp(safeNumber(ratings.rhythm,5),0,10)),
      sonority:round(sonority),
      coherence:round(clamp(safeNumber(ratings.coherence,5),0,10)),
      originality:round(clamp(safeNumber(ratings.originality,5),0,10)),
      impact:round(clamp(safeNumber(ratings.impact,5),0,10)),
      density:round(density)
    };
    return values;
  }
  function evidenceFor(key,core){
    core=core||{};
    const words=Array.isArray(core.words)?core.words:[];
    const lines=Array.isArray(core.lines)?core.lines:[];
    const lineRecords=Array.isArray(core.lineRecords)?core.lineRecords:[];
    const pairs=Math.max(0,lines.length-1);
    if(key==="imagery"){
      const lex=Array.isArray(core.imageryWords)?core.imageryWords:[];
      return words.length<3?"Insufficient text for a stable lexical cue estimate; neutral value 5 is shown.":lex.length?("Lexical cues: "+lex.slice(0,12).join(", ")+"."):"No words from the current imagery lexicon were detected.";
    }
    if(key==="sonority"){
      if(pairs<1)return "At least two lines are needed to compare adjacent sound patterns; neutral value 5 is shown.";
      const examples=[];
      (core.rhymePairs||[]).slice(0,4).forEach(function(p){examples.push("Rhyme, lines "+p.lineA+"–"+p.lineB+": "+p.left+" / "+p.right);});
      (core.alliterationPairs||[]).slice(0,3).forEach(function(p){examples.push("Initial echo, lines "+p.lineA+"–"+p.lineB+": "+p.left+" / "+p.right);});
      (core.assonancePairs||[]).slice(0,3).forEach(function(p){examples.push("Vowel echo, lines "+p.lineA+"–"+p.lineB+": "+p.left+" / "+p.right);});
      return "End-rhyme pairs: "+safeNumber(core.rhymes,0)+"; line-initial sound echoes: "+safeNumber(core.alliteration,0)+"; end-vowel echoes: "+safeNumber(core.assonance,0)+"."+ (examples.length?" Examples: "+examples.join("; "):" No adjacent sound echoes were detected by the current approximations.");
    }
    if(key==="density"){
      return words.length<5?"Insufficient text for a stable lexical-density profile; neutral value 5 is shown.":"Content words: "+safeNumber(core.contentWords,0)+" / "+words.length+"; examples: "+(core.contentWordSamples||[]).join(", ")+"; MATTR: "+round(safeNumber(core.mattr,0)*100)+"%; hapax share: "+round(safeNumber(core.hapax,0)*100)+"%; one-off words: "+(core.hapaxWords||[]).join(", ")+".";

    }
    if(key==="coherence"){
      return "Adjacent-line content-word overlap (Jaccard): "+round(safeNumber(core.cohesion,0)*100)+"%. This is contextual evidence, not the coherence rating.";
    }
    if(key==="rhythm"){
      return lineRecords.map(function(r,i){return (i+1)+": "+safeNumber(r.count,0)+" syllables";}).slice(0,8).join(" · ")||"Add lines to inspect syllable estimates.";
    }
    if(key==="metaphor"||key==="originality"||key==="impact"){
      return "Affect-lexicon hits in the existing analysis: "+safeNumber(core.affectHits,0)+". This is only a vocabulary cue, not an emotional-impact score. Choose a representative line and record the reason for your assessment.";
    }
    return "No additional evidence.";
  }
  function delta(current,previous){return round(safeNumber(current,0)-safeNumber(previous,0));}
  function compareProfiles(current,previous){
    return DIMENSIONS.map(function(d){const change=delta(current&&current[d.key],previous&&previous[d.key]);return {key:d.key,label:d.label,current:safeNumber(current&&current[d.key],5),previous:safeNumber(previous&&previous[d.key],5),delta:change,direction:change>0?"up":change<0?"down":"same"};});
  }
  function diffLines(before,after){
    const a=String(before||"").split(/\r?\n/),b=String(after||"").split(/\r?\n/);
    const n=a.length,m=b.length,dp=Array.from({length:n+1},function(){return new Uint32Array(m+1);});
    for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
    const rows=[];let i=0,j=0;
    while(i<n||j<m){
      if(i<n&&j<m&&a[i]===b[j]){i++;j++;continue;}
      if(i<n&&(j===m||dp[i+1][j]>dp[i][j+1]||(dp[i+1][j]===dp[i][j+1]&&(m-j)<=(n-i)))){rows.push({type:"removed",line:i+1,text:a[i]});i++;}
      else if(j<m){rows.push({type:"added",line:j+1,text:b[j]});j++;}
    }
    return rows;
  }
  function readJSON(key,fallback){
    try{const value=JSON.parse(localStorage.getItem(key)||"");return value===null?fallback:value;}catch(e){return fallback;}
  }
  function writeJSON(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(e){return false;}}
  function getArchive(){return readJSON(STORAGE_KEY,[]);}
  function setArchive(value){return writeJSON(STORAGE_KEY,value);}
  function getRatings(){return readJSON("poetry-reader-ratings",{});}
  function getRationales(){return readJSON(RATIONALE_KEY,{});}
  function getExamples(){return readJSON(EXAMPLE_KEY,{});}
  function escapeHTML(value){return String(value==null?"":value).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
  function makeSnapshot(title,text,core,ratings,rationales,examples){
    return {id:"v"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),title:String(title||"Untitled poem").trim()||"Untitled poem",text:String(text||""),createdAt:new Date().toISOString(),language:core&&core.lang||"en",scores:scoreProfile(core,ratings),ratings:Object.assign({},ratings||{}),rationales:Object.assign({},rationales||{}),examples:Object.assign({},examples||{}),signals:{density:safeNumber(core&&core.density,0),mattr:safeNumber(core&&core.mattr,0),hapax:safeNumber(core&&core.hapax,0),cohesion:safeNumber(core&&core.cohesion,0),rhymes:safeNumber(core&&core.rhymes,0),alliteration:safeNumber(core&&core.alliteration,0),assonance:safeNumber(core&&core.assonance,0)}};
  }
  return {dimensions:DIMENSIONS,humanKeys:HUMAN_KEYS,scoreProfile:scoreProfile,compareProfiles:compareProfiles,diffLines:diffLines,evidenceFor:evidenceFor,makeSnapshot:makeSnapshot,getArchive:getArchive,setArchive:setArchive,getRatings:getRatings,getRationales:getRationales,getExamples:getExamples,escapeHTML:escapeHTML};
});

(function(){
"use strict";
if(typeof window==="undefined")return;
const api=window.VerseEvaluator;if(!api)return;
const $=function(id){return document.getElementById(id);};
const editor=$("poem"),title=$("versePoemTitle"),archiveSelect=$("verseBaseline");
let activeDimension="imagery",proposals=[];
const rationaleState=api.getRationales(),exampleState=api.getExamples();
function core(){return window.PoetryScorecardCore||{};}
function ratings(){const out={};document.querySelectorAll("[data-reader-rating]").forEach(function(input){out[input.dataset.readerRating]=Number(input.value);});return out;}
function scores(){return api.scoreProfile(core(),ratings());}
function dimensionByKey(key){return api.dimensions.find(function(d){return d.key===key;})||api.dimensions[0];}
function lineOptions(selected){const lines=String(editor.value||"").split(/\r?\n/).filter(function(x){return x.trim();});return '<option value="">Choose a representative line…</option>'+lines.map(function(line){return '<option '+(line===selected?'selected':'')+' value="'+api.escapeHTML(line)+'">'+api.escapeHTML(line.length>90?line.slice(0,87)+"…":line)+'</option>';}).join("");}
function renderDetail(key){
 activeDimension=key;const d=dimensionByKey(key),value=scores()[key],machine=d.source==="machine";
 const selected=exampleState[key]||"",rationale=rationaleState[key]||"";
 const evidence=api.evidenceFor(key,core());
 const explanation=machine?d.meaning:d.meaning;
 $("verseDimensionDetail").innerHTML='<h3>'+api.escapeHTML(d.label)+' · '+value.toFixed(1)+'/10</h3><p>'+api.escapeHTML(explanation)+'</p><p><strong>Evidence:</strong> '+api.escapeHTML(evidence)+'</p><p><strong>What this score means:</strong> '+api.escapeHTML(d.strength)+'</p><p class="verse-source-note"><strong>Method / limitation:</strong> '+api.escapeHTML(d.formula)+' '+api.escapeHTML(d.limit)+'</p><label for="verseExample">Representative line / textual example</label><select id="verseExample">'+lineOptions(selected)+'</select><label for="verseRationale">Critical justification / reading note</label><textarea id="verseRationale" placeholder="Why does this evidence support the score? What artistic intention should be considered?">'+api.escapeHTML(rationale)+'</textarea><p class="verse-source-note">'+(machine?"Text-derived indicator; it is not a literary verdict.":"Reader assessment; 5 is the neutral starting point, not a model judgement.")+'</p>';
 $("verseDimensionList").querySelectorAll("button").forEach(function(button){button.setAttribute("aria-pressed",button.dataset.dimension===key?"true":"false");});
 $("verseExample").addEventListener("change",function(){exampleState[key]=this.value;api.getExamples();try{localStorage.setItem("poetry-literary-examples-v1",JSON.stringify(exampleState));}catch(e){}});
 $("verseRationale").addEventListener("input",function(){rationaleState[key]=this.value;try{localStorage.setItem("poetry-literary-rationales-v1",JSON.stringify(rationaleState));}catch(e){}});
}
function pointFor(index,value,cx,cy,r){const angle=(-Math.PI/2)+(Math.PI*2*index/api.dimensions.length);return {x:cx+Math.cos(angle)*r*value/10,y:cy+Math.sin(angle)*r*value/10,ax:cx+Math.cos(angle)*r,ay:cy+Math.sin(angle)*r};}
function renderRadar(){
 const svg=$("verseRadar"),cx=220,cy=180,r=128,vals=scores();
 let content="";
 for(let ring=2;ring<=10;ring+=2){const pts=api.dimensions.map(function(d,i){const p=pointFor(i,ring,cx,cy,r);return p.x+","+p.y;}).join(" ");content+='<polygon class="radar-ring" points="'+pts+'"/>';}
 const axisPoints=api.dimensions.map(function(d,i){const p=pointFor(i,10,cx,cy,r);return p;});
 axisPoints.forEach(function(p,i){const label=api.dimensions[i].label;const anchor=p.ax<cx-8?"end":p.ax>cx+8?"start":"middle";const y=p.ay<cy? p.ay-7:p.ay+14;content+='<line class="radar-axis" x1="'+cx+'" y1="'+cy+'" x2="'+p.ax+'" y2="'+p.ay+'"/><text x="'+(cx+(p.ax-cx)*1.17)+'" y="'+(cy+(p.ay-cy)*1.17)+'" text-anchor="'+anchor+'">'+api.escapeHTML(label)+'</text>' ;});
 const data=api.dimensions.map(function(d,i){const p=pointFor(i,vals[d.key],cx,cy,r);return p.x+","+p.y;}).join(" ");
 content+='<polygon class="radar-area" points="'+data+'"/>';
 api.dimensions.forEach(function(d,i){const p=pointFor(i,vals[d.key],cx,cy,r);content+='<circle class="radar-point" tabindex="0" role="button" aria-label="'+api.escapeHTML(d.label+" "+vals[d.key]+" out of 10")+'" data-radar-dimension="'+d.key+'" cx="'+p.x+'" cy="'+p.y+'" r="5"/>';});
 svg.innerHTML=content;
 svg.querySelectorAll("[data-radar-dimension]").forEach(function(el){el.addEventListener("click",function(){renderDetail(el.dataset.radarDimension);});el.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();renderDetail(el.dataset.radarDimension);}});});
}
function renderDimensionList(){
 const vals=scores();
 $("verseDimensionList").innerHTML=api.dimensions.map(function(d){return '<button type="button" class="verse-dimension" data-dimension="'+d.key+'" aria-pressed="'+(d.key===activeDimension)+'"><span><strong>'+api.escapeHTML(d.label)+'</strong><small class="source">'+(d.source==="machine"?"Text-derived signal":"Reader assessment")+'</small></span><strong>'+vals[d.key].toFixed(1)+'</strong></button>';}).join("");
 $("verseDimensionList").querySelectorAll("button").forEach(function(button){button.addEventListener("click",function(){renderDetail(button.dataset.dimension);});});
}
function renderArchive(){
 const items=api.getArchive(),currentTitle=String(title.value||"Untitled poem").trim()||"Untitled poem",eligible=items.filter(function(item){return item.title===currentTitle;});
 $("verseArchiveList").innerHTML=items.length?items.slice().reverse().map(function(item){return '<article class="verse-archive-item"><strong>'+api.escapeHTML(item.title)+'</strong><br><span class="hint">'+new Date(item.createdAt).toLocaleString()+' · '+api.escapeHTML(item.language||"")+'</span><div class="verse-actions"><button class="btn" data-load-snapshot="'+item.id+'">Load</button><button class="btn" data-delete-snapshot="'+item.id+'">Delete version</button></div></article>';}).join(""):'<p class="hint">No saved versions yet.</p>';
 archiveSelect.innerHTML='<option value="">Choose a saved version of this poem…</option>'+eligible.slice().reverse().map(function(item){return '<option value="'+item.id+'">'+api.escapeHTML(item.title)+' · '+new Date(item.createdAt).toLocaleString()+'</option>';}).join("");
 $("verseArchiveList").querySelectorAll("[data-load-snapshot]").forEach(function(button){button.addEventListener("click",function(){const snap=api.getArchive().find(function(x){return x.id===button.dataset.loadSnapshot;});if(!snap)return;if(!confirm("Load this saved version into the draft editor? The current unsaved draft will be replaced."))return;editor.value=snap.text;$("lang").value=snap.language||"en";editor.lang=snap.language||"en";title.value=snap.title;localStorage.setItem("poetry-reader-ratings",JSON.stringify(snap.ratings||{}));Object.keys(snap.ratings||{}).forEach(function(key){const input=document.querySelector('[data-reader-rating="'+key+'"]');if(input){input.value=snap.ratings[key];input.nextElementSibling.value=snap.ratings[key];input.dispatchEvent(new Event("input",{bubbles:true}));}});Object.assign(rationaleState,snap.rationales||{});Object.assign(exampleState,snap.examples||{});localStorage.setItem("poetry-literary-rationales-v1",JSON.stringify(rationaleState));localStorage.setItem("poetry-literary-examples-v1",JSON.stringify(exampleState));editor.dispatchEvent(new Event("input",{bubbles:true}));});});
 $("verseArchiveList").querySelectorAll("[data-delete-snapshot]").forEach(function(button){button.addEventListener("click",function(){if(!confirm("Delete this saved version from this browser's archive?"))return;api.setArchive(api.getArchive().filter(function(x){return x.id!==button.dataset.deleteSnapshot;}));renderArchive();});});
}
function renderCompare(){
 const baseline=api.getArchive().find(function(x){return x.id===archiveSelect.value;});
 if(!baseline){$("verseCompareResult").innerHTML='<p class="hint">Save a version of this poem first, then select it here.</p>';return;}if(baseline.language!==(core().lang||"en")){$("verseCompareResult").innerHTML='<p class="notice">These versions use different language settings. Compare versions in the same language so language-specific lexical and sound heuristics remain comparable.</p>';return;}
 const current=api.makeSnapshot(title.value,editor.value,core(),ratings(),rationaleState,exampleState);
 const changes=api.compareProfiles(current.scores,baseline.scores);
 const changed=api.diffLines(baseline.text,current.text);
 const noteChanges=api.dimensions.filter(function(d){return (baseline.rationales||{})[d.key]!== (current.rationales||{})[d.key];});
 $("verseCompareResult").innerHTML='<h4 style="font:400 17px Georgia,serif">Current draft vs '+api.escapeHTML(baseline.title)+'</h4><p class="hint">Positive and negative values show profile movement only. The tool does not calculate an overall winner.</p>'+changes.map(function(row){const symbol=row.delta>0?"+":"";return '<div class="verse-delta"><span>'+api.escapeHTML(row.label)+'</span><strong class="'+row.direction+'">'+symbol+row.delta.toFixed(1)+' <small>('+row.previous.toFixed(1)+' → '+row.current.toFixed(1)+')</small></strong></div>';}).join("")+'<p class="notice">Reflect: did this revision strengthen meaning, sound or emotional effect, or merely make the poem more conventional? The profile cannot decide that for you.</p>'+'<h4 style="font:400 16px Georgia,serif;margin:14px 0 6px">Changed lines</h4>'+(changed.length?changed.map(function(row){return '<div class="verse-line-diff '+row.type+'">'+row.type.toUpperCase()+' · line '+row.line+': '+api.escapeHTML(row.text)+'</div>';}).join(""):'<p class="hint">No line-level text changes detected.</p>')+'<h4 style="font:400 16px Georgia,serif;margin:14px 0 6px">Changes in your critical notes</h4>'+(noteChanges.length?noteChanges.map(function(d){return '<div class="verse-archive-item"><strong>'+api.escapeHTML(d.label)+'</strong><p><small>Previous:</small> '+api.escapeHTML((baseline.rationales||{})[d.key]||"No note")+'</p><p><small>Current:</small> '+api.escapeHTML((current.rationales||{})[d.key]||"No note")+'</p></div>';}).join(""):'<p class="hint">No critical-note changes were saved.</p>');
}
function saveSnapshot(label){
 const item=api.makeSnapshot(title.value,editor.value,core(),ratings(),rationaleState,exampleState);
 if(label)item.label=label;
 const archive=api.getArchive();archive.push(item);api.setArchive(archive);renderArchive();return item;
}
function renderEditorialPrompts(){
 const c=core(),prompts=[];
 const repeated=(c.repeatedWords||[]).filter(function(x){return x.count>=2;}).slice(0,2);
 repeated.forEach(function(item){const line=(c.lines||[]).find(function(x){return x.toLocaleLowerCase().includes(item.word);})||"";prompts.push({title:"Review deliberate repetition",excerpt:line,reason:'The word "'+item.word+'" occurs '+item.count+' times. Check whether each recurrence develops a refrain, pressure or meaning—or whether one occurrence is redundant.'});});
 if(Number(c.syllableSD)>2.5){const row=(c.lineRecords||[]).slice().sort(function(a,b){return b.count-a.count;})[0];prompts.push({title:"Read the cadence transition aloud",excerpt:row?row.line:"",reason:"The estimated syllable counts vary substantially across lines. This may be intentional; listen for whether the change in pace supports the poem's movement."});}
 if((c.lines||[]).length>1&&Number(c.cohesion)<0.08){prompts.push({title:"Examine the image or idea transition",excerpt:(c.lines||[]).slice(0,2).join(" / "),reason:"The existing adjacent-line lexical-overlap heuristic found little repeated vocabulary. The connection may still be conceptual, sonic or deliberately fractured; review the transition rather than forcing repetition."});}
 if(c.dangling){prompts.push({title:"Review the final preposition",excerpt:(c.text||"").trim().split(/\r?\n/).slice(-1)[0]||"",reason:"The existing ending heuristic flagged a final preposition. It may be deliberate enjambment or suspension; check whether the poem intentionally leaves the syntax open."});}
 $("verseEditorialPrompts").innerHTML=prompts.length?prompts.map(function(p){return '<article class="verse-proposal"><strong>'+api.escapeHTML(p.title)+'</strong><p>'+api.escapeHTML(p.reason)+'</p>'+(p.excerpt?'<blockquote>'+api.escapeHTML(p.excerpt)+'</blockquote>':'')+'<button class="btn" data-use-prompt="'+api.escapeHTML(p.excerpt)+'" type="button">Use excerpt in editor</button></article>';}).join(""):'<p class="hint">No specific heuristic review prompts right now. You can still add your own intervention below.</p>';
 $("verseEditorialPrompts").querySelectorAll("[data-use-prompt]").forEach(function(button){button.addEventListener("click",function(){$("verseOriginalText").value=button.dataset.usePrompt; $("verseOriginalText").focus();});});
}
function renderProposals(){
 $("verseProposalList").innerHTML=proposals.map(function(p){const original=api.escapeHTML(p.original),replacement=api.escapeHTML(p.replacement);return '<article class="verse-proposal"><strong>Intervention #'+p.id+'</strong><p>'+api.escapeHTML(p.reason)+'</p><div class="verse-inline-diff">'+(original?'<del>'+original+'</del>':"")+' '+(replacement?'<ins>'+replacement+'</ins>':"")+'</div><p class="verse-proposal-status">'+api.escapeHTML(p.status)+'</p>'+(p.status==="Pending"?'<button class="btn primary" data-accept="'+p.id+'">Accept</button><button class="btn" data-reject="'+p.id+'">Reject</button>':"")+'</article>';}).join("");
 $("verseProposalList").querySelectorAll("[data-accept]").forEach(function(button){button.addEventListener("click",function(){const p=proposals.find(function(x){return x.id===Number(button.dataset.accept);});if(!p||p.status!=="Pending")return;const index=editor.value.indexOf(p.original);if(index<0){alert("The original excerpt is no longer present. Refresh the proposal before accepting it.");return;}saveSnapshot("Before intervention #"+p.id);editor.value=editor.value.slice(0,index)+p.replacement+editor.value.slice(index+p.original.length);p.status="Accepted";editor.dispatchEvent(new Event("input",{bubbles:true}));saveSnapshot("After intervention #"+p.id);renderProposals();});});
 $("verseProposalList").querySelectorAll("[data-reject]").forEach(function(button){button.addEventListener("click",function(){const p=proposals.find(function(x){return x.id===Number(button.dataset.reject);});if(p){p.status="Rejected";renderProposals();}});});
}
function refresh(){
 if(!$("verseWorkbench")||!core().text&&editor.value.trim())return;
 renderRadar();renderDimensionList();renderDetail(activeDimension);renderEditorialPrompts();
}
$("verseSaveVersion").addEventListener("click",function(){if(!editor.value.trim()){alert("Write a poem before saving a version.");return;}saveSnapshot();$("verseCompareResult").innerHTML='<p class="hint">Version saved in this browser archive.</p>';});
$("verseCompare").addEventListener("click",renderCompare);
$("verseRefreshArchive").addEventListener("click",renderArchive);
$("verseExportArchive").addEventListener("click",function(){const blob=new Blob([JSON.stringify(api.getArchive(),null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="poetry-scorecard-archive.json";a.click();URL.revokeObjectURL(url);});
$("versePreviewProposal").addEventListener("click",function(){const original=$("verseOriginalText").value,replacement=$("verseReplacementText").value,reason=$("verseProposalReason").value;if(!original||!replacement||!reason){alert("Add the exact original text, your alternative and a reason.");return;}if(!editor.value.includes(original)){alert("The exact original excerpt must exist in the current draft.");return;}proposals.push({id:proposals.length+1,original:original,replacement:replacement,reason:reason,status:"Pending"});renderProposals();});
editor.addEventListener("input",refresh);
document.querySelectorAll("[data-reader-rating]").forEach(function(input){input.addEventListener("input",refresh);});
$("lang").addEventListener("change",refresh);
title.addEventListener("input",renderArchive);
renderArchive();refresh();
window.VerseEvaluator.refresh=refresh;
})();
