/* Navigation and small interface behaviors for the statically mounted Scorecard workspace. */
(()=>{
"use strict";
const hud=document.getElementById("scorecardHud");
if(!hud)return;
const nav=hud.querySelector(".hud-nav");
const definitions=[["draft","01"],["analysis","02"],["profile","03"],["versions","04"],["editorial","05"],["reader","06"]];
const panes={};
for(const [key] of definitions){
 const button=document.getElementById("hud-tab-"+key),pane=document.getElementById("hud-pane-"+key);
 if(!button||!pane)return;
 panes[key]=pane;
 button.addEventListener("click",()=>activate(key));
}
const journey=document.getElementById("poemJourney");
const journeyNodes=journey?[...journey.querySelectorAll("[data-view]")]:[];
const passageNames={draft:"THE SEED",analysis:"THE EXCAVATION",profile:"THE VOICE",versions:"THE LAYERS",editorial:"TRANSFORMATION",reader:"REFLECTION"};
const passageNotes={
 draft:"Begin with the text itself. Every other discovery starts here.",
 analysis:"Follow repetitions, sound and lexical traces. Evidence is a clue, never a verdict.",
 profile:"Listen for the poem's signature: its images, tensions, rhythm and choices.",
 versions:"Compare what changed, what survived and what disappeared between drafts.",
 editorial:"Experiment with a line or image. Keep the original close; decide what deserves to change.",
 reader:"Step outside the author's intention. Record what another reader actually encounters."
};
function activate(key){
 if(!panes[key])return;
 Object.entries(panes).forEach(([name,pane])=>pane.classList.toggle("is-active",name===key));
 nav.querySelectorAll('[role="tab"]').forEach(button=>{
  const selected=button.dataset.view===key;
  button.setAttribute("aria-selected",selected?"true":"false");
  button.tabIndex=selected?0:-1;
 });
 journeyNodes.forEach(button=>{
  const selected=button.dataset.view===key;
  button.setAttribute("aria-pressed",selected?"true":"false");
  button.classList.toggle("is-active",selected);
 });
 const passage=definitions.findIndex(([name])=>name===key)+1;
 const current=document.getElementById("journeyCurrentPassage");
 const note=document.getElementById("journeyPassageNote");
 if(current)current.textContent=String(passage).padStart(2,"0")+" / "+(passageNames[key]||"THE SEED");
 if(note)note.textContent=passageNotes[key]||passageNotes.draft;
 document.dispatchEvent(new CustomEvent("scorecard:workspace",{detail:{view:key}}));
}
journeyNodes.forEach(button=>button.addEventListener("click",()=>activate(button.dataset.view)));
function syncJourneyArtifact(){
 const poem=document.getElementById("poem");
 const title=document.getElementById("versePoemTitle");
 const artifactTitle=document.getElementById("journeyArtifactTitle");
 const artifactMeta=document.getElementById("journeyArtifactMeta");
 const artifactExcerpt=document.getElementById("journeyArtifactExcerpt");
 const artifactState=document.getElementById("journeyArtifactState");
 const text=poem?.value.trim()||"";
 const wordCount=document.getElementById("words")?.textContent.trim()||"0";
 const lineCount=document.getElementById("lines")?.textContent.trim()||"0";
 if(artifactTitle)artifactTitle.textContent=title?.value.trim()||"Untitled manuscript";
 if(artifactMeta)artifactMeta.textContent=wordCount+" WORDS · "+lineCount+" LINES";
 if(artifactExcerpt)artifactExcerpt.textContent=text?text.slice(0,125).replaceAll(String.fromCharCode(10)," ").replaceAll(String.fromCharCode(13)," ").trim():"A place waiting to be written into existence.";
 if(artifactState)artifactState.textContent=text?"MAPPED":"UNMAPPED";
}
document.getElementById("poem")?.addEventListener("input",syncJourneyArtifact);
document.getElementById("versePoemTitle")?.addEventListener("input",syncJourneyArtifact);
syncJourneyArtifact();
const navBreakpoint=matchMedia("(max-width:1100px)");
const updateNavOrientation=()=>nav.setAttribute("aria-orientation",navBreakpoint.matches?"horizontal":"vertical");
updateNavOrientation();
navBreakpoint.addEventListener("change",updateNavOrientation);
nav.addEventListener("keydown",event=>{
 const buttons=[...nav.querySelectorAll('[role="tab"]')],current=buttons.indexOf(document.activeElement);
 let target;
 if(event.key==="Home")target=0;
 else if(event.key==="End")target=buttons.length-1;
 else if(["ArrowDown","ArrowRight"].includes(event.key))target=(current+1)%buttons.length;
 else if(["ArrowUp","ArrowLeft"].includes(event.key))target=(current-1+buttons.length)%buttons.length;
 else return;
 event.preventDefault();
 buttons[target].focus();
 activate(buttons[target].dataset.view);
});
const analysis=panes.analysis.querySelector(":scope > .panel");
if(analysis){
 const modes=document.createElement("div");
 modes.className="analysis-modes";
 modes.setAttribute("aria-label","Diagnostic views");
 const headings=[...analysis.querySelectorAll(":scope > h2")];
 const metrics=analysis.querySelector("#metrics"),metricDetail=analysis.querySelector("#metricDetail");
 const lineAnalysis=analysis.querySelector("#lineanalysis"),formula=analysis.querySelector("details.formula");
 const firstTiles=analysis.querySelector(".tiles");
 function group(key,label,nodes){
  const group=document.createElement("div");
  group.className="analysis-group"+(key==="overview"?" is-active":"");
  group.dataset.analysisPanel=key;
  nodes.filter(Boolean).forEach(node=>group.append(node));
  analysis.append(group);
  const button=document.createElement("button");
  button.type="button";button.className="analysis-mode";button.textContent=label;
  button.setAttribute("aria-pressed",key==="overview"?"true":"false");
  button.addEventListener("click",()=>{
   analysis.querySelectorAll(".analysis-group").forEach(item=>item.classList.toggle("is-active",item.dataset.analysisPanel===key));
   modes.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",item===button?"true":"false"));
  });
  modes.append(button);
 }
 group("overview","Metrics",[headings[0],headings[0]?.nextElementSibling,firstTiles,metrics,metricDetail]);
 group("sound","Sound",[headings[1],headings[1]?.nextElementSibling]);
 group("lines","Line analysis",[headings[2],lineAnalysis]);
 group("method","Methodology",[formula]);
 analysis.insertBefore(modes,analysis.firstChild);
}
function addPager(container,pageSize,kind){
 if(!container)return;
 const pager=document.createElement("div");pager.className="hud-pager";
 const prev=document.createElement("button");prev.type="button";prev.textContent="PREV";prev.setAttribute("aria-label","Previous "+kind+" page");
 const status=document.createElement("span");status.setAttribute("aria-live","polite");
 const next=document.createElement("button");next.type="button";next.textContent="NEXT";next.setAttribute("aria-label","Next "+kind+" page");
 pager.append(prev,status,next);container.after(pager);let page=0,items=[];
 const collect=()=>kind==="line"?[...container.querySelectorAll("tbody tr")]:[...container.children];
 const render=()=>{
  items=collect();const pages=Math.max(1,Math.ceil(items.length/pageSize));page=Math.min(page,pages-1);
  items.forEach((item,index)=>{item.hidden=index<page*pageSize||index>=(page+1)*pageSize;});
  status.textContent=(items.length?String(page+1):"0")+" / "+pages;
  prev.disabled=page===0;next.disabled=page>=pages-1;pager.hidden=items.length<=pageSize;
 };
 prev.addEventListener("click",()=>{page=Math.max(0,page-1);render();});
 next.addEventListener("click",()=>{page++;render();});
 new MutationObserver(()=>{page=0;render();}).observe(container,{childList:true,subtree:kind==="line"});
 render();
}
addPager(document.querySelector("#lineanalysis"),8,"line");
addPager(document.querySelector("#scansion"),5,"scansion");
addPager(document.querySelector("#verseArchiveList"),3,"archive");
addPager(document.querySelector("#verseEditorialPrompts"),3,"prompt");
addPager(document.querySelector("#verseProposalList"),3,"proposal");
document.addEventListener("scorecard:navigate",event=>activate(event.detail?.view));
activate("draft");
const readouts=[["words","hudWordSignal"],["lines","hudLineSignal"],["syllables","hudSyllableSignal"]];
function syncWorldReadouts(){
 readouts.forEach(([source,target])=>{
  const from=document.getElementById(source),to=document.getElementById(target);
  if(from&&to)to.textContent=from.textContent.trim()||"0";
 });
 const poem=document.getElementById("poem"),state=document.getElementById("hudSignalState");
 const lang=document.getElementById("lang"),language=document.getElementById("hudLanguageSignal");
 if(state)state.textContent=poem?.value.trim()?"DRAFT SIGNAL / ACTIVE":"AWAITING INPUT";
 if(language)language.textContent=(lang?.value||"en").toUpperCase()+" / ANALYSIS";
}
const readoutObserver=new MutationObserver(syncWorldReadouts);
readouts.forEach(([source])=>{
 const node=document.getElementById(source);
 if(node)readoutObserver.observe(node,{childList:true,characterData:true,subtree:true});
});
document.getElementById("poem")?.addEventListener("input",syncWorldReadouts);
document.getElementById("lang")?.addEventListener("change",syncWorldReadouts);
syncWorldReadouts();
document.addEventListener("keydown",event=>{
 if(event.altKey&&event.key>="1"&&event.key<="6"){
  event.preventDefault();activate(definitions[Number(event.key)-1][0]);
 }
});
document.documentElement.classList.add("scorecard-hud-ready");
window.addEventListener("pagehide",()=>{readoutObserver.disconnect();},{once:true});
})();
