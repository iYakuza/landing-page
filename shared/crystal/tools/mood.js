/* Match My Mood — curated visual presets, accessibility guardrails, persistence and reset. */
(() => {
  const root=document.getElementById("vha-viewer-tools");
  if(!root)return;
  const moodFontStacks={
    serif:'Georgia,"Times New Roman",serif',
    sans:'Arial,Helvetica,sans-serif',
    mono:'ui-monospace,SFMono-Regular,Consolas,monospace',
    humanist:'"Trebuchet MS",Arial,sans-serif',
    brandSans:'"Avenir Next","Segoe UI",Arial,sans-serif'
  };
  const isPrivateCms=window.location.pathname.startsWith("/landing-page/cms/");
  const moodPresets = {
    joy: {
      id:"joy", mood:"Joy", interpretation:"Warmth, openness and a little room to breathe.",
      page:"#140F12", surface:"#24181C", accent:"#FFC078", muted:"#E9C8B4", border:"#A86D58", glow:"#FF9B54",
      radius:18, lineHeight:1.82, letterSpacing:0.005, gap:30, padding:28,
      bodyFont:"humanist", displayFont:"serif", shadow:0.26, typeScale:1.03
    },
    trust: {
      id:"trust", mood:"Trust", interpretation:"A grounded, steady atmosphere with soft edges.",
      page:"#071614", surface:"#102722", accent:"#84D9BE", muted:"#B7D8CB", border:"#3D8E79", glow:"#72E6C7",
      radius:20, lineHeight:1.84, letterSpacing:0.01, gap:28, padding:28,
      bodyFont:"humanist", displayFont:"sans", shadow:0.2, typeScale:1
    },
    fear: {
      id:"fear", mood:"Fear", interpretation:"Quiet, spacious and clear without pretending the dark is not there.",
      page:"#0A1020", surface:"#141E34", accent:"#A9BDF7", muted:"#C0CBE3", border:"#657BAF", glow:"#8EA9FF",
      radius:10, lineHeight:1.96, letterSpacing:0.02, gap:34, padding:26,
      bodyFont:"sans", displayFont:"mono", shadow:0.34, typeScale:0.99
    },
    surprise: {
      id:"surprise", mood:"Surprise", interpretation:"A crisp, bright shift of perspective and unexpected energy.",
      page:"#0A1320", surface:"#132A3A", accent:"#6BE7F2", muted:"#C3E7EC", border:"#3B9DA8", glow:"#65F1FF",
      radius:5, lineHeight:1.72, letterSpacing:0.04, gap:26, padding:24,
      bodyFont:"sans", displayFont:"mono", shadow:0.38, typeScale:1.04
    },
    sadness: {
      id:"sadness", mood:"Sadness", interpretation:"A slower, gentler space that does not ask you to hurry.",
      page:"#0D1420", surface:"#172535", accent:"#9DBCE0", muted:"#C3D2E0", border:"#5B7A9C", glow:"#7AA9D8",
      radius:14, lineHeight:2, letterSpacing:0.012, gap:36, padding:30,
      bodyFont:"serif", displayFont:"serif", shadow:0.28, typeScale:1.02
    },
    disgust: {
      id:"disgust", mood:"Disgust", interpretation:"Earthy, direct and uncluttered; a boundary made visible.",
      page:"#10150D", surface:"#1C2616", accent:"#C1D98A", muted:"#D0DDBB", border:"#718A4D", glow:"#A8C86C",
      radius:6, lineHeight:1.78, letterSpacing:0.025, gap:26, padding:24,
      bodyFont:"mono", displayFont:"humanist", shadow:0.2, typeScale:0.98
    },
    anger: {
      id:"anger", mood:"Anger", interpretation:"Strong contrast, firm structure and space for intensity.",
      page:"#1A0C0B", surface:"#2A1513", accent:"#FF9A78", muted:"#F0C0B3", border:"#A94E3F", glow:"#FF654D",
      radius:4, lineHeight:1.72, letterSpacing:0.035, gap:22, padding:22,
      bodyFont:"sans", displayFont:"sans", shadow:0.4, typeScale:1.01
    },
    anticipation: {
      id:"anticipation", mood:"Anticipation", interpretation:"A thoughtful, luminous atmosphere oriented toward what may come.",
      page:"#171125", surface:"#241B37", accent:"#D7A9FF", muted:"#D7CBE9", border:"#8B69B1", glow:"#B68AF0",
      radius:16, lineHeight:1.9, letterSpacing:0.02, gap:32, padding:28,
      bodyFont:"serif", displayFont:"humanist", shadow:0.28, typeScale:1.02
    },
    "old-school": {
      id:"old-school", mood:"Old School", interpretation:"A quiet, text-first journal with classic editorial typography and the warmth of printed pages.",
      page:"#F5F1E8", surface:"#FCFAF5", accent:"#5C6000", muted:"#7B7266", border:"#918577", glow:"#5C6000",
      radius:4, lineHeight:1.82, letterSpacing:0, gap:24, padding:28,
      bodyFont:"brandSans", displayFont:"serif", shadow:0, typeScale:1.02
    }
  };
  function setMoodTheme(theme){
    const html=document.documentElement;
    // UAT guardrail: keep curated palettes within readable contrast ranges.
    const rgb=hex=>{const h=String(hex||"").replace("#","");return /^([0-9a-f]{6})$/i.test(h)?[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)):null};
    const luminance=hex=>{const c=rgb(hex);if(!c)return .5;const v=c.map(n=>n/255).map(n=>n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
    const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
    const mix=(hex,target,amount)=>{const c=rgb(hex)||[80,100,80],t=target==="white"?255:0;return "#"+c.map(n=>Math.round(n+(t-n)*amount).toString(16).padStart(2,"0")).join("")};
    const validHex=value=>/^#[0-9a-f]{6}$/i.test(String(value||""));
    const minSurfaceContrast=theme.id==="old-school"?1.08:1.5;
    const surfaceContrastTarget=theme.id==="old-school"?1.08:1.52;
    const sourcePage=validHex(theme.page)?theme.page:"#101810";
    const light=luminance(sourcePage)>.42;
    let page=sourcePage;
    if(!light&&luminance(page)>.07){for(let i=0;i<100&&luminance(page)>.07;i++)page=mix(page,"black",.035)}
    const reachLuminance=(hex,target,targetLum)=>{
      let low=0,high=1,best=hex;
      for(let i=0;i<24;i++){
        const amount=(low+high)/2;
        const candidate=mix(hex,target,amount);
        const currentLum=luminance(candidate);
        const reached=target==="white"?currentLum>=targetLum:currentLum<=targetLum;
        if(reached){best=candidate;high=amount}else low=amount;
      }
      return best;
    };
    let surface=validHex(theme.surface)?theme.surface:page;
    const pageLum=luminance(page);
    if(light){
      if(theme.id==="old-school"){
        const minLightSurface=(pageLum+.05)*surfaceContrastTarget-.05;
        if(luminance(surface)<minLightSurface)surface=reachLuminance(surface,"white",minLightSurface);
      }else{
        const maxSurface=(pageLum+.05)/surfaceContrastTarget-.05;
        const minSurface=Math.min(.30,maxSurface);
        if(luminance(surface)>maxSurface)surface=reachLuminance(surface,"black",maxSurface);
        else if(luminance(surface)<minSurface)surface=reachLuminance(surface,"white",minSurface);
      }
    }else{
      // Reserve enough luminance headroom for a raised surface and readable white text.
      const maxSurface=Math.min(.1325,(pageLum+.05)*surfaceContrastTarget-.05);
      if(luminance(surface)>maxSurface)surface=reachLuminance(surface,"black",maxSurface);
      if(contrast(surface,page)<minSurfaceContrast){
        const currentSurfaceLum=luminance(surface);
        const lighterTarget=(pageLum+.05)*surfaceContrastTarget-.05;
        const darkerTarget=(pageLum+.05)/surfaceContrastTarget-.05;
        const candidates=[];
        if(lighterTarget>=currentSurfaceLum&&lighterTarget<=maxSurface){
          const candidate=reachLuminance(surface,"white",lighterTarget);
          if(contrast(candidate,page)>=minSurfaceContrast)candidates.push({color:candidate,distance:Math.abs(luminance(candidate)-currentSurfaceLum)});
        }
        if(darkerTarget<=currentSurfaceLum&&darkerTarget>=0){
          const candidate=reachLuminance(surface,"black",darkerTarget);
          if(contrast(candidate,page)>=minSurfaceContrast)candidates.push({color:candidate,distance:Math.abs(luminance(candidate)-currentSurfaceLum)});
        }
        if(candidates.length)surface=candidates.sort((a,b)=>a.distance-b.distance)[0].color;
      }
    }
    const safeForeground=(hex,bgs,min=4.5)=>{let c=validHex(hex)?hex:(light?"#111511":"#f7f8f5");if(bgs.every(bg=>contrast(c,bg)>=min))return c;const target=light?"black":"white";for(let i=1;i<=100;i++){const candidate=mix(c,target,i/100);if(bgs.every(bg=>contrast(candidate,bg)>=min))return candidate}return target==="black"?"#000000":"#ffffff"};
    // Keep table/raised surfaces distinct while preserving readable foreground contrast.
    const raisedContrastTarget=theme.id==="old-school"?1.06:1.26;
    let raised=surface;
    const surfaceLuminance=luminance(surface);
    if(light){
      const targetLuminance=(surfaceLuminance+.05)/raisedContrastTarget-.05;
      if(targetLuminance>=0&&targetLuminance<surfaceLuminance)raised=reachLuminance(surface,"black",targetLuminance);
    }else{
      const targetLuminance=Math.min(.18,(surfaceLuminance+.05)*raisedContrastTarget-.05);
      if(targetLuminance>surfaceLuminance)raised=reachLuminance(surface,"white",targetLuminance);
    }
    const text=safeForeground(light?"#111511":"#f7f8f5",[page,surface,raised],4.55);
    const accent=safeForeground(theme.accent,[page,surface,raised],4.55);
    const muted=safeForeground(theme.muted,[page,surface,raised],4.55);
    const border=safeForeground(theme.border||accent,[page,surface,raised],3.1);
    const glow=safeForeground(theme.glow||accent,[page,surface,raised],3.1);
    const onAccent=contrast("#000000",accent)>=contrast("#ffffff",accent)?"#000000":"#ffffff";
    const palette={page,surface,text,muted,accent,border,glow};
    Object.entries(palette).forEach(([key,value])=>{
      const variable=key==="page"?"--theme-page":key==="surface"?"--theme-surface":key==="text"?"--theme-text":key==="muted"?"--theme-muted":key==="accent"?"--theme-accent":key==="border"?"--theme-border":"--theme-glow";
      html.style.setProperty(variable,value);
    });
    html.style.setProperty("--theme-raised",raised);
    html.style.setProperty("--theme-secondary",accent);
    html.style.setProperty("--theme-on-accent",onAccent);
    html.dataset.vhaMood=theme.id||"preset";
    html.style.colorScheme=light?"light":"dark";
    document.body.style.backgroundColor=page;
    document.body.style.color=text;
    let globalStyle=document.getElementById("vha-mood-global-overrides");
    if(!globalStyle){globalStyle=document.createElement("style");globalStyle.id="vha-mood-global-overrides";document.head.appendChild(globalStyle);}
    globalStyle.textContent=`html[data-vha-mood],html[data-vha-mood] body,html[data-vha-mood] body>*,html[data-vha-mood] body>div,html[data-vha-mood] #app,html[data-vha-mood] #root,html[data-vha-mood] main,html[data-vha-mood] .gd,html[data-vha-mood] .gd-main,html[data-vha-mood] .gd-shell,html[data-vha-mood] .gd-page,html[data-vha-mood] .posts-main,html[data-vha-mood] .posts-content,html[data-vha-mood] .posts-page,html[data-vha-mood] .song-page,html[data-vha-mood] .cv-page,html[data-vha-mood] .cv-shell,html[data-vha-mood] .page-shell,html[data-vha-mood] .site-shell,html[data-vha-mood] .hero,html[data-vha-mood] .gd-hero{background-color:var(--theme-page)!important;color:var(--theme-text)!important}html[data-vha-mood] header,html[data-vha-mood] footer,html[data-vha-mood] nav,html[data-vha-mood] section,html[data-vha-mood] article,html[data-vha-mood] aside:not(#vha-viewer-tools),html[data-vha-mood] .gd-nav,html[data-vha-mood] .gd-footer,html[data-vha-mood] .gd-panel,html[data-vha-mood] .gd-card,html[data-vha-mood] .gd-radio,html[data-vha-mood] .gd-move,html[data-vha-mood] .post-card,html[data-vha-mood] .posts-note,html[data-vha-mood] .posts-filters,html[data-vha-mood] .viewer-console,html[data-vha-mood] .song-panel,html[data-vha-mood] .song-player-card,html[data-vha-mood] .cv-card,html[data-vha-mood] .cv-section,html[data-vha-mood] .transmission-card{background-color:var(--theme-surface)!important;color:var(--theme-text)!important;border-color:var(--theme-border)!important}html[data-vha-mood] h1,html[data-vha-mood] h2,html[data-vha-mood] h3,html[data-vha-mood] p,html[data-vha-mood] li,html[data-vha-mood] label,html[data-vha-mood] .gd-brand strong,html[data-vha-mood] .gd-brand small{color:var(--theme-text)!important}html[data-vha-mood] a:not(.vha-tools-trigger),html[data-vha-mood] em,html[data-vha-mood] .gd-kicker,html[data-vha-mood] .gd-status,html[data-vha-mood] .post-category{color:var(--theme-accent)!important;border-color:var(--theme-border)!important}html[data-vha-mood] input,html[data-vha-mood] textarea,html[data-vha-mood] select,html[data-vha-mood] [contenteditable=true]{background:var(--theme-surface)!important;background-image:none!important;color:var(--theme-text)!important;border-color:var(--theme-border)!important}`;
    globalStyle.textContent+=`
      html[data-vha-mood] body *{text-shadow:none!important}\n      html[data-vha-mood] body :is(span,strong,b,small,div,section,article,aside,header,footer,nav,main,li,dt,dd,th,td,legend,summary,label){color:var(--theme-text)!important}\n      html[data-vha-mood] :is(button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]){color:var(--theme-text)!important;background-color:var(--theme-surface)!important;border:1px solid var(--theme-border)!important;text-shadow:none!important;opacity:1!important}
      html[data-vha-mood] :is(button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]):hover,html[data-vha-mood] :is(button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]):focus-visible{color:var(--theme-page)!important;background-color:var(--theme-accent)!important;border-color:var(--theme-accent)!important;outline:2px solid var(--theme-accent)!important;outline-offset:2px!important}
      html[data-vha-mood] :is(a,a:visited){color:var(--theme-accent)!important;text-decoration:underline!important;text-decoration-thickness:1px!important;text-underline-offset:3px!important}
      html[data-vha-mood] a:focus-visible{outline:2px solid var(--theme-accent)!important;outline-offset:3px!important}
      html[data-vha-mood] :is(table,thead,tbody,tfoot,tr,th,td){color:var(--theme-text)!important;border-color:var(--theme-border)!important}
      html[data-vha-mood] :is(table,thead,tbody,tfoot){background-color:var(--theme-surface)!important}
      html[data-vha-mood] th{background-color:var(--theme-page)!important;color:var(--theme-text)!important;font-weight:700!important}
      html[data-vha-mood] td{background-color:var(--theme-surface)!important}
      html[data-vha-mood] :is(svg,[class*="icon"],[class*="Icon"]){color:var(--theme-accent)}
      html[data-vha-mood] svg :is(path,line,polyline,polygon,circle,rect,ellipse){stroke:var(--theme-accent)}
      html[data-vha-mood] svg :is(path,polygon,circle,rect,ellipse)[fill]:not([fill="none"]){fill:var(--theme-accent)}
      html[data-vha-mood] :is(input,textarea,select,[contenteditable="true"]){color:var(--theme-text)!important;background-color:var(--theme-surface)!important;border-color:var(--theme-border)!important;caret-color:var(--theme-accent)!important}
      html[data-vha-mood] ::placeholder{color:var(--theme-muted)!important;opacity:1!important}
      html[data-vha-mood] :is(button,a,input,textarea,select,[tabindex]):focus-visible{outline:2px solid var(--theme-accent)!important;outline-offset:2px!important}
      html[data-vha-mood] :is(.vha-tool-icon,.vha-tool-row,.vha-tools-trigger,.ego-bottom-hud,.ego-bottom-hud button,.ego-bottom-hud a){color:var(--theme-accent)!important}\n      html[data-vha-mood] :is(.ego-bottom-hud,.ego-bottom-hud button,.ego-bottom-hud a) svg,html[data-vha-mood] :is(.ego-bottom-hud,.ego-bottom-hud button,.ego-bottom-hud a) svg *{color:var(--theme-accent)!important;stroke:var(--theme-accent)!important;fill:none!important}\n      html[data-vha-mood] :is(.ego-bottom-hud,.ego-bottom-hud button,.ego-bottom-hud a){background-color:var(--theme-surface)!important;border-color:var(--theme-border)!important}
      html[data-vha-mood] .vha-constellation-lines{opacity:1!important;filter:drop-shadow(0 0 2px color-mix(in srgb,var(--theme-accent) 35%,transparent))!important}
      html[data-vha-mood] .vha-constellation-lines path,html[data-vha-mood] .vha-constellation-route{stroke:var(--theme-accent)!important;stroke-opacity:1!important;stroke-width:1.8px!important;stroke-dasharray:3 5!important;filter:drop-shadow(0 0 2px color-mix(in srgb,var(--theme-accent) 45%,transparent))!important}
      html[data-vha-mood] .vha-map-node svg{stroke:var(--theme-accent)!important;filter:drop-shadow(0 0 5px color-mix(in srgb,var(--theme-accent) 55%,transparent))!important}
      html[data-vha-mood] .vha-star-tooltip{color:var(--theme-text)!important;background:color-mix(in srgb,var(--theme-surface) 88%,transparent)!important;text-shadow:none!important}\n      html[data-vha-mood] .ego-bottom-hud :is(button,a):hover,html[data-vha-mood] .ego-bottom-hud :is(button,a):focus-visible{background-color:var(--theme-accent)!important;color:var(--theme-on-accent)!important}
    `;
    globalStyle.textContent+="\n"+
      "html[data-vha-mood] body *{text-shadow:none!important}\n"+
      "html[data-vha-mood] body :is(h1,h2,h3,h4,h5,h6,p,li,dt,dd,blockquote,figcaption,label,legend,summary,small,strong,b,em,i,span,div,section,article,aside,header,footer,nav,main,th,td,caption){color:var(--theme-text)!important}\n"+
      "html[data-vha-mood] body :is(header,footer,nav,section,article,aside,main,form,fieldset,details,.gd-panel,.gd-card,.gd-radio,.gd-move,.post-card,.posts-note,.posts-filters,.viewer-console,.song-panel,.song-player-card,.cv-card,.cv-section,.transmission-card,.cv-wrap,.vha-journey-note,.vha-constellation-presets){background-color:var(--theme-surface)!important;color:var(--theme-text)!important;border-color:var(--theme-border)!important}\n"+
      "html[data-vha-mood] body :is(main,.gd-main,.gd-shell,.gd-page,.posts-main,.posts-content,.posts-page,.song-page,.cv-page,.cv-shell,.page-shell,.site-shell){background-color:var(--theme-page)!important}\n"+
      "html[data-vha-mood] :is(button,[role=button],input[type=button],input[type=submit],input[type=reset],.vha-constellation-presets button){background:var(--theme-surface)!important;color:var(--theme-text)!important;border:1px solid var(--theme-border)!important;opacity:1!important}\n"+
      "html[data-vha-mood] :is(button,[role=button],input[type=button],input[type=submit],input[type=reset],.vha-constellation-presets button):hover,html[data-vha-mood] :is(button,[role=button],input[type=button],input[type=submit],input[type=reset],.vha-constellation-presets button):focus-visible{background:var(--theme-accent)!important;color:var(--theme-on-accent)!important;border-color:var(--theme-accent)!important}\n"+
      "html[data-vha-mood] :is(a,a:visited){color:var(--theme-accent)!important;text-decoration-color:var(--theme-accent)!important}\n"+
      "html[data-vha-mood] :is(input,textarea,select,[contenteditable=true]){background:var(--theme-surface)!important;color:var(--theme-text)!important;border-color:var(--theme-border)!important}\n"+
      "html[data-vha-mood] :is(table,thead,tbody,tfoot,tr,th,td){background-color:var(--theme-surface)!important;color:var(--theme-text)!important;border-color:var(--theme-border)!important}\n"+
      "html[data-vha-mood] th{background-color:var(--theme-raised)!important}\n"+
      "html[data-vha-mood] .vha-tool-row,html[data-vha-mood] .vha-tool-icon{color:var(--theme-text)!important}\n"+
      "html[data-vha-mood] .vha-tool-icon svg,html[data-vha-mood] .vha-tools-trigger svg{stroke:var(--theme-accent)!important;fill:none!important}\n"+
      "html[data-vha-mood] .vha-constellation-lines path,html[data-vha-mood] .vha-constellation-route{stroke:var(--theme-accent)!important;stroke-opacity:1!important;stroke-width:2px!important}\n"+
      "html[data-vha-mood] .vha-star-tooltip{color:var(--theme-text)!important;background:var(--theme-surface)!important}\n"+
      "html[data-vha-mood] .vha-mood-box,html[data-vha-mood] .vha-mood-box *{color:var(--theme-text)!important}\n"+
      "html[data-vha-mood] .vha-mood-box button[data-tool=apply-mood]{background:var(--theme-accent)!important;color:var(--theme-on-accent)!important}\n"+
      "html[data-vha-mood] :is(small,figcaption,caption,time,.muted,.text-muted,[data-muted=true],.vha-mood-status,#vha-presentation-hint){color:var(--theme-muted)!important}";
    globalStyle.textContent += "\n" + [
      "html[data-vha-mood] body,html[data-vha-mood] body>*,html[data-vha-mood] #app,html[data-vha-mood] #root,html[data-vha-mood] main,html[data-vha-mood] .gd,html[data-vha-mood] .gd-main,html[data-vha-mood] .gd-shell,html[data-vha-mood] .gd-page,html[data-vha-mood] .posts-main,html[data-vha-mood] .posts-content,html[data-vha-mood] .posts-page,html[data-vha-mood] .song-page,html[data-vha-mood] .cv-page,html[data-vha-mood] .cv-shell,html[data-vha-mood] .page-shell,html[data-vha-mood] .site-shell,html[data-vha-mood] .hero,html[data-vha-mood] .gd-hero,html[data-vha-mood] .posts-hero,html[data-vha-mood] .cv-hero{background-image:none!important}",
      "html[data-vha-mood] body::before{content:none!important;display:none!important;background:none!important}",
      "html[data-vha-mood] body :is(header,footer,nav,section,article,aside,form,fieldset,details,.gd-nav,.gd-footer,.gd-panel,.gd-card,.gd-radio,.gd-move,.post-card,.posts-note,.posts-filters,.viewer-console,.song-panel,.song-player-card,.cv-card,.cv-section,.cv-wrap,.cv-hero,.transmission-card,.transmit-panel,.vha-journey-note,.vha-constellation-presets,.vha-mood-box,.vha-star-tooltip){background-image:none!important}",
      "html[data-vha-mood] body.vha-crystal-open #vha-world-map{background:var(--theme-page)!important;background-image:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}",
      "html[data-vha-mood] .vha-map-node{opacity:1!important}",
      "html[data-vha-mood] .vha-star-tooltip{opacity:1!important;animation:none!important;transition:none!important;background:var(--theme-surface)!important;color:var(--theme-text)!important;text-shadow:none!important}",
      "html[data-vha-mood] body :is(.gd-move,.gd-hero,.posts-hero,.cv-hero,.hero,.post-card,.transmit-panel)::before,html[data-vha-mood] body :is(.gd-move,.gd-hero,.posts-hero,.cv-hero,.hero,.post-card,.transmit-panel)::after{background-image:none!important}",
      "html[data-vha-mood] .cv-hero::after{color:var(--theme-muted)!important;opacity:1!important;text-shadow:none!important}",
      "html[data-vha-mood] body a:not(.vha-map-node):not([class*=\"button\"]):not([class*=\"btn\"]):not([class*=\"cta\"]):not([class*=\"primary\"]):not([role=\"button\"]){background-color:transparent!important;background-image:none!important}",
      "html[data-vha-mood] body a:not(.vha-map-node):not([class*=\"button\"]):not([class*=\"btn\"]):not([class*=\"cta\"]):not([class*=\"primary\"]):not([role=\"button\"]):hover,html[data-vha-mood] body a:not(.vha-map-node):not([class*=\"button\"]):not([class*=\"btn\"]):not([class*=\"cta\"]):not([class*=\"primary\"]):not([role=\"button\"]):focus-visible{background-color:transparent!important;background-image:none!important;color:var(--theme-accent)!important;text-decoration:underline!important}",
      "html[data-vha-mood] body :is(a[class*=\"button\"],a[class*=\"btn\"],a[class*=\"cta\"],a[class*=\"primary\"],a[role=\"button\"]):not([class*=\"secondary\"]){background:var(--theme-accent)!important;background-image:none!important;color:var(--theme-on-accent)!important;border-color:var(--theme-accent)!important;text-decoration:none!important}",
      "html[data-vha-mood] body :is(a[class*=\"button\"],a[class*=\"btn\"],a[class*=\"cta\"],a[class*=\"primary\"],a[role=\"button\"]):not([class*=\"secondary\"]) *{color:var(--theme-on-accent)!important}",
      "html[data-vha-mood] body :is(a[class*=\"button\"],a[class*=\"btn\"],a[class*=\"cta\"],a[class*=\"primary\"],a[role=\"button\"]):not([class*=\"secondary\"]) svg :is(path,line,polyline,polygon,circle,rect,ellipse){stroke:var(--theme-on-accent)!important}",
      "html[data-vha-mood] body :is(a[class*=\"button\"],a[class*=\"btn\"],a[class*=\"cta\"],a[class*=\"primary\"],a[role=\"button\"]):not([class*=\"secondary\"]) svg :is(path,polygon,circle,rect,ellipse)[fill]:not([fill=\"none\"]){fill:var(--theme-on-accent)!important}",
      "html[data-vha-mood] body :is(button,[role=\"button\"],input[type=\"button\"],input[type=\"submit\"],input[type=\"reset\"]):is(:hover,:focus-visible) *{color:var(--theme-on-accent)!important}",
      "html[data-vha-mood] body :is(button,[role=\"button\"],input[type=\"button\"],input[type=\"submit\"],input[type=\"reset\"]):is(:hover,:focus-visible) svg :is(path,line,polyline,polygon,circle,rect,ellipse){stroke:var(--theme-on-accent)!important}",
      "html[data-vha-mood] body :is(button,[role=\"button\"],input[type=\"button\"],input[type=\"submit\"],input[type=\"reset\"]):is(:hover,:focus-visible) svg :is(path,polygon,circle,rect,ellipse)[fill]:not([fill=\"none\"]){fill:var(--theme-on-accent)!important}",
      "html[data-vha-mood] #vha-viewer-tools :is(button,[role=\"button\"],input[type=\"button\"],input[type=\"submit\"],input[type=\"reset\"]):is(:hover,:focus-visible) *{color:var(--theme-on-accent)!important}",
      "html[data-vha-mood] #vha-viewer-tools :is(button,[role=\"button\"],input[type=\"button\"],input[type=\"submit\"],input[type=\"reset\"]):is(:hover,:focus-visible) svg :is(path,line,polyline,polygon,circle,rect,ellipse){stroke:var(--theme-on-accent)!important}",
      "html[data-vha-mood] #vha-viewer-tools :is(button,[role=\"button\"],input[type=\"button\"],input[type=\"submit\"],input[type=\"reset\"]):is(:hover,:focus-visible) svg :is(path,polygon,circle,rect,ellipse)[fill]:not([fill=\"none\"]){fill:var(--theme-on-accent)!important}"
    ,
       "html[data-vha-mood] .vha-map-node.is-current svg,html[data-vha-mood] .vha-map-node.is-current svg *{fill:var(--theme-accent)!important;stroke:var(--theme-accent)!important}",
       "html[data-vha-mood] .vha-map-node:hover,html[data-vha-mood] .vha-map-node:focus-visible,html[data-vha-mood] .vha-map-node.is-current{background:var(--theme-raised)!important;border:1px solid var(--theme-border)!important;box-shadow:none!important}",
       "html[data-vha-mood] .vha-map-node svg,html[data-vha-mood] .vha-map-node svg *{fill:none!important;stroke:var(--theme-accent)!important}",
       "html[data-vha-mood] .vha-map-node.is-current svg,html[data-vha-mood] .vha-map-node.is-current svg *{fill:var(--theme-accent)!important;stroke:var(--theme-accent)!important}"
    ].join("\n");
    globalStyle.textContent += `
      /* Crystal controls need a higher-specificity mood layer than the static HUD skin. */
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row[aria-pressed="true"],
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row[aria-expanded="true"]{
        color:var(--theme-text)!important;background:transparent!important;border-color:transparent!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row:hover,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row:focus-visible,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row[aria-pressed="true"],
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row[aria-expanded="true"]{
        color:var(--theme-accent)!important;background:transparent!important;border-color:transparent!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row:focus-visible{
        outline:2px solid var(--theme-accent)!important;outline-offset:3px!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row .vha-tool-icon,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row .vha-tool-icon svg,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row .vha-tool-icon svg *{
        color:var(--theme-accent)!important;stroke:var(--theme-accent)!important;fill:none!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row:hover *,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row:focus-visible *,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row[aria-expanded="true"] *{
        color:var(--theme-accent)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row:hover .vha-tool-icon svg *,
      html[data-vha-mood] body #vha-viewer-tools .vha-tool-row:focus-visible .vha-tool-icon svg *{
        stroke:var(--theme-accent)!important;fill:none!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-map-toggle:focus-visible{
        outline:2px solid var(--theme-accent)!important;outline-offset:4px!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box{
        background:var(--theme-surface)!important;background-image:none!important;
        color:var(--theme-text)!important;border-color:var(--theme-border)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box label{color:var(--theme-accent)!important}
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box :is(select,textarea){
        background:var(--theme-surface)!important;color:var(--theme-text)!important;
        border-color:var(--theme-border)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box :is(select,textarea):focus-visible{
        outline:2px solid var(--theme-accent)!important;outline-offset:2px!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box select option{
        background:var(--theme-surface)!important;color:var(--theme-text)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box .vha-mood-note,
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box .vha-mood-status{
        color:var(--theme-muted)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button[data-tool="apply-mood"]{
        background:var(--theme-accent)!important;color:var(--theme-on-accent)!important;
        border-color:var(--theme-accent)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button.vha-mood-reset{
        background:var(--theme-surface)!important;color:var(--theme-text)!important;
        border-color:var(--theme-border)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button:hover,
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button:focus-visible{
        background:var(--theme-accent)!important;color:var(--theme-on-accent)!important;
        border-color:var(--theme-accent)!important;outline:2px solid var(--theme-accent)!important;
        outline-offset:2px!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button:hover *,
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button:focus-visible *{
        color:var(--theme-on-accent)!important;
      }
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button:hover svg *,
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box button:focus-visible svg *{
        stroke:var(--theme-on-accent)!important;fill:none!important;
      }
      html[data-vha-mood] body.vha-game-interface :is(input,select,textarea)::placeholder,
      html[data-vha-mood] body #vha-viewer-tools .vha-mood-box :is(input,textarea)::placeholder{
        color:var(--theme-muted)!important;opacity:1!important;
      }
      @media(max-width:760px){
        html[data-vha-mood] body #vha-viewer-tools[data-open="true"]{
          background:var(--theme-surface)!important;background-image:none!important;
          border:1px solid var(--theme-border)!important;color:var(--theme-text)!important;
        }
      }
    `;
    const font=key=>moodFontStacks[key]||moodFontStacks.sans;
    const radius=Math.min(28,Math.max(0,Number(theme.radius)||0));
    const shadow=Math.min(.45,Math.max(0,Number(theme.shadow)||0));
    const typeScale=Math.min(1.08,Math.max(.94,Number(theme.typeScale)||1));
    let moodStyle=document.getElementById("vha-mood-profile");
    if(!moodStyle){moodStyle=document.createElement("style");moodStyle.id="vha-mood-profile";document.head.appendChild(moodStyle);}
    moodStyle.textContent=`html[data-vha-mood]{font-size:calc(16px * ${typeScale})!important;--vha-mood-radius:${radius}px;--vha-mood-shadow:0 8px ${12+Math.round(shadow*56)}px rgba(0,0,0,${shadow});--vha-mood-line:${theme.lineHeight};--vha-mood-spacing:${theme.letterSpacing}em;--vha-mood-font:${font(theme.bodyFont)};--vha-mood-display-font:${font(theme.displayFont)};--vha-mood-gap:${theme.gap}px;--vha-mood-panel-padding:${theme.padding}px}
      html[data-vha-mood] body,html[data-vha-mood] body *{font-family:var(--vha-mood-font)!important}
      html[data-vha-mood] :is(h1,h2,h3,h4,h5,h6,.gd-hero h1,.gd-section h2,.gd-listening h2,.cv-name,.cv-section h2,.post-title,.posts-title){font-family:var(--vha-mood-display-font)!important}
      html[data-vha-mood] :is(.gd-movements,.gd-lower,.gd-listening,.cv-columns,.cv-skills,.gd-cvgrid,.posts-grid,#posts-list,.gd-section-head){gap:var(--vha-mood-gap)!important}
      html[data-vha-mood] :is(.gd-panel,.cv-hero,.cv-contact-panel){padding:var(--vha-mood-panel-padding)!important}
      html[data-vha-mood] .gd-panel,html[data-vha-mood] .gd-card,html[data-vha-mood] .gd-radio,html[data-vha-mood] .gd-move,html[data-vha-mood] .post-card,html[data-vha-mood] .posts-note,html[data-vha-mood] .posts-filters,html[data-vha-mood] .viewer-console,html[data-vha-mood] .song-panel,html[data-vha-mood] .song-player-card,html[data-vha-mood] .cv-card,html[data-vha-mood] .cv-section,html[data-vha-mood] .transmission-card,html[data-vha-mood] .cv-wrap{border-radius:var(--vha-mood-radius)!important;box-shadow:var(--vha-mood-shadow)!important;transition:border-radius .35s ease,box-shadow .35s ease,background-color .35s ease}
      html[data-vha-mood] p,html[data-vha-mood] li,html[data-vha-mood] .post-excerpt,html[data-vha-mood] .gd-copy{line-height:var(--vha-mood-line)!important;letter-spacing:var(--vha-mood-spacing)}`;

    if(theme.id==="old-school"){
      moodStyle.textContent+=`
        html[data-vha-mood="old-school"],html[data-vha-mood="old-school"] body{
          color-scheme:light!important;background:var(--theme-page)!important;color:var(--theme-text)!important;
        }
        html[data-vha-mood="old-school"] body{
          background:var(--theme-page)!important;background-image:none!important;
          font-family:var(--vha-mood-font)!important;
        }
        html[data-vha-mood="old-school"] body::before,html[data-vha-mood="old-school"] body::after{
          content:none!important;display:none!important;background:none!important;
        }
        html[data-vha-mood="old-school"] body :is(header,footer,nav,section,article,aside,main,form,fieldset,details){
          background:transparent!important;background-image:none!important;box-shadow:none!important;
          border-color:var(--theme-border)!important;color:var(--theme-text)!important;
        }
        html[data-vha-mood="old-school"] body :is(.gd-panel,.gd-card,.gd-radio,.gd-move,.post-card,.posts-note,.posts-filters,.viewer-console,.song-panel,.song-player-card,.cv-card,.cv-section,.transmission-card,.cv-wrap,.va-lower-panel,.va-movement-card,.va-poem-card){
          background:transparent!important;background-image:none!important;box-shadow:none!important;
          border-radius:0!important;border-color:var(--theme-border)!important;
        }
        html[data-vha-mood="old-school"] body :is(h1,h2,h3,h4,h5,h6,.post-title,.posts-title,.cv-name,.gd-brand strong){
          color:var(--theme-text)!important;font-family:Georgia,"Times New Roman",serif!important;
          font-weight:400!important;letter-spacing:-.025em!important;text-shadow:none!important;
        }
        html[data-vha-mood="old-school"] body :is(p,li,blockquote,figcaption,.post-excerpt,.gd-copy){
          color:var(--theme-text)!important;line-height:1.82!important;letter-spacing:0!important;
        }
        html[data-vha-mood="old-school"] body :is(a,a:visited){
          color:var(--theme-accent)!important;text-decoration:underline!important;
          transition:color .16s ease,background-color .16s ease,border-color .16s ease!important;
          text-decoration-thickness:1px!important;text-underline-offset:3px!important;
        }
        html[data-vha-mood="old-school"] body :is(button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]){
          background:transparent!important;color:var(--theme-accent)!important;
          border:1px solid var(--theme-border)!important;border-radius:4px!important;box-shadow:none!important;
        }
        html[data-vha-mood="old-school"] body :is(button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]):active{transform:translateY(1px)!important}
        html[data-vha-mood="old-school"] body :is(button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]):hover,
        html[data-vha-mood="old-school"] body :is(button,[role="button"],input[type="button"],input[type="submit"],input[type="reset"]):focus-visible{
          background:var(--theme-accent)!important;color:#fff!important;border-color:var(--theme-accent)!important;
        }
        html[data-vha-mood="old-school"] body :is(input,textarea,select,[contenteditable="true"]){
          background:var(--theme-surface)!important;color:var(--theme-text)!important;
          border:1px solid var(--theme-border)!important;border-radius:0!important;
        }
        html[data-vha-mood="old-school"] body :is(.posts-main,.posts-content,.posts-page,.page-shell,.site-shell,.cv-shell){
          max-width:1120px!important;margin-inline:auto!important;
        }
        html[data-vha-mood="old-school"] body :is(.posts-content,.post-content,.transmission-content,.ha-content){
          max-width:760px!important;margin-inline:auto!important;
        }
        html[data-vha-mood="old-school"] body.va-home{
          background:var(--theme-page)!important;background-image:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-shell{
          width:min(1120px,calc(100% - 48px))!important;max-width:1120px!important;
          margin-inline:auto!important;background:transparent!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-topbar{
          display:flex!important;flex-wrap:wrap!important;align-items:center!important;
          justify-content:space-between!important;gap:20px!important;min-height:0!important;
          padding:22px 0!important;border-bottom:1px solid var(--theme-border)!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-brand-copy strong{
          color:var(--theme-text)!important;font:600 19px/1.2 Georgia,"Times New Roman",serif!important;
          letter-spacing:0!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-brand-copy small{
          color:var(--theme-muted)!important;font:11px/1.5 var(--vha-mood-font)!important;
          letter-spacing:0!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-main-nav{
          display:flex!important;flex-wrap:wrap!important;gap:18px!important;padding:0!important;border:0!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-main-nav a,
        html[data-vha-mood="old-school"] body.va-home .va-mobile-nav a,
        html[data-vha-mood="old-school"] body.va-home .va-footer-nav a{
          color:var(--theme-accent)!important;font:14px/1.5 var(--vha-mood-font)!important;
          letter-spacing:0!important;text-transform:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-header-status{display:none!important}
        html[data-vha-mood="old-school"] body.va-home .va-cv-summary{
          max-width:900px!important;margin:0 auto!important;padding:64px 0 42px!important;
          border-bottom:1px solid var(--theme-border)!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-cv-heading h1{
          margin:0 0 14px!important;font:400 clamp(44px,6vw,72px)/1.05 Georgia,"Times New Roman",serif!important;
          letter-spacing:-.03em!important;color:var(--theme-text)!important;
        }
        html[data-vha-mood="old-school"] body.va-home :is(.va-cv-summary-kicker,.va-cv-subheading,.va-cv-project-note strong){
          color:var(--theme-muted)!important;font-family:var(--vha-mood-font)!important;
          font-size:13px!important;font-weight:400!important;letter-spacing:0!important;text-transform:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-cv-pathways{
          display:grid!important;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))!important;
          gap:0!important;margin-top:30px!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-cv-pathway{
          display:flex!important;flex-direction:column!important;gap:5px!important;
          padding:16px 18px 16px 0!important;border:0!important;border-top:1px solid var(--theme-border)!important;
          border-radius:0!important;background:transparent!important;clip-path:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-cv-pathway strong{
          color:var(--theme-text)!important;font:400 18px/1.35 Georgia,"Times New Roman",serif!important;
          letter-spacing:0!important;text-transform:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-cv-pathway small{
          color:var(--theme-muted)!important;font:12px/1.5 var(--vha-mood-font)!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-movements-layout{
          display:block!important;max-width:900px!important;margin:0 auto!important;padding:32px 0!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-movement-grid{
          display:grid!important;grid-template-columns:1fr!important;gap:0!important;padding:0!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-movement-card{
          display:grid!important;grid-template-columns:54px minmax(0,1fr)!important;align-items:center!important;
          gap:14px!important;min-height:0!important;aspect-ratio:auto!important;padding:16px 0!important;
          border:0!important;border-bottom:1px solid var(--theme-border)!important;border-radius:0!important;
          clip-path:none!important;background:transparent!important;text-decoration:none!important;
          transform:none!important;filter:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-movement-card::before,
        html[data-vha-mood="old-school"] body.va-home .va-movement-art{display:none!important}
        html[data-vha-mood="old-school"] body.va-home .va-movement-number{
          margin:0!important;color:var(--theme-muted)!important;font:12px/1.4 var(--vha-mood-font)!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-movement-name{
          color:var(--theme-text)!important;font:400 20px/1.35 Georgia,"Times New Roman",serif!important;
          letter-spacing:0!important;text-transform:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-movement-aside{
          margin-top:26px!important;padding:20px 0!important;border:0!important;border-top:1px solid var(--theme-border)!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-lower-grid{
          display:grid!important;grid-template-columns:1fr!important;gap:28px!important;
          max-width:900px!important;margin:0 auto!important;padding:24px 0 40px!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-lower-panel{
          min-height:0!important;padding:0 0 24px!important;border:0!important;
          border-bottom:1px solid var(--theme-border)!important;clip-path:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-section-heading{
          margin:0 0 14px!important;padding:0!important;color:var(--theme-text)!important;
          font:400 23px/1.3 Georgia,"Times New Roman",serif!important;letter-spacing:0!important;text-transform:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-section-heading::after{background:var(--theme-border)!important}
        html[data-vha-mood="old-school"] body.va-home .va-poetry-grid{
          grid-template-columns:repeat(auto-fit,minmax(170px,1fr))!important;gap:12px!important;padding:0!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-poem-card{
          border:0!important;border-bottom:1px solid var(--theme-border)!important;
          border-radius:0!important;background:transparent!important;transform:none!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-poem-copy{padding:10px 0!important}
        html[data-vha-mood="old-school"] body.va-home .va-poem-copy strong{
          color:var(--theme-text)!important;font:400 16px/1.4 Georgia,"Times New Roman",serif!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-poem-copy time,
        html[data-vha-mood="old-school"] body.va-home .va-poem-copy small{
          color:var(--theme-muted)!important;font:11px/1.5 var(--vha-mood-font)!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-footer{
          display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:16px!important;
          min-height:0!important;padding:20px 0!important;border-top:1px solid var(--theme-border)!important;
          background:transparent!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-footer-tag,
        html[data-vha-mood="old-school"] body.va-home .va-footer-credit,
        html[data-vha-mood="old-school"] body.va-home .va-footer-motto{
          color:var(--theme-muted)!important;font:12px/1.6 var(--vha-mood-font)!important;
          letter-spacing:0!important;text-align:left!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-footer-nav{
          padding:0!important;border:0!important;gap:16px!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-mobile-nav{
          background:var(--theme-surface)!important;border-bottom:1px solid var(--theme-border)!important;
        }
        html[data-vha-mood="old-school"] body.va-home .va-back-top{
          border:1px solid var(--theme-border)!important;background:var(--theme-surface)!important;
          color:var(--theme-accent)!important;clip-path:none!important;
        }
        @media(max-width:900px){
          html[data-vha-mood="old-school"] body.va-home .va-main-nav{display:none!important}
          html[data-vha-mood="old-school"] body.va-home .va-shell{width:calc(100% - 32px)!important}
          html[data-vha-mood="old-school"] body.va-home .va-cv-summary{padding:42px 0 28px!important}
          html[data-vha-mood="old-school"] body.va-home .va-topbar{align-items:flex-start!important}
          html[data-vha-mood="old-school"] body.va-home .va-movement-name{font-size:18px!important}
        }
      `;
    }

    // The shared Human Archive reader is a full-screen dialog, not a normal page section.
    // Give its frame and reading surfaces the active mood palette instead of its fixed dark defaults.
    globalStyle.textContent += `
      html[data-vha-mood] .ha-record-chamber{
        background:var(--theme-page)!important;color:var(--theme-text)!important;
        color-scheme:inherit!important;border:0!important;
      }
      html[data-vha-mood] .ha-record-chamber::backdrop{
        background:color-mix(in srgb,var(--theme-page) 88%,transparent)!important;
      }
      html[data-vha-mood] .ha-record-chamber .ha-chamber-shell,
      html[data-vha-mood] .ha-record-chamber .ha-chamber-main{
        background:var(--theme-page)!important;background-image:none!important;color:var(--theme-text)!important;
      }
      html[data-vha-mood] .ha-record-chamber .ha-chamber-header,
      html[data-vha-mood] .ha-record-chamber .ha-chamber-panel,
      html[data-vha-mood] .ha-record-chamber .ha-chamber-output,
      html[data-vha-mood] .ha-record-chamber .ha-chamber-share-action,
      html[data-vha-mood] .ha-record-chamber .ha-local-media,
      html[data-vha-mood] .ha-record-chamber .ha-chamber-editor-field{
        background:var(--theme-surface)!important;background-image:none!important;
        color:var(--theme-text)!important;border-color:var(--theme-border)!important;
      }
      html[data-vha-mood] .ha-record-chamber :is(.ha-chamber-heading h2,.ha-chamber-text,.ha-chamber-structure-text,.ha-chamber-note,.ha-chamber-mark,.ha-chamber-meta,.ha-chamber-footer-note,.ha-chamber-editor-field){
        color:var(--theme-text)!important;
      }
      html[data-vha-mood] .ha-record-chamber :is(.ha-chamber-panel-heading,.ha-chamber-output-label,.ha-chamber-share-status){
        color:var(--theme-accent)!important;border-color:var(--theme-border)!important;
      }
      html[data-vha-mood] .ha-record-chamber :is(.ha-chamber-source,.ha-chamber-share-action){
        color:var(--theme-accent)!important;
      }
      html[data-vha-mood] .ha-record-chamber :is(.ha-chamber-close,.ha-chamber-edit,.ha-chamber-save,.ha-chamber-cancel,.ha-chamber-delete-draft){
        background:var(--theme-surface)!important;color:var(--theme-text)!important;
        border-color:var(--theme-border)!important;
      }
      html[data-vha-mood] .ha-record-chamber :is(.ha-chamber-close,.ha-chamber-edit,.ha-chamber-save,.ha-chamber-cancel,.ha-chamber-delete-draft):is(:hover,:focus-visible){
        background:var(--theme-accent)!important;color:var(--theme-on-accent)!important;
        border-color:var(--theme-accent)!important;
      }
      html[data-vha-mood] .ha-record-chamber :is(a,button,input,textarea,select):focus-visible{
        outline:2px solid var(--theme-accent)!important;outline-offset:3px!important;
      }
    `;
    try{localStorage.setItem("vha-mood-preset-v2",theme.id);}catch{}
  }
  function resetMoodTheme(){
    const html=document.documentElement;
    ["--theme-page","--theme-surface","--theme-raised","--theme-text","--theme-muted","--theme-accent","--theme-secondary","--theme-border","--theme-glow"].forEach(k=>html.style.removeProperty(k));
    delete html.dataset.vhaMood;
    html.style.removeProperty("color-scheme");
    document.body.style.removeProperty("background-color");
    document.body.style.removeProperty("color");
    document.getElementById("vha-mood-global-overrides")?.remove();
    document.getElementById("vha-mood-profile")?.remove();
    document.getElementById("vha-mood-fonts")?.remove();
    try{localStorage.removeItem("vha-mood-preset-v2");localStorage.removeItem("vha-mood-ai-theme-v1");localStorage.removeItem("vha-mood-palette");}catch{}
  }
  function restoreMoodTheme(){
    try{
      localStorage.removeItem("vha-mood-ai-theme-v1");
      localStorage.removeItem("vha-mood-palette");
      const emotion=localStorage.getItem("vha-mood-preset-v2");
      if(emotion&&moodPresets[emotion]&&!(isPrivateCms&&emotion==="old-school"))setMoodTheme(moodPresets[emotion]);
    }catch{}
  }
  function applyMoodPreset(emotion){
    const status=root.querySelector(".vha-mood-status");
    const preset=moodPresets[emotion];
    if(!preset){status.textContent="Choose an emotion first.";return;}
    setMoodTheme(preset);
    status.textContent=preset.mood+" atmosphere applied. "+preset.interpretation;
  }
  restoreMoodTheme();
  const emotionSelect=root.querySelector("#vha-mood-emotion");
  if(!isPrivateCms&&emotionSelect&&!emotionSelect.querySelector('option[value="old-school"]')){
    const visualGroup=document.createElement("optgroup");
    visualGroup.label="Visual direction";
    const oldSchoolOption=document.createElement("option");
    oldSchoolOption.value="old-school";
    oldSchoolOption.textContent="Old School";
    visualGroup.append(oldSchoolOption);
    emotionSelect.append(visualGroup);
    const moodLabel=root.querySelector('label[for="vha-mood-emotion"]');
    if(moodLabel)moodLabel.textContent="Choose a mood or visual atmosphere";
    const moodNote=root.querySelector("#vha-mood-note");
    if(moodNote)moodNote.textContent="Eight emotional atmospheres, plus Old School: a warm, text-first editorial direction. Your choice stays in this browser.";
  }
  const trigger = root.querySelector(".vha-tools-trigger");
  const panel = root.querySelector(".vha-tools-panel");

  document.addEventListener("click",async event=>{
    const button=event.target.closest('#vha-viewer-tools [data-tool]');
    if(!button)return;
    const tool=button.dataset.tool;
    if(tool==="mood"){
      const open=root.dataset.moodOpen!=="true";
      root.dataset.moodOpen=String(open);
      button.setAttribute("aria-expanded",String(open));
      const emotion=root.querySelector("#vha-mood-emotion");
      if(open)requestAnimationFrame(()=>emotion?.focus());
    }else if(tool==="apply-mood"){
      applyMoodPreset(root.querySelector("#vha-mood-emotion")?.value);
    }else if(tool==="reset-mood"){
      resetMoodTheme();
      root.querySelector("#vha-mood-emotion").value="";
      root.querySelector(".vha-mood-status").textContent="Default website theme restored across the website.";
    }
  });
  window.VHACrystal?.registerTool({id:"mood",label:"MATCH MY MOOD",description:"Choose a considered visual atmosphere for one of eight core emotions.",presentation:"panel",run:()=>document.querySelector('[data-tool="mood"]')?.click()});
})();