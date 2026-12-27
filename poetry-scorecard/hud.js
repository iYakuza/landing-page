/* Navigation and small interface behaviors for the statically mounted Scorecard workspace. */
(()=>{
"use strict";
const hud=document.getElementById("scorecardHud");
if(!hud)return;
const nav=hud.querySelector(".hud-nav");
const canvas=document.getElementById("scorecardHudCanvas");
const canvasContext=canvas?.getContext("2d",{alpha:true});
if(canvasContext)hud.classList.add("scorecard-canvas-active");
let canvasFrame=0;
function canvasBounds(node,rootRect){
 if(!node)return null;
 const rect=node.getBoundingClientRect();
 if(!rect.width||!rect.height||getComputedStyle(node).display==="none")return null;
 return {x:rect.left-rootRect.left,y:rect.top-rootRect.top,width:rect.width,height:rect.height};
}
function drawCanvasFrame(bounds,fill,stroke,accent){
 if(!bounds)return;
 const {x,y,width,height}=bounds;
 canvasContext.fillStyle=fill;
 canvasContext.fillRect(x,y,width,height);
 canvasContext.strokeStyle=stroke;
 canvasContext.lineWidth=1;
 canvasContext.strokeRect(x+.5,y+.5,Math.max(0,width-1),Math.max(0,height-1));
 if(!accent)return;
 const corner=Math.max(7,Math.min(18,width*.12,height*.12));
 canvasContext.strokeStyle=accent;
 canvasContext.lineWidth=2;
 canvasContext.beginPath();
 canvasContext.moveTo(x,y+corner);canvasContext.lineTo(x,y);canvasContext.lineTo(x+corner,y);
 canvasContext.moveTo(x+width-corner,y);canvasContext.lineTo(x+width,y);canvasContext.lineTo(x+width,y+corner);
 canvasContext.moveTo(x+width,y+height-corner);canvasContext.lineTo(x+width,y+height);canvasContext.lineTo(x+width-corner,y+height);
 canvasContext.moveTo(x+corner,y+height);canvasContext.lineTo(x,y+height);canvasContext.lineTo(x,y+height-corner);
 canvasContext.stroke();
}
function drawCanvasHud(){
 if(!canvasContext)return;
 const rootRect=hud.getBoundingClientRect();
 const width=Math.max(1,rootRect.width),height=Math.max(1,rootRect.height);
 const ratio=Math.min(window.devicePixelRatio||1,2);
 const pixelWidth=Math.round(width*ratio),pixelHeight=Math.round(height*ratio);
 if(canvas.width!==pixelWidth||canvas.height!==pixelHeight){canvas.width=pixelWidth;canvas.height=pixelHeight;}
 canvasContext.setTransform(ratio,0,0,ratio,0,0);
 canvasContext.clearRect(0,0,width,height);
 canvasContext.fillStyle="rgba(4,13,16,.20)";
 canvasContext.fillRect(0,0,width,height);
 canvasContext.strokeStyle="rgba(105,232,238,.055)";
 canvasContext.lineWidth=1;
 canvasContext.beginPath();
 for(let x=0;x<width;x+=42){canvasContext.moveTo(x+.5,0);canvasContext.lineTo(x+.5,height);}
 for(let y=0;y<height;y+=42){canvasContext.moveTo(0,y+.5);canvasContext.lineTo(width,y+.5);}
 canvasContext.stroke();
 canvasContext.fillStyle="rgba(0,0,0,.035)";
 for(let y=0;y<height;y+=4)canvasContext.fillRect(0,y,width,1);
 const header=canvasBounds(hud.querySelector(".hud-top"),rootRect);
 if(header){
  canvasContext.strokeStyle="rgba(105,232,238,.35)";
  canvasContext.beginPath();canvasContext.moveTo(0,header.y+header.height+.5);canvasContext.lineTo(width,header.y+header.height+.5);canvasContext.stroke();
 }
 const navBounds=canvasBounds(nav,rootRect);
 drawCanvasFrame(navBounds,"rgba(5,16,19,.78)","rgba(105,232,238,.34)","rgba(105,232,238,.65)");
 nav.querySelectorAll('[role="tab"]').forEach(tab=>{
  const bounds=canvasBounds(tab,rootRect);
  if(!bounds)return;
  const selected=tab.getAttribute("aria-selected")==="true";
  drawCanvasFrame(bounds,selected?"rgba(239,240,0,.10)":"rgba(7,18,21,.58)",selected?"rgba(239,240,0,.58)":"rgba(41,65,70,.82)",selected?"#EFF000":null);
  if(selected){canvasContext.fillStyle="#EFF000";canvasContext.fillRect(bounds.x+5,bounds.y+8,2,Math.max(8,bounds.height-16));}
 });
 const stage=hud.querySelector(".hud-stage");
 drawCanvasFrame(canvasBounds(stage,rootRect),"rgba(4,12,15,.34)","rgba(105,232,238,.42)","rgba(239,240,0,.72)");
 const activePanel=hud.querySelector(".hud-pane.is-active > .panel");
 drawCanvasFrame(canvasBounds(activePanel,rootRect),"rgba(7,16,19,.76)","rgba(56,81,87,.9)","rgba(239,240,0,.58)");
 hud.querySelectorAll(".hud-rail .rail-card").forEach(card=>{
  drawCanvasFrame(canvasBounds(card,rootRect),"rgba(5,16,19,.72)","rgba(105,232,238,.28)",null);
 });
}
function scheduleCanvasDraw(){
 if(!canvasContext||canvasFrame)return;
 canvasFrame=requestAnimationFrame(()=>{canvasFrame=0;drawCanvasHud();});
}
const canvasResizeObserver=canvasContext&&"ResizeObserver"in window?new ResizeObserver(scheduleCanvasDraw):null;
if(canvasResizeObserver){
 [hud,...hud.querySelectorAll(".hud-top,.hud-nav,.hud-stage,.hud-pane,.hud-rail,.rail-card")].forEach(node=>canvasResizeObserver.observe(node));
}
const canvasMutationObserver=canvasContext?new MutationObserver(scheduleCanvasDraw):null;
if(canvasMutationObserver)canvasMutationObserver.observe(hud,{subtree:true,attributes:true,attributeFilter:["class","aria-selected","hidden"]});
document.addEventListener("scorecard:workspace",scheduleCanvasDraw);
window.addEventListener("resize",scheduleCanvasDraw,{passive:true});
hud.addEventListener("scroll",scheduleCanvasDraw,true);
scheduleCanvasDraw();

const definitions=[["draft","01"],["analysis","02"],["profile","03"],["versions","04"],["editorial","05"],["reader","06"]];
const panes={};
for(const [key] of definitions){
 const button=document.getElementById("hud-tab-"+key),pane=document.getElementById("hud-pane-"+key);
 if(!button||!pane)return;
 panes[key]=pane;
 button.addEventListener("click",()=>activate(key));
}
function activate(key){
 if(!panes[key])return;
 Object.entries(panes).forEach(([name,pane])=>pane.classList.toggle("is-active",name===key));
 nav.querySelectorAll('[role="tab"]').forEach(button=>{
  const selected=button.dataset.view===key;
  button.setAttribute("aria-selected",selected?"true":"false");
  button.tabIndex=selected?0:-1;
 });
 document.dispatchEvent(new CustomEvent("scorecard:workspace",{detail:{view:key}}));
}
const navBreakpoint=matchMedia("(max-width:560px)");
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
["tl","tr","bl","br"].forEach(pos=>{
 const corner=document.createElement("i");corner.className="hud-corner "+pos;document.body.append(corner);
});
const boot=document.createElement("div");
boot.className="hud-boot";
boot.innerHTML='<div class="hud-boot-inner"><div class="hud-boot-title">VERSE//OS</div><div>INITIALISING LITERARY ANALYSIS CORE</div><div class="hud-boot-track"></div><div style="margin-top:10px;color:#7f9695">LOCAL ENVIRONMENT · READY</div></div>';
document.body.append(boot);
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
window.addEventListener("pagehide",()=>{readoutObserver.disconnect();canvasResizeObserver?.disconnect();canvasMutationObserver?.disconnect();if(canvasFrame)cancelAnimationFrame(canvasFrame);document.removeEventListener("scorecard:workspace",scheduleCanvasDraw);window.removeEventListener("resize",scheduleCanvasDraw);hud.removeEventListener("scroll",scheduleCanvasDraw,true);},{once:true});
})();
