/* Green Dream Cyberdeck shell — shared OS chrome; each route keeps its own application layout. */
(()=>{"use strict";
if(window.__gdCyberdeckMounted)return;
window.__gdCyberdeckMounted=true;
const BASE="/landing-page";
const normalizePath=value=>{let path=value||"/";while(path.length>1&&path.endsWith("/"))path=path.slice(0,-1);return path};
const mount=()=>{
 if(!document.body||document.body.dataset.cyberdeckMounted)return;
 document.body.dataset.cyberdeckMounted="true";
 const path=normalizePath(location.pathname);
 const relative=path.startsWith(BASE)?path.slice(BASE.length)||"/":path;
 const title=(document.title.split(/[|·—]/)[0]||"Green Dream").trim();
 const routeGroups=[
  {label:"NEWS",code:"01",href:BASE+"/",match:relative==="/"||relative==="/404.html"},
  {label:"FILES",code:"02",href:BASE+"/transmissions/",match:["/transmissions","/human-archive","/cv","/poetry-scorecard","/cms"].some(part=>relative.startsWith(part))},
  {label:"NETWORK",code:"03",href:BASE+"/signals/",match:["/signals","/green-dream","/self-integration-map","/secure-your-soul","/capitalism-exe"].some(part=>relative.startsWith(part))}
 ];
 const header=document.createElement("header");header.className="gd-cyberdeck-hud";header.setAttribute("aria-label","Green Dream computer status");
 const brand=document.createElement("a");brand.className="gd-cyberdeck-brand";brand.href=BASE+"/";brand.setAttribute("aria-label","Green Dream home");
 const logo=document.createElement("img");logo.src=BASE+"/assets/va-logo-green-dream.svg";logo.alt="";logo.width=38;logo.height=38;
 const copy=document.createElement("span"),name=document.createElement("strong"),sub=document.createElement("small");
 name.textContent="GREEN DREAM";sub.textContent="PERSONAL INTRANET // VERSE AFTER HOURS";copy.append(name,sub);brand.append(logo,copy);
 const status=document.createElement("div");status.className="gd-cyberdeck-state";const led=document.createElement("i"),statusText=document.createElement("span");
 led.setAttribute("aria-hidden","true");statusText.textContent="LOCAL NODE // ONLINE";const radioLink=document.createElement("a");radioLink.className="gd-cyberdeck-radio";radioLink.href=BASE+"/green-dream/#gd-radio";radioLink.textContent="V/A RADIO";status.append(led,statusText,radioLink);header.append(brand,status);
 const tabs=document.createElement("nav");tabs.className="gd-cyberdeck-tabs";tabs.setAttribute("aria-label","Computer navigation");
 const activeRoute=routeGroups.find(route=>route.match)||routeGroups[0];
 routeGroups.forEach(route=>{const a=document.createElement("a");a.className="gd-cyberdeck-tab";a.href=route.href;a.textContent=route.label;const code=document.createElement("small");code.textContent=route.code;a.append(code);if(route===activeRoute)a.setAttribute("aria-current","page");tabs.append(a)});
 document.body.classList.add("gd-cyberdeck");document.body.prepend(header,tabs);
 const mains=[...document.querySelectorAll("main:not(#vha-manuscript)")].filter(main=>!main.closest("#scorecardHud"));
 mains.forEach(main=>main.classList.add("gd-cyberdeck-main"));
 if(mains.length){
  const main=mains[0];
  if(!main.querySelector(".gd-cyberdeck-windowbar")){
   const bar=document.createElement("div");bar.className="gd-cyberdeck-windowbar";
   const brandCell=document.createElement("div");brandCell.className="gd-cyberdeck-windowbrand";
   const mark=document.createElement("img");mark.src=BASE+"/assets/va-logo-green-dream.svg";mark.alt="";
   const appName=document.createElement("strong");appName.textContent="GREEN DREAM // "+title.toUpperCase();brandCell.append(mark,appName);
   const locationCell=document.createElement("div");locationCell.className="gd-cyberdeck-location";locationCell.textContent="LOCAL INTRANET / "+relative.replace(/^\//,"").replaceAll("/"," / ").toUpperCase();
   const state=document.createElement("div");state.className="gd-cyberdeck-windowstate";state.textContent="APPLICATION // ONLINE";
   bar.append(brandCell,locationCell,state);main.before(bar);
  }
 }
 const rail=document.createElement("div");rail.className="gd-cyberdeck-rail";
 const left=document.createElement("span"),right=document.createElement("strong");
 left.textContent="V/A // "+title.slice(0,46);right.textContent="KNOW YOURSELF TO BE YOURSELF";rail.append(left,right);document.body.append(rail);
 if(relative==="/"){
  const main=mains[0];
  if(main&&!main.querySelector(".gd-cyberdeck-launcher")){
   const apps=[
    ["GD","GREEN DREAM","green-dream/","Project environment"],["TX","TRANSMISSIONS","transmissions/","Writing and media"],
    ["HA","HUMAN ARCHIVE","human-archive/","Personal records"],["S","SIGNALS","signals/","Community network"],
    ["IA","INNER ATLAS","self-integration-map/","Self-exploration"],["PS","POETRY SCORECARD","poetry-scorecard/","Literary workstation"],
    ["CV","PERSONNEL FILE","cv/","Professional profile"],["MK","MIKOSHI","secure-your-soul/","Secure your soul"],
    ["EXE","CAPITALISM.EXE","capitalism-exe/","System dossiers"],["CMS","CREATOR WORKSHOP","cms/","Publishing tools"]
   ];
   const panel=document.createElement("section");panel.className="gd-cyberdeck-launcher";panel.setAttribute("aria-labelledby","gd-cyberdeck-launcher-title");
   const head=document.createElement("div");head.className="gd-cyberdeck-launcher-head";const eyebrow=document.createElement("span"),heading=document.createElement("h1");
   eyebrow.textContent="LOCAL INTRANET // APPLICATION DIRECTORY";heading.id="gd-cyberdeck-launcher-title";heading.textContent="Select an application";head.append(eyebrow,heading);
   const grid=document.createElement("div");grid.className="gd-cyberdeck-app-grid";
   apps.forEach(([symbol,label,route,description],index)=>{
    const a=document.createElement("a");a.className="gd-cyberdeck-app";a.href=BASE+"/"+route;
    const icon=document.createElement("span");icon.className="gd-cyberdeck-app-icon";icon.setAttribute("aria-hidden","true");icon.textContent=symbol;
    const copy=document.createElement("span");copy.className="gd-cyberdeck-app-copy";const strong=document.createElement("strong"),small=document.createElement("small"),number=document.createElement("i");
    strong.textContent=label;small.textContent=description;number.textContent=String(index+1).padStart(2,"0");copy.append(strong,small);a.append(icon,copy,number);grid.append(a);
   });
   panel.append(head,grid);main.prepend(panel);
  }
 }
};
const css=document.createElement("link");css.rel="stylesheet";css.href=BASE+"/shared/cyberdeck.css?v=20261229-cyberdeck-v2";document.head.append(css);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();