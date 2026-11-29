/* Shared in-world navigation shell and accessible world map. */
(() => {
  if (document.documentElement.dataset.gameUiReady === "true") return;
  document.documentElement.dataset.gameUiReady = "true";
  document.body.classList.add("vha-game-interface");
  // A dedicated viewport layer avoids body pseudo-element and nested stacking-context bugs.
  let crystalBlurLayer=document.getElementById("vha-crystal-blur-layer");
  if(!crystalBlurLayer){
    crystalBlurLayer=document.createElement("div");
    crystalBlurLayer.id="vha-crystal-blur-layer";
    crystalBlurLayer.setAttribute("aria-hidden","true");
    document.body.appendChild(crystalBlurLayer);
  }

  const path = location.pathname.replace(/\/+$/, "") || "/";
  const pageMap = [
    ["/landing-page/secure-your-soul", "SECURE YOUR SOUL", "RESTRICTED PROGRAM"],
    ["/landing-page/human-archive", "HUMAN ARCHIVE", "PERSONAL RECORDS"],
    ["/landing-page/green-dream", "GREEN DREAM", "EXPLORATION ZONE"],
    ["/landing-page/transmissions/the-awakening", "THE AWAKENING", "MOVEMENT 01"],
    ["/landing-page/transmissions/the-descent", "THE DESCENT", "MOVEMENT 02"],
    ["/landing-page/transmissions/the-reconnection", "THE RECONNECTION", "MOVEMENT 03"],
    ["/landing-page/transmissions/the-transformation", "THE TRANSFORMATION", "MOVEMENT 04"],
    ["/landing-page/transmissions/the-return", "THE RETURN", "MOVEMENT 05"],
    ["/landing-page/transmissions", "TRANSMISSIONS", "SIGNAL ARCHIVE"],
    ["/landing-page/signals", "THE CIRCLE", "COMMUNITY CHANNEL"],
    ["/landing-page/cv", "CV", "PERSONNEL FILE"],
    ["/landing-page/cms", "CREATOR WORKSHOP", "PRIVATE ACCESS"]
  ];
  const current = pageMap.find(([prefix]) => path.startsWith(prefix)) || ["", "EGO", "PERSONAL NODE"];
  // VAH- the same public route drives both the star map and storybook journey.
  const routes = (window.VAH_PUBLIC_ROUTE_CONFIG || []).map(item =>
    [item.nodeName, item.descriptor, item.href, item.key, item.group]
  );
  // Remove the page-level header entirely. The shared bottom navigation remains the sole global navigation.
  document.querySelectorAll("body header, .masthead, .mast, .ha-nav, .gd-nav, .toplinks, .vha-main-nav").forEach(el=>el.remove());
  // Reuse the homepage Crystal dock rendered by the initial HTML to avoid a second visual transition.
  const viewerTools=document.getElementById("vha-viewer-tools");
  const existingBottom=viewerTools?.querySelector(".ego-bottom-hud.vha-universal-nav");
  document.querySelectorAll(".ego-bottom-hud").forEach(el=>{if(el!==existingBottom)el.remove()});

  const bottom=existingBottom||document.createElement("div");
  bottom.className="ego-bottom-hud vha-universal-nav";
  bottom.setAttribute("role","navigation");
  bottom.setAttribute("aria-label","Main navigation");
  const mapButton=bottom.querySelector(".vha-map-toggle")||document.createElement("button");
  mapButton.type="button";mapButton.className="vha-map-toggle";
  mapButton.setAttribute("aria-expanded","true");mapButton.setAttribute("aria-controls","vha-world-map");
  mapButton.setAttribute('aria-label','Open world constellation');mapButton.title='Open world constellation';mapButton.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 3 37 16 24 45 11 16 24 3Z"/><path d="M11 16h26M24 3v42M11 16l13 10 13-10"/></svg>';
  if(mapButton.parentNode!==bottom)bottom.appendChild(mapButton);
  if(viewerTools){
    if(bottom.parentNode!==viewerTools)viewerTools.insertBefore(bottom,viewerTools.querySelector(".vha-tools-side.vha-tools-right"));
  }else if(!bottom.isConnected){
    document.body.appendChild(bottom);
  }

  const map=document.createElement("div");
  map.className="vha-world-map";map.id="vha-world-map";map.hidden=true;
  // Static-site inventory guard: canonical URLs are defined once in shared/storybook/routes.js.
  // Kept here as documentation only; navigation is generated from publicRouteConfig.
  // "/landing-page/transmissions/" "/landing-page/signals/"
  // "/landing-page/transmissions/the-awakening/" "/landing-page/transmissions/the-descent/"
  // "/landing-page/transmissions/the-reconnection/" "/landing-page/transmissions/the-transformation/"
  // "/landing-page/transmissions/the-return/"
  const publicRouteConfig = window.VAH_PUBLIC_ROUTE_CONFIG || [];
  const journeySteps = publicRouteConfig.slice(0, -1).map((item, index) => {
    const next = publicRouteConfig[index + 1];
    return [
      (new URL(item.href, location.href).pathname.replace(/\/+$/, "") || "/"),
      next.nodeName,
      next.context,
      next.href
    ];
  });
  const nextJourney = journeySteps.find(([route]) => path === route);
  const journeyMarkup = nextJourney
    ? '<div class="vha-journey-note" hidden><span>NEXT PART OF THE JOURNEY</span><strong>' + nextJourney[1] + '</strong><p>' + nextJourney[2] + '</p><a href="' + nextJourney[3] + '">CONTINUE THE JOURNEY ↗</a></div>'
    : '<div class="vha-journey-note" hidden><span>THE JOURNEY CONTINUES</span><strong>Choose the next trace.</strong><p>Follow a point in the constellation to continue exploring.</p></div>';
  map.innerHTML='<div class="vha-constellation-heading"><span>GREEN DREAM / LIVE NAVIGATION</span><strong>THE LIVING SKY</strong><small>12 STARS · 12 DESTINATIONS · DRAG TO REPOSITION</small></div><div class="vha-constellation-field" aria-label="Website constellation"><svg class="vha-constellation-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 430" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Twelve interconnected website destinations"><defs><filter id="vha-star-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter><radialGradient id="vha-star-fill"><stop stop-color="#fff" stop-opacity=".98"/><stop offset=".38" stop-color="#EFF000" stop-opacity=".94"/><stop offset="1" stop-color="#EFF000" stop-opacity=".26"/></radialGradient></defs><g class="vha-constellation-lines"><polyline class="vha-constellation-route vha-route-main" points=""/><polyline class="vha-constellation-route vha-route-movements" points=""/></g><g class="vha-map-destinations"></g></svg></div>' + journeyMarkup;
  document.body.appendChild(map);

  // Keep the SVG map, Crystal dock, body state and storybook listener in sync.
  // This is the single visibility switch used by every map interaction.
  function setConstellationVisible(visible){
    const open=Boolean(visible);
    map.hidden=!open;
    map.dataset.open=String(open);
    mapButton.setAttribute("aria-expanded",String(open));
    mapButton.setAttribute("aria-label",open?"Close website constellation":"Open website constellation");
    mapButton.title=open?"Close website constellation":"Open website constellation";
    const tools=document.getElementById("vha-viewer-tools");
    if(tools){
      tools.dataset.open=String(open);
      tools.setAttribute("aria-expanded",String(open));
    }
    document.body.classList.toggle("vha-crystal-open",open);
    crystalBlurLayer.hidden=!open;
    window.VHACrystal?.setOpen(open,"constellation");
    document.dispatchEvent(new CustomEvent("vha-crystal-mode-change",{detail:{open}}));
  }
  const constellationStyle=document.createElement("style");
  constellationStyle.id="vha-svg-constellation-style";
  constellationStyle.textContent=[
    '#vha-world-map{position:fixed!important;inset:0!important;z-index:2147482995!important;display:block!important;overflow:hidden!important;padding:0!important;margin:0!important;background:radial-gradient(ellipse at 50% 46%,rgba(35,58,27,.42),transparent 56%),rgba(2,7,4,.83)!important;backdrop-filter:blur(12px)}',
    '#vha-world-map[hidden]{display:none!important}',
    '#vha-world-map .vha-constellation-heading{position:fixed;z-index:4;top:clamp(16px,3.8vh,38px);left:clamp(18px,4vw,54px);display:grid;gap:6px;pointer-events:none;text-shadow:0 2px 12px #000}',
    '#vha-world-map .vha-constellation-heading span{color:rgba(239,240,0,.82);font:9px/1.2 ui-monospace,Consolas,monospace;letter-spacing:.2em}',
    '#vha-world-map .vha-constellation-heading strong{color:#f0f3e7;font:500 clamp(20px,3vw,34px)/1 Georgia,serif;letter-spacing:.02em}',
    '#vha-world-map .vha-constellation-heading small{color:rgba(218,229,205,.68);font:8px/1.4 ui-monospace,Consolas,monospace;letter-spacing:.12em}',
    '#vha-world-map .vha-constellation-field{position:absolute!important;inset:0!important;display:grid!important;place-items:center!important;pointer-events:none!important}',
    '#vha-world-map .vha-constellation-svg{display:block!important;width:min(100vw,calc(100dvh * 1.488372))!important;height:min(100dvh,calc(100vw * .671875))!important;max-width:100%!important;max-height:100%!important;overflow:visible!important;pointer-events:auto!important;touch-action:none!important}',
    '#vha-world-map .vha-constellation-lines{position:static!important;inset:auto!important;width:auto!important;height:auto!important;opacity:1!important;pointer-events:none!important}',
    '#vha-world-map .vha-constellation-route{fill:none!important;stroke:#EFF000!important;stroke-width:1.35!important;stroke-opacity:.66!important;stroke-dasharray:3 7!important;vector-effect:non-scaling-stroke!important;filter:drop-shadow(0 0 4px rgba(239,240,0,.3))}',
    '#vha-world-map .vha-route-movements{stroke:#d9e86a!important;stroke-opacity:.58!important;stroke-dasharray:2 6!important}',
    '#vha-world-map .vha-map-destinations{position:static!important;inset:auto!important;display:inline!important;width:auto!important;height:auto!important;max-width:none!important;pointer-events:none!important}',
    '#vha-world-map .vha-map-node{position:static!important;left:auto!important;top:auto!important;display:inline!important;width:auto!important;height:auto!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;overflow:visible!important;pointer-events:all!important;cursor:grab!important;touch-action:none!important;user-select:none!important;-webkit-user-select:none!important;color:#EFF000!important}',
    '#vha-world-map .vha-map-node.is-dragging{cursor:grabbing!important}',
    '#vha-world-map .vha-star-hit{fill:transparent!important;stroke:transparent!important;stroke-width:24!important}',
    '#vha-world-map .vha-star-shape{fill:url(#vha-star-fill)!important;stroke:#EFF000!important;stroke-width:1.25!important;filter:url(#vha-star-glow)!important;transition:filter .15s,transform .15s}',
    '#vha-world-map .vha-star-core{fill:#fff!important;stroke:#EFF000!important;stroke-width:.7!important;filter:drop-shadow(0 0 6px rgba(255,255,255,.9))}',
    '#vha-world-map .vha-star-label{fill:rgba(231,239,216,.78)!important;stroke:#030705!important;stroke-width:2.4px!important;paint-order:stroke!important;font:8px/1 ui-monospace,Consolas,monospace!important;letter-spacing:1px!important;pointer-events:none!important;opacity:.72!important;transition:opacity .15s}',
    '#vha-world-map .vha-map-node:hover .vha-star-shape,#vha-world-map .vha-map-node:focus-visible .vha-star-shape{filter:drop-shadow(0 0 7px rgba(239,240,0,.95)) drop-shadow(0 0 17px rgba(239,240,0,.48))!important;transform:scale(1.3)}',
    '#vha-world-map .vha-map-node:hover .vha-star-label,#vha-world-map .vha-map-node:focus-visible .vha-star-label{opacity:1!important;fill:#fff!important}',
    '#vha-world-map .vha-map-node.is-current .vha-star-shape{fill:#fff!important;stroke:#fff!important;filter:drop-shadow(0 0 8px #fff) drop-shadow(0 0 22px rgba(239,240,0,.8))!important}',
    '#vha-world-map .vha-map-node.is-current .vha-star-label{opacity:1!important;fill:#fff!important}',
    '#vha-world-map .vha-journey-note{z-index:5}',
    '@media(max-width:640px){#vha-world-map .vha-constellation-heading{top:12px;left:14px;gap:4px}#vha-world-map .vha-constellation-heading span{font-size:7px}#vha-world-map .vha-constellation-heading strong{font-size:22px}#vha-world-map .vha-constellation-heading small{font-size:6px;letter-spacing:.07em}#vha-world-map .vha-star-label{font-size:10px!important;letter-spacing:.5px!important}}',
    '@media(prefers-reduced-motion:reduce){#vha-world-map .vha-star-shape,#vha-world-map .vha-star-label{transition:none!important}}'
  ].join("\n");
  document.head.appendChild(constellationStyle);
  const destinationList=map.querySelector(".vha-map-destinations");
  const constellationField=map.querySelector(".vha-constellation-field");
  const constellationRoutes={
    main:publicRouteConfig.filter(item=>item.group==="main").map(item=>item.key),
    movements:publicRouteConfig.filter(item=>item.group==="movement"||item.movementHub===true).map(item=>item.key)
  };
  const constellationPaths={
    main:map.querySelector(".vha-route-main"),
    movements:map.querySelector(".vha-route-movements")
  };
  // Ursa Major is the default layout. Coordinates are SVG viewBox units
  // (640 x 430), matching the order in shared/storybook/routes.js.
  const defaultStarPositions={
    ego:{x:128,y:124.7},archive:{x:192,y:98.9},garden:{x:262.4,y:116.1},transmissions:{x:332.8,y:150.5},
    awakening:{x:403.2,y:184.9},descent:{x:460.8,y:236.5},reconnection:{x:512,y:292.4},transformation:{x:390.4,y:275.2},return:{x:307.2,y:236.5},
    circle:{x:230.4,y:210.7},secure:{x:160,y:189.2},cv:{x:121.6,y:249.4}
  };
  const constellationPositionKey="stars-v5-svg-640x430-ursa-major";
  let savedStarPositions={};
  try{
    savedStarPositions=JSON.parse(localStorage.getItem(constellationPositionKey)||"{}")||{};
    if(!Object.keys(savedStarPositions).length){
      const legacy=JSON.parse(localStorage.getItem("stars-v3-journey-tree")||"{}")||{};
      Object.entries(legacy).forEach(([key,value])=>{
        if(value&&Number.isFinite(value.x)&&Number.isFinite(value.y)){
          savedStarPositions[key]={x:value.x*6.4,y:value.y*4.3};
        }
      });
      if(Object.keys(savedStarPositions).length)localStorage.setItem(constellationPositionKey,JSON.stringify(savedStarPositions));
    }
  }catch{}
  const SVG_NS="http://www.w3.org/2000/svg";
  const knownNodeKeys=new Set(routes.map(route=>route[3]));
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  function getStarPosition(key){
    const value=savedStarPositions[key]||defaultStarPositions[key]||{x:320,y:215};
    return {x:clamp(Number(value.x)||320,22,618),y:clamp(Number(value.y)||215,22,408)};
  }
  function persistStarPositions(){
    try{localStorage.setItem(constellationPositionKey,JSON.stringify(savedStarPositions))}catch{}
  }
  function svgElement(name,attributes,parent){
    const element=document.createElementNS(SVG_NS,name);
    Object.entries(attributes||{}).forEach(([key,value])=>element.setAttribute(key,String(value)));
    if(parent)parent.appendChild(element);
    return element;
  }
  function renderStarPosition(key,node){
    const position=getStarPosition(key);
    node.setAttribute("transform","translate("+position.x.toFixed(2)+" "+position.y.toFixed(2)+")");
  }
  function updateConstellationRoute(){
    Object.entries(constellationRoutes).forEach(([group,keys])=>{
      const route=constellationPaths[group];
      if(!route)return;
      const points=keys.map(key=>{
        const position=getStarPosition(key);
        return position.x.toFixed(2)+","+position.y.toFixed(2);
      }).join(" ");
      route.setAttribute("points",points);
    });
  }
  const svg=map.querySelector(".vha-constellation-svg");
  function pointerToSvgPoint(event){
    const matrix=svg?.getScreenCTM();
    if(!matrix)return null;
    const point=svg.createSVGPoint();
    point.x=event.clientX;point.y=event.clientY;
    return point.matrixTransform(matrix.inverse());
  }
  let activeStar=null,suppressStarClickUntil=0;
  window.addEventListener("pointermove",event=>{
    const drag=activeStar;
    if(!drag||event.pointerId!==drag.pointerId)return;
    const point=pointerToSvgPoint(event);
    if(!point)return;
    const dx=point.x-drag.pointerStartX,dy=point.y-drag.pointerStartY;
    if(!drag.moved&&Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;
    if(!drag.moved)return;
    const x=clamp(drag.originX+dx,22,618);
    const y=clamp(drag.originY+dy,22,408);
    savedStarPositions[drag.key]={x,y};
    renderStarPosition(drag.key,drag.node);
    updateConstellationRoute();
    if(event.cancelable)event.preventDefault();
  },{passive:false});
  window.addEventListener("pointerup",finishConstellationDrag);
  window.addEventListener("pointercancel",finishConstellationDrag);
  window.addEventListener("blur",()=>finishConstellationDrag());
  function finishConstellationDrag(event){
    const drag=activeStar;
    if(!drag||(event&&event.pointerId!==drag.pointerId))return;
    activeStar=null;
    drag.node.classList.remove("is-dragging");
    if(drag.moved){
      suppressStarClickUntil=Date.now()+450;
      document.body.dataset.vhaStarDragClickUntil=String(suppressStarClickUntil);
      persistStarPositions();
    }
  }
  routes.forEach(([name,descriptor,href,key,group])=>{
    const link=svgElement("a",{class:"vha-map-node","data-node":key,"data-route-group":group||"main",href,tabindex:"0",focusable:"true"},destinationList);
    const target=new URL(href,location.href).pathname.replace(/\/+$/,"")||"/";
    if(target===path){link.classList.add("is-current");link.setAttribute("aria-current","page")}
    link.setAttribute("aria-label",name+" — "+descriptor+" — drag to reposition");
    link.setAttribute("transform","translate(320 215)");
    const mark=svgElement("g",{class:"vha-star-mark"},link);
    svgElement("circle",{class:"vha-star-hit",r:"17"},mark);
    svgElement("path",{class:"vha-star-shape",d:"M0 -11.5 2.9 -3.1 11.5 0 2.9 3.1 0 11.5 -2.9 3.1 -11.5 0 -2.9 -3.1Z"},mark);
    svgElement("circle",{class:"vha-star-core",r:"2.15"},mark);
    const label=svgElement("text",{class:"vha-star-label",x:"17",y:"-5"},mark);
    label.textContent=name.toUpperCase();
    const title=svgElement("title",{},link);
    title.textContent=name+" — "+descriptor+". Drag this star to rearrange the connected constellation.";
    renderStarPosition(key,link);
    destinationList.appendChild(link);
    link.addEventListener("pointerdown",event=>{
      if(event.pointerType==="mouse"&&event.button!==0)return;
      const point=pointerToSvgPoint(event);
      if(!point)return;
      const position=getStarPosition(key);
      activeStar={node:link,key,pointerId:event.pointerId,moved:false,pointerStartX:point.x,pointerStartY:point.y,originX:position.x,originY:position.y};
      link.classList.add("is-dragging");
      try{link.setPointerCapture(event.pointerId)}catch{}
      event.preventDefault();
      event.stopPropagation();
    });
    link.addEventListener("click",event=>{
      if(Date.now()<suppressStarClickUntil){
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    },true);
  });
  updateConstellationRoute();
  map.addEventListener("click",event=>{
    if(event.target.closest(".vha-map-node,.vha-journey-note,.vha-constellation-presets"))return;
    if(activeStar)return;
    setConstellationVisible(false);
    journeyNote?.setAttribute("hidden","");
    const tools=document.getElementById("vha-viewer-tools");
    if(tools){tools.dataset.open="false";tools.setAttribute("aria-expanded","false");}
  });
  map.vhaConstellation = {
    updateRoute:updateConstellationRoute,
    storageKey:constellationPositionKey,
    getSavedPositions:()=>savedStarPositions,
    setPositions:(positions,patternName)=>{
      Object.entries(positions||{}).forEach(([key,value])=>{
        if(!knownNodeKeys.has(key)||!value||!Number.isFinite(value.x)||!Number.isFinite(value.y))return;
        savedStarPositions[key]={x:clamp(value.x,22,618),y:clamp(value.y,22,408)};
        const node=destinationList.querySelector('[data-node="'+key+'"]');
        if(node)renderStarPosition(key,node);
      });
      persistStarPositions();
      updateConstellationRoute();
      if(patternName)map.dataset.activeConstellation=patternName;
    }
  };
  document.dispatchEvent(new CustomEvent("vha-constellation-ready",{detail:{map}}));
  const isHome=path==="/landing-page"||path==="/";
  let entryIntro=false;
  entryIntro=isHome
  const journeyNote=map.querySelector(".vha-journey-note");
  if(journeyNote){
    journeyNote.setAttribute("role","group");
    journeyNote.setAttribute("aria-label","Next part of the journey. Drag to reposition.");
    const positionKey="vha-journey-note-position";
    try{
      const saved=JSON.parse(localStorage.getItem(positionKey)||"null");
      if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)){
        journeyNote.style.left=Math.max(8,Math.min(innerWidth-300,saved.x))+"px";
        journeyNote.style.top=Math.max(8,Math.min(innerHeight-journeyNote.offsetHeight-8,saved.y))+"px";
        journeyNote.style.transform="none";
      }
    }catch{}
    let dragging=false,moved=false,startX=0,startY=0,originX=0,originY=0;
    journeyNote.addEventListener("pointerdown",event=>{
      if(event.target.closest("a,button"))return;
      dragging=true;moved=false;startX=event.clientX;startY=event.clientY;
      const rect=journeyNote.getBoundingClientRect();originX=rect.left;originY=rect.top;
      journeyNote.style.left=originX+"px";journeyNote.style.top=originY+"px";journeyNote.style.transform="none";
      journeyNote.setPointerCapture(event.pointerId);
      journeyNote.classList.add("is-dragging");
    });
    journeyNote.addEventListener("pointermove",event=>{
      if(!dragging)return;
      const dx=event.clientX-startX,dy=event.clientY-startY;
      if(Math.abs(dx)+Math.abs(dy)>3)moved=true;
      if(!moved)return;
      journeyNote.style.left=Math.max(8,Math.min(innerWidth-journeyNote.offsetWidth-8,originX+dx))+"px";
      journeyNote.style.top=Math.max(8,Math.min(innerHeight-journeyNote.offsetHeight-8,originY+dy))+"px";
      journeyNote.style.transform="none";
    });
    const finishJourneyDrag=()=>{
      if(!dragging)return;
      dragging=false;journeyNote.classList.remove("is-dragging");
      if(moved){
        try{const rect=journeyNote.getBoundingClientRect();localStorage.setItem(positionKey,JSON.stringify({x:rect.left,y:rect.top}))}catch{}
      }
    };
    journeyNote.addEventListener("pointerup",finishJourneyDrag);
    journeyNote.addEventListener("pointercancel",finishJourneyDrag);
  }
  if(entryIntro){
    document.body.classList.add("vha-entry-intro");
    map.hidden=true;mapButton.setAttribute("aria-expanded","false");
    let prompt=document.getElementById("vha-entry-prompt");
    if(!prompt){
      prompt=document.createElement("div");prompt.id="vha-entry-prompt";
      prompt.innerHTML="<span>AN UNFINISHED RECORD</span><small class=\"vha-entry-subline\">A personal project exploring identity, creativity, knowledge and technology.</small>";
      document.body.appendChild(prompt);
    }
    mapButton.setAttribute("aria-label","Enter the constellation");mapButton.title="Enter the constellation";
  }else{
    // The constellation and expanded viewer tools share one state: both begin docked.
    setConstellationVisible(false);
    journeyNote.hidden=true;
  }
  mapButton.addEventListener("click",()=>{
    if(document.body.classList.contains("vha-entry-intro")){
      document.body.classList.remove("vha-entry-intro");
      document.getElementById("vha-entry-prompt")?.remove();
      try{sessionStorage.setItem("vha-entry-intro-seen","true")}catch{}
      setConstellationVisible(true);
      journeyNote.hidden=false;
      return;
    }
    const toolsOpen=document.getElementById("vha-viewer-tools")?.dataset.open==="true";
    setConstellationVisible(toolsOpen);
    journeyNote.hidden=!toolsOpen;
  });
  document.addEventListener("click",event=>{
    if(map.hidden)return;
    if(event.target.closest("#vha-viewer-tools,.vha-map-node,.vha-journey-note,.vha-constellation-presets,#gd-radio,.vha-creator-workshop-star,.vha-changelog-panel"))return;
    setConstellationVisible(false);
    journeyNote.hidden=true;
    const tools=document.getElementById("vha-viewer-tools");
    if(tools){tools.dataset.open="false";tools.setAttribute("aria-expanded","false");}
  },true);
  document.addEventListener("vha-tools-state-change",event=>{
    const open=Boolean(event.detail?.open);
    if(document.body.classList.contains("vha-entry-intro")&&open){
      document.body.classList.remove("vha-entry-intro");
      document.getElementById("vha-entry-prompt")?.remove();
      try{sessionStorage.setItem("vha-entry-intro-seen","true")}catch{}
    }
    setConstellationVisible(open);
    journeyNote.hidden=!open;
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&!map.hidden){
      setConstellationVisible(false);
      journeyNote.hidden=true;
      const tools=document.getElementById("vha-viewer-tools");
      if(tools){tools.dataset.open="false";tools.setAttribute("aria-expanded","false")}
    }
  });
  document.querySelectorAll("nav a[href]").forEach(link=>{
    try{const target=new URL(link.href,location.href);if(target.origin===location.origin&&(target.pathname.replace(/\/+$/,"")||"/")===path){link.classList.add("active");link.setAttribute("aria-current","page")}}catch{}
  });
  const main=document.querySelector("main,#main,.posts-main,.song-main,.cv-shell,.ha-main,.sy-main");
  if(main&&!main.querySelector(":scope > .game-page-tag")){
    const tag=document.createElement("div");tag.className="game-page-tag";tag.textContent=current[1]+" / "+current[2];main.insertBefore(tag,main.firstChild);
  }
  const footer=document.querySelector("footer,.gd-footer,.ha-footer");
  if(footer&&!footer.querySelector(".game-bottomline")){
    const line=document.createElement("div");line.className="game-bottomline";
    line.innerHTML="<span>V/A INTERFACE · BUILD 02</span><span>YOUR STORY REMAINS YOURS</span>";footer.appendChild(line);
  }

  // Replace the footer return link with a draggable, dismissible surface control.
  const returnLink=[...document.querySelectorAll("footer a")].find(a=>a.textContent.trim()==="RETURN TO THE SURFACE ↑");
  if(returnLink){
    returnLink.remove();
    const dock=document.createElement("div");
    dock.id="vha-surface-dock";
    dock.innerHTML='<a class="vha-surface-link" href="/landing-page/" aria-label="Return to the surface">RETURN TO THE SURFACE <span aria-hidden="true">↑</span></a><button class="vha-surface-hide" type="button" aria-label="Hide return button" title="Hide">×</button>';
    const restore=document.createElement("button");
    restore.id="vha-surface-restore";
    restore.type="button";
    restore.textContent="↑";
    restore.setAttribute("aria-label","Show return to the surface button");
    restore.title="Show return button";
    document.body.append(dock,restore);
    const saved=(()=>{try{return JSON.parse(localStorage.getItem("vha-surface-dock-position")||"null")}catch{return null}})();
window.VHACrystal?.registerTool({id:"constellation",label:"CONSTELLATION",description:"Open or close the website navigation constellation.",presentation:"overlay",run:()=>document.querySelector(".vha-map-toggle")?.click()});
    if(saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)){
      dock.style.left=Math.max(8,Math.min(innerWidth-150,saved.x))+"px";
      dock.style.top=Math.max(8,Math.min(innerHeight-48,saved.y))+"px";
      dock.style.right="auto";dock.style.bottom="auto";
    }
    let hidden=false,dragging=false,moved=false,startX=0,startY=0,originX=0,originY=0;
    const hide=dock.querySelector(".vha-surface-hide");
    const link=dock.querySelector(".vha-surface-link");
    hide.addEventListener("click",()=>{hidden=true;dock.hidden=true;restore.hidden=false});
    restore.addEventListener("click",()=>{hidden=false;dock.hidden=false;restore.hidden=true});
    dock.addEventListener("pointerdown",event=>{
      if(event.target.closest("button"))return;
      dragging=true;moved=false;startX=event.clientX;startY=event.clientY;
      const rect=dock.getBoundingClientRect();originX=rect.left;originY=rect.top;
      dock.setPointerCapture(event.pointerId);
    });
    dock.addEventListener("pointermove",event=>{
      if(!dragging)return;
      const dx=event.clientX-startX,dy=event.clientY-startY;
      if(Math.abs(dx)+Math.abs(dy)>5)moved=true;
      if(!moved)return;
      dock.style.left=Math.max(8,Math.min(innerWidth-dock.offsetWidth-8,originX+dx))+"px";
      dock.style.top=Math.max(8,Math.min(innerHeight-dock.offsetHeight-8,originY+dy))+"px";
      dock.style.right="auto";dock.style.bottom="auto";
    });
    const stopDrag=()=>{
      if(!dragging)return;dragging=false;
      if(moved){try{const rect=dock.getBoundingClientRect();localStorage.setItem("vha-surface-dock-position",JSON.stringify({x:rect.left,y:rect.top}))}catch{}}
    };
    dock.addEventListener("pointerup",stopDrag);
    dock.addEventListener("pointercancel",stopDrag);
    link.addEventListener("click",event=>{if(moved){event.preventDefault();moved=false}});
    restore.hidden=true;
    const style=document.createElement("style");
    style.id="vha-surface-dock-style";
    style.textContent=`
      #vha-surface-dock{position:fixed;z-index:2147482998;right:18px;bottom:22px;display:flex;align-items:center;gap:5px;padding:5px 6px 5px 12px;border:1px solid rgba(185,215,122,.28);background:rgba(5,12,8,.82);box-shadow:0 5px 22px rgba(0,0,0,.28);backdrop-filter:blur(9px);touch-action:none;cursor:grab;user-select:none}
      #vha-surface-dock:active{cursor:grabbing}
      #vha-surface-dock[hidden],#vha-surface-restore[hidden]{display:none!important}
      #vha-surface-dock .vha-surface-link{color:rgba(220,235,207,.82);font:8px/1.3 ui-monospace,monospace;letter-spacing:.13em;text-decoration:none;white-space:nowrap}
      #vha-surface-dock .vha-surface-link span{color:#c8dca7;margin-left:4px}
      #vha-surface-dock .vha-surface-hide{width:19px;height:19px;padding:0;border:0;background:transparent;color:rgba(198,211,193,.52);font:15px/1 Arial;cursor:pointer}
      #vha-surface-dock .vha-surface-hide:hover{color:#e8f4df}
      #vha-surface-restore{position:fixed;right:12px;bottom:14px;z-index:2147482998;width:27px;height:27px;border:1px solid rgba(185,215,122,.3);background:rgba(5,12,8,.72);color:#c8dca7;font:13px ui-monospace,monospace;backdrop-filter:blur(8px);cursor:pointer}
      @media(max-width:600px){#vha-surface-dock{right:10px;bottom:12px}#vha-surface-dock .vha-surface-link{font-size:7px}}
    `;
    document.head.appendChild(style);
  }
})();