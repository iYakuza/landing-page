/* Full-screen HUD shell and tabbed workspaces; the existing evaluator remains authoritative. */
(()=>{
"use strict";
const main=document.querySelector("#scorecardSource main.wrap");
if(!main||!document.getElementById("scorecardHud"))return;
const toolbar=main.querySelector(":scope > .toolbar");
const layout=main.querySelector(":scope > .layout");
const workbench=document.getElementById("verseWorkbench");
if(!toolbar||!layout||!workbench)return;
const panels=[...layout.querySelectorAll(":scope > .panel")];
if(panels.length<2)return;
const hud=document.getElementById("scorecardHud"),top=hud?.querySelector(".hud-top"),brand=hud?.querySelector(".hud-brand"),sub=hud?.querySelector(".hud-subtitle"),spatialButton=document.getElementById("scorecardSpatialMode"),toolbar=main.querySelector(":scope > .toolbar"),toolbarSlot=document.getElementById("scorecardToolbarSlot"),nav=hud?.querySelector(".hud-nav"),stage=hud?.querySelector(".hud-stage"),footer=hud?.querySelector(".hud-footer"),mainArea=hud?.querySelector(".hud-main"),rail=hud?.querySelector(".hud-rail"),workbenchAnchor=document.getElementById("scorecardWorkbenchSource");
if(!hud||!top||!toolbar||!toolbarSlot||!nav||!stage||!footer||!workbenchAnchor)return;
toolbar.classList.add("hud-toolbar");toolbarSlot.replaceWith(toolbar);
const navBreakpoint=matchMedia("(max-width:560px)");const updateNavOrientation=()=>nav.setAttribute("aria-orientation",navBreakpoint.matches?"horizontal":"vertical");updateNavOrientation();navBreakpoint.addEventListener("change",updateNavOrientation);
const definitions=[["draft","01","Compose"],["analysis","02","Diagnostics"],["profile","03","Literary profile"],["versions","04","Versions & archive"],["editorial","05","Editorial lab"],["reader","06","Reader assessment"]];

const panes={};
definitions.forEach(([key])=>{
 const button=document.getElementById("hud-tab-"+key),pane=document.getElementById("hud-pane-"+key);
 if(!button||!pane)throw new Error("Missing static Scorecard station: "+key);
 panes[key]=pane;button.addEventListener("click",()=>activate(key));
});
nav.addEventListener("keydown",event=>{const buttons=[...nav.querySelectorAll("[role=tab]")],current=buttons.indexOf(document.activeElement);let target;if(event.key==="Home")target=0;else if(event.key==="End")target=buttons.length-1;else if(["ArrowDown","ArrowRight"].includes(event.key))target=(current+1)%buttons.length;else if(["ArrowUp","ArrowLeft"].includes(event.key))target=(current-1+buttons.length)%buttons.length;else return;event.preventDefault();buttons[target].focus();activate(buttons[target].dataset.view);});
function activate(key){if(!panes[key])return;Object.entries(panes).forEach(([name,pane])=>pane.classList.toggle("is-active",name===key));nav.querySelectorAll("button").forEach(button=>{const selected=button.dataset.view===key;button.setAttribute("aria-selected",selected?"true":"false");button.tabIndex=selected?0:-1;});document.dispatchEvent(new CustomEvent("scorecard:workspace",{detail:{view:key}}));}
panes.draft.append(panels[0]);
panes.analysis.append(panels[1]);
const profile=document.createElement("section");profile.className="panel";profile.innerHTML='<h2>Literary profile / eight dimensions</h2>'; 
const intro=workbench.querySelector(".verse-intro"),radar=workbench.querySelector(".verse-radar-layout"),notes=workbench.querySelector(".notice");
if(intro)profile.append(intro);if(radar)profile.append(radar);if(notes)profile.append(notes);panes.profile.append(profile);
const columns=workbench.querySelector(".verse-columns");
const versions=document.createElement("section");versions.className="panel";versions.innerHTML='<h2>Version control / local archive</h2>';if(columns)versions.append(columns);panes.versions.append(versions);
const editorial=[...workbench.querySelectorAll(":scope > .verse-subpanel")].find(el=>el.querySelector("#verseEditorialPrompts"));
if(editorial){const edit=document.createElement("section");edit.className="panel";edit.innerHTML='<h2>Editorial intervention lab</h2>';edit.append(editorial);panes.editorial.append(edit);}
const readerPanel=document.querySelector("#human")?.closest("section.panel");if(readerPanel)panes.reader.append(readerPanel);
const modes=document.createElement("div");modes.className="analysis-modes";modes.setAttribute("aria-label","Diagnostic views");
const analysis=panels[1],children=[...analysis.children];
const h2s=children.filter(el=>el.tagName==="H2");
const metrics=analysis.querySelector("#metrics"),metricDetail=analysis.querySelector("#metricDetail"),lineAnalysis=analysis.querySelector("#lineanalysis"),formula=analysis.querySelector("details.formula");
const firstTiles=analysis.querySelector(".tiles");
function group(key,label,nodes){const group=document.createElement("div");group.className="analysis-group"+(key==="overview"?" is-active":"");group.dataset.analysisPanel=key;nodes.filter(Boolean).forEach(node=>group.append(node));analysis.append(group);const b=document.createElement("button");b.type="button";b.className="analysis-mode";b.textContent=label;b.setAttribute("aria-pressed",key==="overview"?"true":"false");b.addEventListener("click",()=>{analysis.querySelectorAll(".analysis-group").forEach(g=>g.classList.toggle("is-active",g.dataset.analysisPanel===key));modes.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));});modes.append(b);}
const firstHeading=h2s[0],soundHeading=h2s[1],lineHeading=h2s[2];
const introText=firstHeading?.nextElementSibling;
const soundTiles=soundHeading?.nextElementSibling;
group("overview","Metrics",[firstHeading,introText,firstTiles,metrics,metricDetail]);
group("sound","Sound",[soundHeading,soundTiles]);
group("lines","Line analysis",[lineHeading,lineAnalysis]);
group("method","Methodology",[formula]);
analysis.insertBefore(modes,analysis.firstChild);
["tl","tr","bl","br"].forEach(pos=>{const c=document.createElement("i");c.className="hud-corner "+pos;document.body.append(c)});
const boot=document.createElement("div");boot.className="hud-boot";boot.innerHTML='<div class="hud-boot-inner"><div class="hud-boot-title">VERSE//OS</div><div>INITIALISING LITERARY ANALYSIS CORE</div><div class="hud-boot-track"></div><div style="margin-top:10px;color:#7f9695">LOCAL ENVIRONMENT · READY</div></div>';document.body.append(boot);
workbenchAnchor.append(workbench);document.getElementById("scorecardSource")?.remove();document.documentElement.classList.add("scorecard-hud-ready");
function addPager(container,pageSize,kind){
 if(!container)return;
 const pager=document.createElement("div");pager.className="hud-pager";
 const prev=document.createElement("button");prev.type="button";prev.textContent="PREV";prev.setAttribute("aria-label","Previous "+kind+" page");
 const status=document.createElement("span");status.setAttribute("aria-live","polite");
 const next=document.createElement("button");next.type="button";next.textContent="NEXT";next.setAttribute("aria-label","Next "+kind+" page");
 pager.append(prev,status,next);container.after(pager);let page=0,items=[];
 const collect=()=>kind==="line"?[...container.querySelectorAll("tbody tr")]:[...container.children];
 const render=()=>{items=collect();const pages=Math.max(1,Math.ceil(items.length/pageSize));page=Math.min(page,pages-1);items.forEach((item,i)=>{item.hidden=i<page*pageSize||i>=(page+1)*pageSize;});status.textContent=(items.length?String(page+1):"0")+" / "+pages;prev.disabled=page===0;next.disabled=page>=pages-1;pager.hidden=items.length<=pageSize;};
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
function syncWorldReadouts(){readouts.forEach(([source,target])=>{const from=document.getElementById(source),to=document.getElementById(target);if(from&&to)to.textContent=from.textContent.trim()||"0";});const poem=document.getElementById("poem"),state=document.getElementById("hudSignalState"),lang=document.getElementById("lang"),language=document.getElementById("hudLanguageSignal");if(state)state.textContent=poem?.value.trim()?"DRAFT SIGNAL / ACTIVE":"AWAITING INPUT";if(language)language.textContent=(lang?.value||"en").toUpperCase()+" / ANALYSIS";}
const readoutObserver=new MutationObserver(syncWorldReadouts);readouts.forEach(([source])=>{const node=document.getElementById(source);if(node)readoutObserver.observe(node,{childList:true,characterData:true,subtree:true});});
document.getElementById("poem")?.addEventListener("input",syncWorldReadouts);document.getElementById("lang")?.addEventListener("change",syncWorldReadouts);syncWorldReadouts();
document.addEventListener("keydown",e=>{if(e.altKey&&e.key>="1"&&e.key<="6"){e.preventDefault();activate(definitions[Number(e.key)-1][0]);}});
const mobile=matchMedia("(max-width:620px)");if(mobile.matches)footer.lastElementChild.textContent="LOCAL ONLY · ALT + 1–6 TO SWITCH";
window.addEventListener("pagehide",()=>readoutObserver.disconnect(),{once:true});
})();