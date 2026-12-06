/* Presentation — in-page editorial reader and post reading mode.
   This is not a browser fullscreen control. */
(() => {
  // Fullscreen post reader: permalink views use the actual transmission, not the editorial chapter deck.
  const postReaderStyle=document.createElement("style");
  postReaderStyle.id="vha-post-reader-style";
  postReaderStyle.textContent=`
    body.vha-post-fullscreen{overflow:hidden!important;background:#050906!important}
    body.vha-post-fullscreen .gd-nav,body.vha-post-fullscreen .gd-footer,
    body.vha-post-fullscreen .posts-hero,body.vha-post-fullscreen .posts-heading,
    body.vha-post-fullscreen .movement-index,body.vha-post-fullscreen .posts-filters,
    body.vha-post-fullscreen #posts-load-more,body.vha-post-fullscreen #posts-empty-search,
    body.vha-post-fullscreen .posts-note,body.vha-post-fullscreen .post-back,
    body.vha-post-fullscreen .post-edit-button{display:none!important}
    body.vha-post-fullscreen .posts-main,body.vha-post-fullscreen .posts-content,
    body.vha-post-fullscreen #posts-list{display:block!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;background:#050906!important}
    body.vha-post-fullscreen #posts-list>.post-card{position:fixed!important;inset:0!important;z-index:2147482990!important;display:block!important;overflow-y:auto!important;overscroll-behavior:contain!important;width:100vw!important;height:100dvh!important;max-width:none!important;margin:0!important;padding:clamp(72px,9vh,112px) clamp(22px,9vw,150px) 90px!important;border:0!important;border-radius:0!important;background:radial-gradient(ellipse at 80% 0%,#17251a 0%,#080d09 48%,#050906 100%)!important;color:#e8f4df!important;box-shadow:none!important}
    body.vha-post-fullscreen .post-card h3{max-width:1100px!important;margin:0 0 28px!important;font-size:clamp(36px,6vw,82px)!important;line-height:1.02!important;letter-spacing:-.045em!important;color:#f0f2e8!important}
    body.vha-post-fullscreen .post-card .post-card-top{display:flex!important;gap:14px!important;margin:0 0 24px!important;color:#aab9a5!important;font:10px/1.5 ui-monospace,monospace!important;letter-spacing:.12em!important;text-transform:uppercase}
    body.vha-post-fullscreen .post-card .post-detail-grid{display:grid!important;grid-template-columns:minmax(0,1.5fr) minmax(220px,.7fr)!important;gap:clamp(24px,5vw,72px)!important;max-width:1250px!important}
    body.vha-post-fullscreen .post-card .post-detail-grid.text-only{display:block!important}
    body.vha-post-fullscreen .post-card .post-detail-copy,body.vha-post-fullscreen .post-card .post-body{max-width:820px!important;color:#d7ded2!important;font-size:clamp(16px,1.5vw,21px)!important;line-height:1.85!important}
    body.vha-post-fullscreen .post-card .post-detail-copy p,body.vha-post-fullscreen .post-card .post-body p{margin:0 0 1.35em!important}
    body.vha-post-fullscreen .post-card .post-detail-copy h2,body.vha-post-fullscreen .post-card .post-body h2{margin:1.8em 0 .65em!important;font-size:clamp(24px,3vw,42px)!important;line-height:1.15!important;color:#e8f4df!important}
    body.vha-post-fullscreen .post-card .post-detail-copy h3,body.vha-post-fullscreen .post-card .post-body h3{font-size:clamp(20px,2.4vw,32px)!important;color:#e8f4df!important}
    body.vha-post-fullscreen .post-card blockquote{margin:2em 0!important;padding:8px 0 8px 22px!important;border-left:2px solid #d8ff3e!important;color:#d8ffb2!important}
    body.vha-post-fullscreen .post-card a{color:#d8ff3e!important}
    body.vha-post-fullscreen .post-card .post-detail-media img,body.vha-post-fullscreen .post-card .post-media img{max-width:100%!important;height:auto!important}
    body.vha-post-fullscreen .post-card video,body.vha-post-fullscreen .post-card audio{max-width:100%!important}
    #vha-post-reader-close{position:fixed;z-index:2147483009;top:18px;right:22px;display:none;align-items:center;gap:9px;padding:10px 13px;border:1px solid #d8ff3e;background:#080e09;color:#d8ff3e;font:10px/1.2 ui-monospace,monospace;letter-spacing:.1em;cursor:pointer}
    body.vha-post-fullscreen #vha-post-reader-close{display:flex}
    #vha-post-reader-close:hover,#vha-post-reader-close:focus-visible{background:#d8ff3e;color:#050906;outline:2px solid #d8ff3e;outline-offset:3px}
    body.vha-post-fullscreen #vha-viewer-tools{z-index:2147483010}
    @media(max-width:700px){body.vha-post-fullscreen #posts-list>.post-card{padding:76px 22px 90px!important}body.vha-post-fullscreen .post-card .post-detail-grid{grid-template-columns:1fr!important}#vha-post-reader-close{top:10px;right:10px}}
  `;
  document.head.appendChild(postReaderStyle);
  const postReaderClose=document.createElement("button");
  postReaderClose.id="vha-post-reader-close";postReaderClose.type="button";
  postReaderClose.innerHTML="&#8592; BACK TO ARCHIVE";
  postReaderClose.setAttribute("aria-label","Exit presentation reader and return to archive");
  document.body.appendChild(postReaderClose);
  function hasPostPermalink(){return Boolean(new URLSearchParams(location.search).get("post"))}
  function startPostReader(){
    const article=document.querySelector("#posts-list > .post-card");
    if(!hasPostPermalink()||!article)return false;
    document.body.classList.add("vha-post-fullscreen");
    document.body.classList.remove("vha-presentation-active");
    const manuscript=document.getElementById("vha-manuscript");
    if(manuscript)manuscript.setAttribute("aria-hidden","true");
    return true;
  }
  function stopPostReader(){
    document.body.classList.remove("vha-post-fullscreen");
    if(hasPostPermalink())document.querySelector("#posts-list > .post-card")?.scrollIntoView({block:"start"});
  }
  postReaderClose.addEventListener("click",()=>{
    stopPostReader();
    const url=new URL(location.href);url.searchParams.delete("post");
    location.href=url.pathname+(url.search?url.search:"")+url.hash;
  });
  const postReaderObserver=new MutationObserver(()=>{if(hasPostPermalink())startPostReader()});
  postReaderObserver.observe(document.body,{childList:true,subtree:true});
  if(hasPostPermalink())startPostReader();

  const laurelStyle=document.createElement("style");
  laurelStyle.id="vha-laurel-interface-style";
  laurelStyle.textContent=`
    body:not(.vha-presentation-active)::after{content:"";position:fixed;inset:0;z-index:2147482990;pointer-events:none;opacity:.045;background-image:radial-gradient(#d8ff8a .55px,transparent .75px),radial-gradient(#d8ff8a .45px,transparent .7px);background-size:7px 7px,13px 13px;background-position:0 0,3px 5px}
    .gd-nav{background-image:linear-gradient(180deg,#d8ff3e08,transparent 70%),repeating-linear-gradient(90deg,transparent 0 44px,#d8ff3e04 45px 46px)!important;border-top:1px solid #d8ff3e38!important;box-shadow:inset 0 1px #ffffff08,0 5px 22px #0005!important}
    .gd-nav .vha-laurel-ornament{position:absolute;inset:0 12px;display:flex;align-items:center;justify-content:space-between;pointer-events:none;z-index:0;opacity:.76}
    .gd-nav .vha-laurel-ornament svg{width:31px;height:62px;overflow:visible;filter:drop-shadow(0 0 4px #d8ff3e20)}
    .gd-nav .vha-laurel-ornament path{fill:none;stroke:#b8d98a;stroke-width:1.2;stroke-linecap:round}
    .gd-nav .vha-laurel-ornament ellipse{fill:#b8d98a;fill-opacity:.25;stroke:#b8d98a;stroke-width:.8}
    .gd-nav .vha-laurel-ornament .right{transform:scaleX(-1)}
    .gd-nav>*:not(.vha-laurel-ornament){position:relative;z-index:1}
    .gd-nav .gd-brand b{border-color:#b8d98a!important;box-shadow:inset 0 0 0 2px #b8d98a12,0 0 0 1px #b8d98a1c!important}
    @media(max-width:760px){.gd-nav .vha-laurel-ornament{inset:0 5px;opacity:.38}.gd-nav .vha-laurel-ornament svg{width:17px;height:44px}}
    @media(prefers-reduced-motion:reduce){.gd-nav,.gd-nav *{scroll-behavior:auto!important}}
  `;
  document.head.appendChild(laurelStyle);
  document.querySelectorAll(".gd-nav").forEach(nav=>{
    if(nav.querySelector(".vha-laurel-ornament"))return;
    const ornament=document.createElement("div");
    ornament.className="vha-laurel-ornament";
    ornament.setAttribute("aria-hidden","true");
    ornament.innerHTML='<svg viewBox="0 0 36 72" aria-hidden="true"><path d="M29 66C25 48 19 26 6 7"/><ellipse cx="10" cy="15" rx="3" ry="7" transform="rotate(-35 10 15)"/><ellipse cx="15" cy="24" rx="3" ry="7" transform="rotate(-30 15 24)"/><ellipse cx="19" cy="34" rx="3" ry="7" transform="rotate(-25 19 34)"/><ellipse cx="23" cy="44" rx="3" ry="7" transform="rotate(-20 23 44)"/><ellipse cx="26" cy="54" rx="3" ry="7" transform="rotate(-15 26 54)"/><ellipse cx="7" cy="7" rx="2" ry="5" transform="rotate(-35 7 7)"/></svg><svg class="right" viewBox="0 0 36 72" aria-hidden="true"><path d="M29 66C25 48 19 26 6 7"/><ellipse cx="10" cy="15" rx="3" ry="7" transform="rotate(-35 10 15)"/><ellipse cx="15" cy="24" rx="3" ry="7" transform="rotate(-30 15 24)"/><ellipse cx="19" cy="34" rx="3" ry="7" transform="rotate(-25 19 34)"/><ellipse cx="23" cy="44" rx="3" ry="7" transform="rotate(-20 23 44)"/><ellipse cx="26" cy="54" rx="3" ry="7" transform="rotate(-15 26 54)"/><ellipse cx="7" cy="7" rx="2" ry="5" transform="rotate(-35 7 7)"/></svg>';
    nav.prepend(ornament);
  });
})();
