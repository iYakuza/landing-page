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
  function setOldSchoolLayout(enabled){
    const id="vha-old-school-sidebar";
    let sidebar=document.getElementById(id);
    const meta=document.querySelector('meta[name="theme-color"]');
    if(!enabled){
      sidebar?.remove();
      document.body.classList.remove("vha-old-school-layout");
      if(meta?.dataset.vhaDefaultThemeColor!==undefined){
        meta.content=meta.dataset.vhaDefaultThemeColor;
        delete meta.dataset.vhaDefaultThemeColor;
      }
      return;
    }
    document.body.classList.add("vha-old-school-layout");
    if(meta){
      if(meta.dataset.vhaDefaultThemeColor===undefined)meta.dataset.vhaDefaultThemeColor=meta.content||"";
      meta.content="#F1F1F1";
    }
    if(sidebar)return;
    sidebar=document.createElement("aside");
    sidebar.id=id;
    sidebar.className="vha-old-school-sidebar";
    sidebar.setAttribute("aria-label","Old School website navigation");
    sidebar.innerHTML=`
      <a class="vha-old-school-identity" href="/landing-page/" aria-label="Emanuel Ștefancu — home">
        <img class="vha-old-school-avatar" src="https://emanuelstefancu.wordpress.com/wp-content/uploads/2020/08/avatar_e68a8e24105c_128.jpg" alt="Emanuel Ștefancu" width="64" height="64">
        <span class="vha-old-school-identity-copy"><strong>Emanuel Ștefancu</strong><small>Tenac superior prin mediocritate.</small></span>
      </a>
      <figure class="vha-old-school-cover">
        <img src="https://emanuelstefancu.wordpress.com/wp-content/uploads/2020/08/160020742873.jpg" alt="Image from the original personal website" width="647" height="1847" loading="lazy" decoding="async">
      </figure>
      <nav class="vha-old-school-nav" aria-label="Website sections">
        <a href="/landing-page/">Home</a>
        <a href="/landing-page/green-dream/">Green Dream</a>
        <a href="/landing-page/transmissions/">Transmissions</a>
        <a href="/landing-page/human-archive/">Human Archive</a>
        <a href="/landing-page/signals/">Signals</a>
        <a href="/landing-page/cv/">About / CV</a>
      </nav>
      <div class="vha-old-school-sidebar-footer">
        <a class="vha-old-school-original" href="https://emanuelstefancu.com/" target="_blank" rel="noopener noreferrer">Original website ↗</a>
        <a class="vha-old-school-brand" href="/landing-page/" aria-label="Verse After Hours — Know yourself to be yourself">
          <img src="/landing-page/assets/va-logo-green-dream.svg" alt="" width="34" height="30">
          <span>KNOW YOURSELF TO BE YOURSELF.</span>
        </a>
      </div>`;
    const current=window.location.pathname.replace(/\/+$/,"")||"/";
    sidebar.querySelectorAll("nav a").forEach(link=>{
      const path=new URL(link.href,window.location.href).pathname.replace(/\/+$/,"")||"/";
      if(path==="/" ? current==="/" : current===path||current.startsWith(path+"/"))link.setAttribute("aria-current","page");
    });
    document.body.prepend(sidebar);
  }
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
      id:"old-school", mood:"Old School", interpretation:"A complete editorial layout inspired by the original personal website and WordPress Twenty Fifteen.",
      page:"#F1F1F1", surface:"#FFFFFF", accent:"#5C6000", muted:"#767676", border:"#888888", glow:"#5C6000",
      radius:4, lineHeight:1.82, letterSpacing:0, gap:24, padding:28,
      bodyFont:"serif", displayFont:"sans", shadow:0, typeScale:1.02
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
      if(theme.id==="old-school")setOldSchoolLayout(true);else setOldSchoolLayout(false);

    try{localStorage.setItem("vha-mood-preset-v2",theme.id);}catch{}
  }
  function resetMoodTheme(){
    const html=document.documentElement;
    ["--theme-page","--theme-surface","--theme-raised","--theme-text","--theme-muted","--theme-accent","--theme-secondary","--theme-border","--theme-glow"].forEach(k=>html.style.removeProperty(k));
    delete html.dataset.vhaMood;
    html.style.removeProperty("color-scheme");
    document.body.style.removeProperty("background-color");
    document.body.style.removeProperty("color");
    setOldSchoolLayout(false);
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
    if(moodNote)moodNote.textContent="Eight emotional atmospheres, plus Old School: a complete editorial layout inspired by the original website. Your choice stays in this browser.";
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