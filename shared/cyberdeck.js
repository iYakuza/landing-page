/* Green Dream Cyberdeck shell: navigation chrome only; page applications retain ownership of their content. */
(()=>{"use strict";
if(window.__gdCyberdeckMounted)return;
window.__gdCyberdeckMounted=true;
const mount=()=>{
 if(!document.body||document.body.dataset.cyberdeckMounted)return;
 document.body.dataset.cyberdeckMounted="true";
 let path=location.pathname;
 while(path.length>1&&path.endsWith("/"))path=path.slice(0,-1);
 const title=document.title.split(/[|·—]/)[0].trim()||"Green Dream";
 const routes=[
  {label:"NEWS",href:"/landing-page/",match:path==="/landing-page"||path==="/"},
  {label:"FILES",href:"/landing-page/transmissions/",match:["transmissions","human-archive","/cv","poetry-scorecard","/cms"].some(x=>path.includes(x))},
  {label:"NETWORK",href:"/landing-page/signals/",match:["signals","green-dream","self-integration-map","secure-your-soul","capitalism-exe"].some(x=>path.includes(x))}
 ];
 const header=document.createElement("header");header.className="gd-cyberdeck-hud";header.setAttribute("aria-label","Green Dream computer interface");
 const brand=document.createElement("a");brand.className="gd-cyberdeck-brand";brand.href="/landing-page/";brand.setAttribute("aria-label","Green Dream home");
 const logo=document.createElement("img");logo.src="/landing-page/assets/va-logo-green-dream.svg";logo.alt="";logo.width=37;logo.height=37;
 const copy=document.createElement("span"),name=document.createElement("strong"),sub=document.createElement("small");
 name.textContent="GREEN DREAM";sub.textContent="PERSONAL INTRANET // VERSE AFTER HOURS";copy.append(name,sub);brand.append(logo,copy);
 const tabs=document.createElement("nav");tabs.className="gd-cyberdeck-tabs";tabs.setAttribute("aria-label","Computer navigation");
 routes.forEach(route=>{const a=document.createElement("a");a.className="gd-cyberdeck-tab";a.href=route.href;a.textContent=route.label;if(route.match)a.setAttribute("aria-current","page");tabs.append(a)});
 const status=document.createElement("div");status.className="gd-cyberdeck-state";const led=document.createElement("i"),statusText=document.createElement("span");
 led.setAttribute("aria-hidden","true");statusText.textContent="LOCAL NODE // ONLINE";status.append(led,statusText);header.append(brand,tabs,status);
 const rail=document.createElement("div");rail.className="gd-cyberdeck-rail";const left=document.createElement("span"),right=document.createElement("strong");
 left.textContent="V/A // "+title.slice(0,46);right.textContent="KNOW YOURSELF TO BE YOURSELF";rail.append(left,right);
 document.body.classList.add("gd-cyberdeck");document.body.prepend(header);document.body.append(rail);
 document.querySelectorAll("main").forEach(main=>main.classList.add("gd-cyberdeck-main"));
 if(path==="/landing-page"){
  const main=document.querySelector("main");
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
    const a=document.createElement("a");a.className="gd-cyberdeck-app";a.href="/landing-page/"+route;
    const icon=document.createElement("span");icon.className="gd-cyberdeck-app-icon";icon.setAttribute("aria-hidden","true");icon.textContent=symbol;
    const copy=document.createElement("span");copy.className="gd-cyberdeck-app-copy";const strong=document.createElement("strong"),small=document.createElement("small"),number=document.createElement("i");
    strong.textContent=label;small.textContent=description;number.textContent=String(index+1).padStart(2,"0");copy.append(strong,small);a.append(icon,copy,number);grid.append(a);
   });
   panel.append(head,grid);main.prepend(panel);
  }
 }
};
const css=document.createElement("link");css.rel="stylesheet";css.href="/landing-page/shared/cyberdeck.css?v=20261229-2077-3";document.head.append(css);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();