/* Standalone Green Dream editorial manuscript. No Crystal runtime required. */
(() => {
  // Fullscreen opens the project's editorial manuscript: a sequence of designed, navigable chapters.
  let presentationActive = false;
  let slideIndex = 0;
  const manuscriptSlides = [
    {route:"/landing-page/",chapter:"PROLOGUE · THE ARCHIVE",kicker:"VERSE AFTER HOURS / FIELD NOTES 001",title:"A BOOKLET<br>OF <em>WHAT REMAINS.</em>",body:"Not a product tour. Not a deck of talking points. This is a living manuscript assembled from the traces we leave behind.<br><br>Begin at the beginning: before the first witness, before the first story, before anyone could call the universe beautiful.",note:"A project about nature, humanity, memory, and the machine.",visual:"cosmos",mark:"∞"},
    {route:"/landing-page/green-dream/",chapter:"I · SHIVA'S GREEN DREAM",kicker:"THE THESIS / NATURE · GOD · HUMANITY",title:"LET THE MACHINE<br>SERVE <em>LIFE.</em>",body:"Green Dream is a small island in the noise: a place to ask what happens when technology grows faster than wisdom, and when progress forgets the living world that makes it possible.<br><br>Shiva's dream is not an escape from the world. It is a call to see its cycles clearly: creation, preservation, destruction, renewal.",note:"Let life remember what is sacred.",visual:"green",mark:"✧"},
    {route:"/landing-page/transmissions/the-awakening/",chapter:"II · THE AWAKENING",kicker:"MOVEMENT 01 / ATTENTION RETURNS",title:"FIRST, WE <em>NOTICE.</em>",body:"A signal breaks through the static. Something ordinary becomes strange enough to see again. The first movement is attention: noticing the self, the world, and the quiet distance between what is happening and what we tell ourselves is happening.<br><br>Every journey begins when the automatic becomes visible.",note:"The first act of change is to look.",visual:"human",mark:"01"},
    {route:"/landing-page/transmissions/the-descent/",chapter:"III · THE DESCENT",kicker:"MOVEMENT 02 / INTO THE UNKNOWN",title:"GO DOWN<br>TO GO <em>DEEPER.</em>",body:"Not every answer waits in the light. The descent enters uncertainty, grief, contradiction, and the truths we postpone because knowing them might ask us to change.<br><br>This is not worship of darkness. It is the courage to stop confusing comfort with truth.",note:"Do not look away from what asks to be understood.",visual:"mirror",mark:"02"},
    {route:"/landing-page/transmissions/the-reconnection/",chapter:"IV · THE RECONNECTION",kicker:"MOVEMENT 03 / THE LIVING THREAD",title:"WE WERE NEVER<br>ONLY <em>SEPARATE.</em>",body:"A body, a forest, a memory, a friend, a river. The world is not a collection of isolated objects; it is a web of relationships, exchanges, and dependencies.<br><br>Reconnection means returning attention to the living things and small acts that hold us here.",note:"Belonging is a practice, not a possession.",visual:"water",mark:"03"},
    {route:"/landing-page/transmissions/the-transformation/",chapter:"V · THE TRANSFORMATION",kicker:"MOVEMENT 04 / CHANGE OF FORM",title:"NOTHING LIVES<br>WITHOUT <em>CHANGING.</em>",body:"Stone becomes a grain. A belief becomes a question. A mistake becomes a map. The old form loosens, and what seemed like an ending reveals itself as material for another beginning.<br><br>Transformation is not erasure. It is change that carries traces of what came before.",note:"Become new without pretending you were never old.",visual:"stone",mark:"04"},
    {route:"/landing-page/transmissions/the-return/",chapter:"VI · THE RETURN",kicker:"MOVEMENT 05 / CARRY THE LIGHT HOME",title:"RETURN WITH<br>DIFFERENT <em>EYES.</em>",body:"The journey turns back toward ordinary life. Nothing is magically solved. The world remains imperfect, and the work remains unfinished. But attention has changed; the things we carry back can change the way we act.<br><br>Integration is the quiet test of every revelation.",note:"Carry the insight into the everyday.",visual:"sacred",mark:"05"},
    {route:"/landing-page/music/",chapter:"VII · THE SOUND BETWEEN WORDS",kicker:"SOUND ARCHIVE / THE RADIO PLAYS ON",title:"SOME THINGS<br>ARE FELT BEFORE<br>THEY ARE <em>SAID.</em>",body:"Sound makes a room inside time. A song can hold a season, summon a vanished place, or give shape to a feeling that language has not caught up with yet.<br><br>This is the listening room: a companion to the text, not an escape from it.",note:"Listen slowly. Let the silence have its share.",visual:"stars",mark:"♪"},
    {route:"/landing-page/signals/",chapter:"VIII · THE COMMON ARCHIVE",kicker:"COMMUNITY SIGNALS / MANY SMALL WITNESSES",title:"A MEMORY IS<br>NEVER ONLY <em>ONE VOICE.</em>",body:"A project becomes more than its author when other people leave traces inside it. A signal, a thought, a question, a fragment of experience: each is a grain that another person may find later.<br><br>This archive is not the whole sea. It is evidence that someone was here, and chose to leave something behind.",note:"Make room for voices that are not your own.",visual:"sand",mark:"∞"},
    {route:"/landing-page/cv/",chapter:"COLOPHON · THE MAKER",kicker:"ABOUT THE PERSON BEHIND THE PROJECT",title:"A HUMAN HAND<br>IN THE <em>LOOP.</em>",body:"This project is made through curiosity, writing, design, experiments, mistakes, repair, and collaboration with tools. It is a work in progress, not a claim to have solved the questions it raises.<br><br>The maker is part of the record, but never the whole story.",note:"The manuscript ends here. The work continues in the world.",visual:"iteration",mark:"V/A"}
  ];
  const manuscriptStyle = document.createElement("style");
  manuscriptStyle.id = "vha-manuscript-style";
  manuscriptStyle.textContent = "\nbody{margin:0;background:#080b09}\n#vha-manuscript{position:fixed;inset:0;z-index:2147483006;display:none;overflow:hidden;background:#080b09;color:#e8e6d8;font-family:Georgia,'Times New Roman',serif}\n#vha-manuscript[aria-hidden=\"false\"]{display:block}#vha-manuscript *{box-sizing:border-box}\n#vha-manuscript .vm-noise{position:absolute;inset:0;pointer-events:none;opacity:.12;background-image:radial-gradient(#e8e6d8 0.5px,transparent .8px);background-size:5px 5px}\n#vha-manuscript .vm-top{position:absolute;z-index:5;top:0;left:0;right:0;display:flex;justify-content:space-between;gap:12px;padding:20px 4vw;border-bottom:1px solid #e8e6d81c;color:#a7ad9c;font:10px/1.3 ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}\n#vha-manuscript .vm-brand{color:#d8ff8a}\n#vha-manuscript .vm-stage{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(260px,.95fr);align-items:center;gap:4vw;padding:100px 9vw;opacity:0;transform:translateX(24px);transition:opacity .3s ease,transform .3s ease;pointer-events:none}\n#vha-manuscript .vm-stage.vm-active{opacity:1;transform:translateX(0);pointer-events:auto}\n#vha-manuscript .vm-copy{position:relative;z-index:2;max-width:760px}\n#vha-manuscript .vm-kicker{margin:0 0 22px;color:#d8ff8a;font:10px/1.5 ui-monospace,monospace;letter-spacing:.16em;text-transform:uppercase}\n#vha-manuscript .vm-chapter{margin:0 0 18px;color:#8f9b8c;font:10px/1.5 ui-monospace,monospace;letter-spacing:.13em;text-transform:uppercase}\n#vha-manuscript .vm-title{margin:0 0 25px;font-size:clamp(36px,6.3vw,92px);font-weight:400;line-height:.91;letter-spacing:-.065em;text-wrap:balance}\n#vha-manuscript .vm-title em{color:#d8ff8a;font-weight:400}\n#vha-manuscript .vm-body{max-width:650px;color:#d0d3c8;font-size:clamp(15px,1.35vw,20px);line-height:1.7}\n#vha-manuscript .vm-note{margin-top:25px;padding-top:13px;border-top:1px solid #d8ff8a4d;color:#aeb99e;font-size:13px;font-style:italic;line-height:1.6}\n#vha-manuscript .vm-art{position:relative;min-height:min(56vh,570px);height:100%;display:grid;place-items:center;overflow:hidden;isolation:isolate}\n#vha-manuscript .vm-orb{position:relative;width:min(34vw,410px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e6e5ce 0%,#9fae95 3%,#384c3a 13%,#101a18 38%,#060908 68%);box-shadow:inset -35px -25px 70px #000c,0 0 100px #a6cb6c15}\n#vha-manuscript .vm-orb:before{content:\"\";position:absolute;inset:-15%;border:1px solid #d8ff8a38;border-radius:50%;transform:rotate(-25deg) scaleY(.3)}\n#vha-manuscript .vm-orb:after{content:\"\";position:absolute;inset:12%;border:1px solid #e8e6d81c;border-radius:50%;transform:rotate(45deg) scaleY(.28)}\n#vha-manuscript .vm-mark{position:absolute;z-index:2;color:#e8e6d8;font-size:clamp(100px,19vw,260px);font-weight:400;line-height:1;opacity:.75;text-shadow:0 0 50px #d8ff8a12}\n#vha-manuscript [data-visual=\"water\"] .vm-orb{border-radius:48% 52% 62% 38%;background:radial-gradient(ellipse at 30% 25%,#8caa9b,#294c4b 20%,#0d2424 55%,#060a09 72%);transform:rotate(-18deg) scaleY(.75)}\n#vha-manuscript [data-visual=\"stone\"] .vm-orb,#vha-manuscript [data-visual=\"sand\"] .vm-orb{width:min(28vw,320px);border-radius:42% 58% 54% 46%;background:radial-gradient(circle at 30% 25%,#c2bda0,#706e58 17%,#34392f 45%,#0a0c09 72%);transform:rotate(23deg) scaleY(.72)}\n#vha-manuscript [data-visual=\"sand\"] .vm-orb{width:min(14vw,170px);background:radial-gradient(circle at 30% 25%,#e4d7a7,#9b8b5e 35%,#393426 75%)}\n#vha-manuscript [data-visual=\"sacred\"] .vm-orb,#vha-manuscript [data-visual=\"green\"] .vm-orb{background:radial-gradient(circle at 50% 50%,#d8ff8a 0%,#667c43 3%,#182419 15%,#050806 60%);box-shadow:0 0 100px #d8ff8a18}\n#vha-manuscript [data-visual=\"machine\"] .vm-orb{border-radius:4px;background:repeating-linear-gradient(0deg,#0a100b 0 10px,#253622 11px 12px),repeating-linear-gradient(90deg,transparent 0 20px,#d8ff8a26 21px 22px)}\n#vha-manuscript [data-visual=\"iteration\"] .vm-orb{background:repeating-radial-gradient(circle at 50% 50%,#0a100b 0 18px,#35482e 19px 20px,#0a100b 21px 34px)}\n#vha-manuscript .vm-bottom{position:absolute;z-index:6;bottom:0;left:0;right:0;display:flex;align-items:center;gap:14px;padding:18px 4vw;border-top:1px solid #e8e6d81c;background:#080b09e8}\n#vha-manuscript .vm-progress-track{height:2px;flex:1;background:#ffffff1b}#vha-manuscript .vm-progress-fill{height:100%;width:0;background:#d8ff8a;transition:width .25s}\n#vha-manuscript .vm-counter{min-width:85px;color:#d8ff8a;font:10px ui-monospace,monospace;letter-spacing:.1em}\n#vha-manuscript .vm-bottom button{width:38px;height:36px;border:1px solid #d8ff8a55;background:transparent;color:#e8e6d8;font-size:18px;cursor:pointer}\n#vha-manuscript .vm-bottom button:hover,#vha-manuscript .vm-bottom button:focus-visible{background:#d8ff8a;color:#080b09;outline:2px solid #d8ff8a;outline-offset:2px}\n#vha-manuscript .vm-exit{margin-left:8px!important;font:10px ui-monospace,monospace!important;width:auto!important;padding:0 12px}\n@media(max-width:760px){#vha-manuscript .vm-top{padding:14px 5vw;font-size:8px}#vha-manuscript .vm-stage{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) 90px;gap:0;padding:76px 7vw 80px;overflow-y:auto;align-content:center}#vha-manuscript .vm-title{font-size:clamp(34px,10vw,64px);margin-bottom:16px}#vha-manuscript .vm-body{font-size:14px;line-height:1.55}#vha-manuscript .vm-note{margin-top:14px;font-size:12px}#vha-manuscript .vm-art{min-height:90px;height:90px}#vha-manuscript .vm-orb{width:90px}#vha-manuscript .vm-mark{font-size:90px}#vha-manuscript .vm-bottom{padding:10px 5vw;gap:8px}#vha-manuscript .vm-counter{min-width:70px;font-size:9px}#vha-manuscript .vm-bottom button{width:34px;height:32px}#vha-manuscript .vm-exit{padding:0 8px!important;margin-left:0!important}}\n@media(max-height:650px) and (min-width:761px){#vha-manuscript .vm-stage{padding-top:72px;padding-bottom:66px}#vha-manuscript .vm-title{font-size:clamp(32px,5vw,64px)}#vha-manuscript .vm-body{font-size:14px;line-height:1.5}#vha-manuscript .vm-art{min-height:250px}}\n@media(prefers-reduced-motion:reduce){#vha-manuscript *{transition:none!important}}\n";
  document.head.appendChild(manuscriptStyle);
  const manuscript = document.createElement("main");
  manuscript.id = "vha-manuscript";
  manuscript.setAttribute("aria-hidden","true");
  manuscript.setAttribute("aria-label","Verse After Hours project manuscript");
  manuscript.innerHTML = '<div class="vm-noise" aria-hidden="true"></div><header class="vm-top"><span class="vm-brand">V/A · VERSE AFTER HOURS</span><span>THE LIVING MANUSCRIPT / 2026</span></header><div class="vm-slides"></div><footer class="vm-bottom"><button type="button" data-vm="prev" aria-label="Previous chapter" title="Previous chapter">←</button><div class="vm-progress-track"><div class="vm-progress-fill"></div></div><span class="vm-counter" aria-live="polite">01 / 13</span><button type="button" data-vm="next" aria-label="Next chapter" title="Next chapter">→</button><button type="button" class="vm-exit" data-vm="exit">CLOSE ✕</button></footer>';
  document.body.appendChild(manuscript);
  const slideContainer = manuscript.querySelector(".vm-slides");
  manuscriptSlides.forEach((slide,index) => {
    const section = document.createElement("article");
    section.className = "vm-stage" + (index===0?" vm-active":"");
    section.setAttribute("aria-label",slide.chapter);
    section.innerHTML = '<div class="vm-copy"><p class="vm-kicker">'+slide.kicker+'</p><p class="vm-chapter">'+slide.chapter+'</p><h1 class="vm-title">'+slide.title+'</h1><div class="vm-body">'+slide.body+'</div><p class="vm-note">'+slide.note+'</p></div><div class="vm-art" data-visual="'+slide.visual+'" aria-hidden="true"><div class="vm-orb"></div><span class="vm-mark">'+slide.mark+'</span></div>';
    slideContainer.appendChild(section);
  });
  const slideCounter=manuscript.querySelector(".vm-counter");
  const slideProgress=manuscript.querySelector(".vm-progress-fill");
  function normalizedPath(path) {
    const clean=String(path||"/").split(/[?#]/)[0];
    return clean.endsWith("/")?clean:clean+"/";
  }
  function getManuscriptIndex(path) {
    const current=normalizedPath(path||location.pathname);
    let best=-1,bestLength=-1;
    manuscriptSlides.forEach((slide,i)=>{
      const route=normalizedPath(slide.route);
      const matches=current===route || (route!=="/landing-page/" && current.startsWith(route));
      if(matches&&route.length>bestLength){best=i;bestLength=route.length;}
    });
    return best>=0?best:0;
  }
  function navigateManuscriptChapter(next) {
    const target=Math.max(0,Math.min(manuscriptSlides.length-1,next));
    showManuscriptSlide(target);
  }
  function showManuscriptSlide(next) {
    slideIndex=Math.max(0,Math.min(manuscriptSlides.length-1,next));
    slideContainer.querySelectorAll(".vm-stage").forEach((slide,i)=>slide.classList.toggle("vm-active",i===slideIndex));
    slideCounter.textContent=String(slideIndex+1).padStart(2,"0")+" / "+String(manuscriptSlides.length).padStart(2,"0");
    slideProgress.style.width=((slideIndex+1)/manuscriptSlides.length*100)+"%";
    manuscript.querySelector('[data-vm="prev"]').disabled=slideIndex===0;
    manuscript.querySelector('[data-vm="next"]').disabled=slideIndex===manuscriptSlides.length-1;
    manuscript.querySelector('[data-vm="next"]').setAttribute("aria-label",slideIndex===manuscriptSlides.length-1?"End of manuscript":"Continue to "+manuscriptSlides[slideIndex+1].chapter);
  }
  function startPresentation() {
    presentationActive=true;
    // Focus the reader so keyboard navigation is scoped to the presentation, not the whole page.
    manuscript.setAttribute("tabindex","-1");
    manuscript.focus({preventScroll:true});
    showManuscriptSlide(getManuscriptIndex(location.pathname));
    manuscript.setAttribute("aria-hidden","false");
    document.body.classList.add("vha-presentation-active");
  }
  function stopPresentation() {
    presentationActive=false;
    location.href="/landing-page/";
  }
  manuscript.querySelector('[data-vm="prev"]').addEventListener("click",()=>navigateManuscriptChapter(slideIndex-1));
  manuscript.querySelector('[data-vm="next"]').addEventListener("click",()=>navigateManuscriptChapter(slideIndex+1));
  manuscript.querySelector('[data-vm="exit"]').addEventListener("click",async()=>{
    stopPresentation();
    
  });
  
  manuscript.addEventListener("keydown",e=>{
    if(!presentationActive||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.target&&(e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)))return;
    if(["ArrowRight","ArrowDown","PageDown"," "].includes(e.key)){e.preventDefault();navigateManuscriptChapter(slideIndex+1)}
    else if(["ArrowLeft","ArrowUp","PageUp","Backspace"].includes(e.key)){e.preventDefault();navigateManuscriptChapter(slideIndex-1)}
    else if(e.key==="Home"){e.preventDefault();navigateManuscriptChapter(0)}
    else if(e.key==="End"){e.preventDefault();navigateManuscriptChapter(manuscriptSlides.length-1)}
    else if(e.key==="Escape"){stopPresentation()}
  });


  startPresentation();
})();
