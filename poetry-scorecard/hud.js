/* Full-screen HUD shell and tabbed workspaces; the existing evaluator remains authoritative. */
(()=>{
"use strict";
const main=document.querySelector("main.wrap");
if(!main||document.getElementById("scorecardHud"))return;
const eyebrow=main.querySelector(":scope > .eyebrow");
const title=main.querySelector(":scope > .title");
const toolbar=main.querySelector(":scope > .toolbar");
const layout=main.querySelector(":scope > .layout");
const workbench=main.querySelector("#verseWorkbench");
if(!eyebrow||!title||!toolbar||!layout||!workbench)return;
const panels=[...layout.querySelectorAll(":scope > .panel")];
if(panels.length<2)return;
const hud=document.createElement("div");hud.id="scorecardHud";
const top=document.createElement("header");top.className="hud-top";
const brand=document.createElement("div");brand.className="hud-brand";
const logo=document.createElement("img");logo.src="/landing-page/assets/va-logo-green-dream.svg";logo.alt="Green Dream";
const brandCopy=document.createElement("div");brandCopy.className="hud-brand-copy";
eyebrow.textContent="Green Dream / Verse After Hours";
title.textContent="Poetry Scorecard";
brandCopy.append(eyebrow,title);brand.append(logo,brandCopy);
const sub=document.createElement("div");sub.className="hud-subtitle";sub.textContent="A literary analysis workstation. Measure patterns, preserve the voice.";
toolbar.classList.add("hud-toolbar");top.append(brand,sub,toolbar);
const nav=document.createElement("nav");nav.className="hud-nav";nav.setAttribute("aria-label","Scorecard workspaces");
const stage=document.createElement("section");stage.className="hud-stage";
const footer=document.createElement("footer");footer.className="hud-footer";footer.innerHTML='<span><strong>VERSE//OS</strong> · LOCAL ANALYSIS ENVIRONMENT</span><span>NO REMOTE MODEL · DRAFTS STAY IN THIS BROWSER</span>';
const definitions=[["draft","01","Compose"],["analysis","02","Diagnostics"],["profile","03","Literary profile"],["versions","04","Versions & archive"],["editorial","05","Editorial lab"],["reader","06","Reader assessment"]];
const panes={};
definitions.forEach(([key,index,label],i)=>{
 const button=document.createElement("button");button.type="button";button.className="hud-tab";button.dataset.view=key;button.dataset.index=index;button.textContent=label;button.setAttribute("aria-selected",i===0?"true":"false");nav.append(button);
 const pane=document.createElement("section");pane.className="hud-pane"+(i===0?" is-active":"");pane.dataset.pane=key;pane.setAttribute("aria-label",label);stage.append(pane);panes[key]=pane;
 button.addEventListener("click",()=>activate(key));
});
function activate(key){Object.entries(panes).forEach(([name,pane])=>pane.classList.toggle("is-active",name===key));nav.querySelectorAll("button").forEach(button=>button.setAttribute("aria-selected",button.dataset.view===key?"true":"false"));}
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
const canvas=document.createElement("canvas");canvas.className="hud-canvas";canvas.setAttribute("aria-hidden","true");document.body.prepend(canvas);
["tl","tr","bl","br"].forEach(pos=>{const c=document.createElement("i");c.className="hud-corner "+pos;document.body.append(c)});
const boot=document.createElement("div");boot.className="hud-boot";boot.innerHTML='<div class="hud-boot-inner"><div class="hud-boot-title">VERSE//OS</div><div>INITIALISING LITERARY ANALYSIS CORE</div><div class="hud-boot-track"></div><div style="margin-top:10px;color:#7f9695">LOCAL ENVIRONMENT · READY</div></div>';document.body.append(boot);
const workbenchAnchor=document.createElement("div");workbenchAnchor.hidden=true;workbenchAnchor.append(workbench);hud.append(top,nav,stage,footer,workbenchAnchor);main.replaceWith(hud);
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
const ctx=canvas.getContext("2d");let width=0,height=0,raf=0,points=[];
function resize(){const dpr=Math.min(devicePixelRatio||1,1.5);width=innerWidth;height=innerHeight;canvas.width=width*dpr;canvas.height=height*dpr;canvas.style.width=width+"px";canvas.style.height=height+"px";ctx.setTransform(dpr,0,0,dpr,0,0);points=Array.from({length:Math.min(58,Math.floor(width/24))},()=>({x:Math.random()*width,y:Math.random()*height,r:Math.random()*1.3+.3,v:Math.random()*.16+.025,a:Math.random()*.42+.08}));}
function draw(){ctx.clearRect(0,0,width,height);for(const p of points){p.y-=p.v;if(p.y<0){p.y=height;p.x=Math.random()*width;}ctx.fillStyle="rgba(105,232,238,"+p.a+")";ctx.fillRect(p.x,p.y,p.r,p.r);}raf=requestAnimationFrame(draw);}
if(ctx&&!matchMedia("(prefers-reduced-motion: reduce)").matches){resize();draw();addEventListener("resize",resize,{passive:true});}
document.addEventListener("keydown",e=>{if(e.altKey&&e.key>="1"&&e.key<="6"){e.preventDefault();activate(definitions[Number(e.key)-1][0]);}});
const mobile=matchMedia("(max-width:620px)");if(mobile.matches)footer.lastElementChild.textContent="LOCAL ONLY · ALT + 1–6 TO SWITCH";
window.addEventListener("pagehide",()=>cancelAnimationFrame(raf),{once:true});
})();