/* Shared Old School layout lifecycle. Loaded by Crystal and the standalone manuscript bridge. */
(() => {
  const sidebarId="vha-old-school-sidebar";
  function apply(){
    let sidebar=document.getElementById(sidebarId);
    const meta=document.querySelector('meta[name="theme-color"]');
    document.body.classList.add("vha-old-school-layout");
    if(meta){
      if(meta.dataset.vhaDefaultThemeColor===undefined)meta.dataset.vhaDefaultThemeColor=meta.content||"";
      meta.content="#F1F1F1";
    }
    if(sidebar)return;
    sidebar=document.createElement("aside");
    sidebar.id=sidebarId;
    sidebar.className="vha-old-school-sidebar";
    sidebar.setAttribute("aria-label","Old School website navigation");
    sidebar.innerHTML=`
      <a class="vha-old-school-identity" href="/landing-page/" aria-label="Emanuel Ștefancu — home">
        <span class="vha-old-school-avatar" aria-hidden="true">EȘ</span>
        <span class="vha-old-school-identity-copy"><strong>Emanuel Ștefancu</strong><small>Tenac superior prin mediocritate.</small></span>
      </a>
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
      if(path==="/landing-page" ? current===path : current===path||current.startsWith(path+"/"))link.setAttribute("aria-current","page");
    });
    document.body.prepend(sidebar);
  }
  function reset(){
    document.getElementById(sidebarId)?.remove();
    document.body.classList.remove("vha-old-school-layout");
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta?.dataset.vhaDefaultThemeColor!==undefined){
      meta.content=meta.dataset.vhaDefaultThemeColor;
      delete meta.dataset.vhaDefaultThemeColor;
    }
  }
  window.VHAOldSchoolLayout=Object.freeze({apply,reset});
})();
