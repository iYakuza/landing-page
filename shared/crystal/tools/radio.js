/* V/A Radio — complete shared player, YouTube playlist engine, drag/resize and controls. */
(() => {
  if (!document.getElementById("gd-radio")) {
    const radio = document.createElement("aside");
    radio.className = "gd-radio";
    radio.id = "gd-radio";
    radio.setAttribute("aria-label", "Draggable radio player");
    radio.innerHTML = '<div class="gd-radio-head" id="gd-drag"><span>◉ V/A RADIO <small>LIVE SIGNAL</small></span><button id="gd-close" aria-label="Minimize radio" aria-expanded="true">−</button></div><div class="gd-radio-body"><div class="gd-eq paused" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="gd-tiny">NOW TRANSMITTING</p><strong class="gd-track" id="gd-track">Green Dream Playlist</strong><small class="gd-artist" id="gd-artist">Choose a video to play</small><div class="gd-controls"><button id="gd-play" aria-label="Play radio">▶ PLAY</button></div><div class="gd-stations gd-video-picker"><label for="gd-video-select">PLAYLIST // SELECT A VIDEO</label><select id="gd-video-select" aria-label="Choose a video from the Green Dream playlist"><option value="">Loading playlist titles…</option></select></div><div class="gd-player" id="gd-player" hidden></div><small class="gd-note" id="gd-radio-note">Loading the video list from your YouTube playlist…</small></div>';
    document.body.appendChild(radio);
  }

(() => {
  const root=document;
  const playlistId='PL-HvxCN6LbEtKhlSDDndY8mdupqTbTlgn';
  const radio=root.querySelector('#gd-radio'),head=root.querySelector('#gd-drag'),track=root.querySelector('#gd-track'),artist=root.querySelector('#gd-artist'),play=root.querySelector('#gd-play'),eq=root.querySelector('.gd-eq'),host=root.querySelector('#gd-player'),note=root.querySelector('#gd-radio-note'),select=root.querySelector('#gd-video-select');
  const close=radio?.querySelector('#gd-close');
  if(!radio||!head||!track||!artist||!play||!eq||!host||!note||!select)return;
  radio.style.setProperty('--acid','#EFF000');
  const radioTheme=document.createElement("style");
  radioTheme.id="vha-radio-theme";
  radioTheme.textContent=`
    #gd-radio{--radio-acid:#EFF000;box-sizing:border-box!important;color:#e8e8df!important;background:linear-gradient(155deg,#11120d 0%,#080907 58%,#050605 100%)!important;border:1px solid rgba(239,240,0,.62)!important;border-radius:2px!important;box-shadow:0 18px 54px rgba(0,0,0,.72),0 0 24px rgba(239,240,0,.09)!important;backdrop-filter:blur(18px)!important;clip-path:none!important;font-family:Arial,Helvetica,sans-serif!important}
    #gd-radio .gd-radio-head{position:relative!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;min-height:56px!important;padding:12px 14px!important;border-bottom:1px solid rgba(239,240,0,.34)!important;background:linear-gradient(100deg,rgba(239,240,0,.12),rgba(239,240,0,.025) 48%,transparent 100%)!important;box-shadow:inset 0 3px 0 #EFF000!important;color:#EFF000!important;font:800 13px/1.1 Arial,Helvetica,sans-serif!important;letter-spacing:1.6px!important;text-transform:uppercase!important}
    #gd-radio .gd-radio-head>span{display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:9px!important;min-width:0!important}
    #gd-radio .gd-radio-head small{display:inline-flex!important;align-items:center!important;gap:5px!important;margin:0!important;padding:4px 6px!important;border:1px solid rgba(239,240,0,.36)!important;background:rgba(239,240,0,.07)!important;color:#EFF000!important;font:700 7px/1 ui-monospace,Consolas,monospace!important;letter-spacing:1.5px!important}
    #gd-radio .gd-radio-head small:before{content:""!important;width:5px!important;height:5px!important;flex:0 0 5px!important;border-radius:50%!important;background:#EFF000!important;box-shadow:0 0 8px rgba(239,240,0,.9)!important}
    #gd-radio .gd-radio-head button{display:grid!important;place-items:center!important;flex:0 0 29px!important;width:29px!important;height:29px!important;padding:0!important;border:1px solid rgba(239,240,0,.55)!important;border-radius:0!important;background:rgba(239,240,0,.08)!important;color:#EFF000!important;font:18px/1 ui-monospace,Consolas,monospace!important;cursor:pointer!important;transition:background .18s ease,color .18s ease,border-color .18s ease!important}
    #gd-radio .gd-radio-head button:hover{border-color:#EFF000!important;background:#EFF000!important;color:#080907!important}
    #gd-radio *,#gd-radio *::before,#gd-radio *::after{box-sizing:border-box!important;min-width:0}
    #gd-radio .gd-radio-body{display:block!important;width:100%!important;min-width:0!important;padding:14px!important;overflow-wrap:anywhere!important}
    #gd-radio .gd-eq i{background:#EFF000!important;box-shadow:0 0 9px rgba(239,240,0,.38)!important}
    #gd-radio .gd-tiny,#gd-radio .gd-video-picker label{color:#EFF000!important;font:700 8px/1.5 ui-monospace,Consolas,monospace!important;letter-spacing:1.5px!important}
    #gd-radio .gd-track{display:block!important;margin-top:3px!important;color:#f4f4eb!important;font:700 14px/1.35 Arial,Helvetica,sans-serif!important;overflow-wrap:anywhere!important}
    #gd-radio .gd-artist,#gd-radio .gd-note{color:#a5a79a!important;font:8px/1.6 ui-monospace,Consolas,monospace!important;letter-spacing:.35px!important}
    #gd-radio .gd-controls button{min-height:34px!important;border:1px solid #EFF000!important;border-radius:0!important;background:rgba(239,240,0,.08)!important;color:#EFF000!important;font:800 9px ui-monospace,Consolas,monospace!important;letter-spacing:1.2px!important;cursor:pointer!important}
    #gd-radio .gd-controls button:first-child{background:#EFF000!important;color:#080907!important}
    #gd-radio .gd-controls button:hover{filter:brightness(1.12)!important}
    #gd-radio .gd-video-picker{display:grid!important;grid-template-columns:1fr!important;gap:7px!important;margin:14px 0 10px!important;padding-top:12px!important;border-top:1px solid rgba(239,240,0,.25)!important}
    #gd-radio #gd-video-select{width:100%!important;min-width:0!important;max-width:100%!important;min-height:34px!important;padding:6px 9px!important;border:1px solid rgba(239,240,0,.4)!important;border-radius:0!important;background:#090a07!important;color:#e8e8df!important;font:9px/1.45 ui-monospace,Consolas,monospace!important}
    #gd-radio #gd-video-select:focus-visible,#gd-radio .gd-radio-head button:focus-visible,#gd-radio .gd-controls button:focus-visible{outline:2px solid #EFF000!important;outline-offset:3px!important}
    #gd-radio #gd-video-select option{background:#090a07!important;color:#e8e8df!important}
    #gd-radio .gd-note{display:block!important;margin-top:9px!important;overflow-wrap:anywhere!important}
    #gd-radio .gd-player{display:block!important;width:100%!important;max-width:100%!important;aspect-ratio:16/9!important;height:auto!important;min-width:0!important;overflow:hidden!important;border:1px solid rgba(239,240,0,.24)!important}
    #gd-radio .gd-player iframe{display:block!important;width:100%!important;max-width:100%!important;height:100%!important;border:0!important}
    #gd-radio .gd-radio-resize:after{background:#EFF000!important;box-shadow:0 0 7px rgba(239,240,0,.55)!important}
    @media(max-width:640px){#gd-radio .gd-radio-body{padding:12px!important}#gd-radio .gd-radio-head{min-height:52px!important;padding:10px 12px!important;font-size:12px!important}}
    @media(prefers-reduced-motion:reduce){#gd-radio .gd-radio-head button,#gd-radio .gd-controls button{transition:none!important}}
  `;
  if(!document.getElementById("vha-radio-theme"))document.head.appendChild(radioTheme);
  const hiddenStyle=document.createElement('style');
  hiddenStyle.textContent=`
    #gd-radio.radio-hidden{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}
    #gd-radio.vha-radio-floating{box-sizing:border-box!important;width:fit-content!important;min-width:min(280px,calc(100vw - 24px))!important;max-width:min(360px,calc(100vw - 24px))!important;min-height:170px!important;max-height:calc(100dvh - 24px)!important;overflow:auto!important;resize:both!important}
    #gd-radio.vha-radio-floating .gd-radio-head{cursor:grab!important;touch-action:none!important;user-select:none!important}
    #gd-radio.vha-radio-floating.gd-radio-dragging .gd-radio-head{cursor:grabbing!important}
    #gd-radio.vha-radio-floating .gd-radio-body{max-height:none!important;overflow:visible!important}
    #gd-radio.vha-radio-floating .gd-radio-head>span{min-width:0!important;overflow-wrap:anywhere!important}
    #gd-radio.vha-radio-floating .gd-player{aspect-ratio:16/9!important}
    #gd-radio.vha-radio-floating #gd-video-select{box-sizing:border-box!important}
  `;
  document.head.appendChild(hiddenStyle);
  if(radio.parentElement!==document.body)document.body.appendChild(radio);

  const playerTarget=document.createElement("div");
  playerTarget.id="gd-radio-player-frame";
  host.replaceChildren(playerTarget);
  let player=null,playing=false,playlistIds=[],apiPromise=null;
  const status=s=>{note.textContent=s};
  function setPlaying(value){
    playing=value;
    play.textContent=value?'■ STOP':'▶ PLAY';
    play.setAttribute('aria-label',value?'Stop radio':'Play radio');
    eq.classList.toggle('paused',!value);
  }
  function updateCurrent(){
    if(!player)return;
    const data=player.getVideoData?.()||{};
    const index=player.getPlaylistIndex?.();
    if(data.title){
      track.textContent=data.title;
      artist.textContent='GREEN DREAM // '+String((Number.isInteger(index)?index:0)+1).padStart(2,'0')+' / '+(playlistIds.length||'…');
      if(Number.isInteger(index)&&select.options[index]){
        select.value=String(index);
        select.options[index].textContent=String(index+1).padStart(2,'0')+' — '+data.title;
      }
    }
  }
  function populatePlaylist(){
    if(!player)return false;
    const ids=player.getPlaylist?.()||[];
    if(!ids.length)return false;
    const previous=select.value;
    playlistIds=ids;
    const frag=document.createDocumentFragment();
    ids.forEach((id,index)=>{
      const option=document.createElement('option');
      option.value=String(index);
      option.textContent=String(index+1).padStart(2,'0')+' — Loading title…';
      option.dataset.videoId=id;
      frag.appendChild(option);
    });
    select.replaceChildren(frag);
    const current=player.getPlaylistIndex?.();
    if(Number.isInteger(current)&&current>=0&&current<ids.length)select.value=String(current);
    else if(previous&&Number(previous)<ids.length)select.value=previous;
    status('Loading '+ids.length+' playlist titles…');
    updateCurrent();
    hydratePlaylistTitles(ids);
    return true;
  }
  async function hydratePlaylistTitles(ids){
    let cache={};
    try{cache=JSON.parse(localStorage.getItem('vha-youtube-title-cache-v1')||'{}')||{}}catch{}
    let cursor=0;
    const workers=Array.from({length:Math.min(4,ids.length)},async()=>{
      while(cursor<ids.length){
        const index=cursor++,id=ids[index];
        let title=cache[id];
        if(!title){
          try{
            const url='https://www.youtube.com/watch?v='+encodeURIComponent(id);
            const response=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(url),{credentials:'omit'});
            if(!response.ok)throw new Error('Title unavailable');
            const data=await response.json();
            title=String(data.title||'').trim();
            if(title)cache[id]=title;
          }catch{}
        }
        const option=select.options[index];
        if(option&&option.dataset.videoId===id)option.textContent=String(index+1).padStart(2,'0')+' — '+(title||'Video '+String(index+1).padStart(2,'0'));
      }
    });
    await Promise.all(workers);
    try{localStorage.setItem('vha-youtube-title-cache-v1',JSON.stringify(cache))}catch{}
    status(ids.length+' playlist tracks ready. Select a song to play it.');
    updateCurrent();
  }
  function loadApi(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(apiPromise)return apiPromise;
    apiPromise=new Promise((resolve,reject)=>{
      const previous=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=()=>{try{previous?.()}catch{} resolve(window.YT)};
      let tag=document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if(!tag){tag=document.createElement('script');tag.src='https://www.youtube.com/iframe_api';tag.async=true;tag.onerror=()=>reject(new Error('YouTube player API could not load'));document.head.appendChild(tag)}
      else if(window.YT?.Player)resolve(window.YT);
    });
    return apiPromise;
  }
  let playerPromise=null;
  function showPlayer(show){
    host.hidden=false;
    if(show){
      host.style.position='relative';host.style.left='auto';host.style.width='100%';host.style.height='auto';host.style.aspectRatio='16 / 9';host.style.opacity='1';host.style.pointerEvents='auto';host.style.overflow='hidden';
      const width=Math.max(1,host.clientWidth||radio.clientWidth-28);
      const height=Math.round(width*9/16);
      host.style.height=height+'px';
      player?.setSize?.(width,height);
    }else{
      host.style.position='absolute';host.style.left='-10000px';host.style.width='1px';host.style.height='1px';host.style.opacity='0';host.style.pointerEvents='none';host.style.overflow='hidden';
    }
  }
  async function start(playNow=true){
    if(player){
      if(playNow){showPlayer(true);player.playVideo();setPlaying(true);status('Playing selected Green Dream track.')}
      else{populatePlaylist();showPlayer(false)}
      return;
    }
    if(playerPromise){
      try{await playerPromise;if(playNow){showPlayer(true);player?.playVideo();setPlaying(true)}}catch{}
      return;
    }
    track.textContent='Connecting to Green Dream…';
    artist.textContent='Loading playlist';
    if(playNow)showPlayer(true);else showPlayer(false);
    play.disabled=true;
    status('Connecting to the playlist…');
    playerPromise=(async()=>{
      const YT=await loadApi();
      await new Promise((resolve,reject)=>{
        player=new YT.Player(playerTarget,{
          width:'1',height:'1',
          playerVars:{listType:'playlist',list:playlistId,autoplay:0,playsinline:1,rel:0,enablejsapi:1,origin:location.origin},
          events:{
            onReady:event=>{
              setPlaying(false);
              let attempts=0;
              const sync=()=>{
                if(populatePlaylist()){resolve();return}
                if(++attempts<24)setTimeout(sync,500);
                else{status('YouTube connected, but the playlist did not return its track list.');resolve()}
              };
              sync();
            },
            onStateChange:event=>{
              if(event.data===1){setPlaying(true);updateCurrent()}
              if(event.data===2||event.data===0)setPlaying(false);
              if(event.data===5)updateCurrent();
            },
            onError:event=>{
              setPlaying(false);
              status('YouTube player error ('+event.data+'). This item may be unavailable or blocked from embedding.');
              reject(new Error('YouTube player error '+event.data));
            }
          }
        });
      });
    })();
    try{
      await playerPromise;
      if(playNow){showPlayer(true);player?.playVideo();setPlaying(true)}
      else{showPlayer(false);setPlaying(false);status('Playlist ready. Choose a song from the dropdown.')}
    }catch(error){
      status(error?.message||'Could not connect to YouTube.');
      setPlaying(false);
      if(!player)playerPromise=null;
    }finally{play.disabled=false}
  }
  window.addEventListener('resize',()=>{
    if(host.hidden||host.style.position==='absolute'||!player)return;
    const width=Math.max(1,host.clientWidth||radio.clientWidth-28);
    const height=Math.round(width*9/16);
    host.style.height=height+'px';
    player.setSize?.(width,height);
  });
  const syncPlayerSize=()=>{
    if(host.hidden||host.style.position==='absolute'||!player)return;
    const width=Math.max(1,host.clientWidth||radio.clientWidth-20);
    const height=Math.round(width*9/16);
    host.style.height=height+'px';
    player.setSize?.(width,height);
  };
  if('ResizeObserver' in window){
    const radioResizeObserver=new ResizeObserver(syncPlayerSize);
    radioResizeObserver.observe(radio);
  }
  play.addEventListener('click',()=>{
    if(playing){player?.pauseVideo();setPlaying(false);status('Playback paused.')}
    else start();
  });
  select.addEventListener('focus',()=>{if(!player&&!playerPromise)start(false)});
  select.addEventListener('pointerdown',()=>{if(!player&&!playerPromise)start(false)});
  select.addEventListener('change',()=>{
    const index=Number(select.value);
    if(!Number.isInteger(index)||index<0||index>=playlistIds.length)return;
    if(player){showPlayer(true);player.playVideoAt(index);setPlaying(true);status('Loading selected playlist track…')}
  });
  function positionRadioAboveButton(){
    const button=document.querySelector('#vha-viewer-tools [data-tool="radio"]');
    if(!button||radio.classList.contains('radio-hidden'))return;
    const anchor=button.getBoundingClientRect();
    const rect=radio.getBoundingClientRect();
    const width=rect.width||280,height=rect.height||220;
    const left=Math.max(8,Math.min(innerWidth-width-8,anchor.left+anchor.width/2-width/2));
    const top=Math.max(8,anchor.top-height-12);
    radio.style.setProperty('left',left+'px','important');
    radio.style.setProperty('top',top+'px','important');
    radio.style.setProperty('right','auto','important');
    radio.style.setProperty('bottom','auto','important');
    radio.style.setProperty('transform','none','important');
  }
  function setRadioHidden(hidden){
    radio.classList.toggle('radio-hidden',hidden);
    radio.setAttribute('aria-hidden',String(hidden));
    radio.hidden=hidden;
    radio.style.setProperty('display',hidden?'none':'block','important');
    radio.style.setProperty('visibility',hidden?'hidden':'visible','important');
    radio.style.setProperty('pointer-events',hidden?'none':'auto','important');
    const toolButton=document.querySelector('#vha-viewer-tools [data-tool="radio"]');
    if(toolButton)toolButton.setAttribute('aria-pressed',String(!hidden));
    if(!hidden)requestAnimationFrame(positionRadioAboveButton);
    if(close){
      close.textContent=hidden?'+':'−';
      close.setAttribute('aria-expanded',String(!hidden));
      close.setAttribute('aria-label',hidden?'Open V/A Radio':'Close V/A Radio');
    }
  }

  // The player is a floating Crystal panel, not a draggable page widget.
  radio.classList.add('vha-radio-floating');
  radio.style.setProperty('position','fixed','important');
  radio.style.setProperty('left','50%','important');
  radio.style.setProperty('right','auto','important');
  radio.style.setProperty('top','auto','important');
  radio.style.setProperty('bottom','calc(14px + 58px + 18px)','important');
  radio.style.setProperty('transform','translateX(-50%)','important');
  radio.style.setProperty('width','fit-content','important');
  radio.style.setProperty('min-width','min(280px, calc(100vw - 24px))','important');
  radio.style.setProperty('max-width','min(360px, calc(100vw - 24px))','important');
  radio.style.setProperty('min-height','170px','important');
  radio.style.setProperty('resize','both','important');
  radio.style.setProperty('overflow','auto','important');
  radio.style.setProperty('height','auto','important');
  radio.style.setProperty('max-height','calc(100dvh - 24px)','important');
  radio.style.setProperty('overflow-y','auto','important');
  radio.style.setProperty('overscroll-behavior','contain','important');
  radio.style.setProperty('z-index','2147483647','important');
  radio.style.setProperty('margin','0','important');

  // Drag by the header; controls inside the panel remain independently interactive.
  let dragState=null;
  head.addEventListener('pointerdown',event=>{
    if(event.button!==0||event.target.closest('button,a,input,select,textarea'))return;
    const rect=radio.getBoundingClientRect();
    dragState={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,left:rect.left,top:rect.top};
    radio.style.setProperty('left',rect.left+'px','important');
    radio.style.setProperty('top',rect.top+'px','important');
    radio.style.setProperty('right','auto','important');
    radio.style.setProperty('bottom','auto','important');
    radio.style.setProperty('transform','none','important');
    radio.classList.add('gd-radio-dragging');
    head.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  head.addEventListener('pointermove',event=>{
    if(!dragState||event.pointerId!==dragState.pointerId)return;
    const rect=radio.getBoundingClientRect();
    const left=Math.max(8,Math.min(window.innerWidth-rect.width-8,dragState.left+event.clientX-dragState.startX));
    const top=Math.max(8,Math.min(window.innerHeight-rect.height-8,dragState.top+event.clientY-dragState.startY));
    radio.style.setProperty('left',left+'px','important');
    radio.style.setProperty('top',top+'px','important');
  });
  const finishRadioDrag=event=>{
    if(!dragState||event.pointerId!==dragState.pointerId)return;
    dragState=null;
    radio.classList.remove('gd-radio-dragging');
  };
  head.addEventListener('pointerup',finishRadioDrag);
  head.addEventListener('pointercancel',finishRadioDrag);

  close?.addEventListener('click',()=>setRadioHidden(true));
  window.addEventListener('vha-radio-toggle',()=>{
    setRadioHidden(!radio.classList.contains('radio-hidden'));
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href="#gd-radio"],a[href="/landing-page/#gd-radio"]');
    if(link)setRadioHidden(false);
  });
  window.addEventListener('hashchange',()=>{if(location.hash==="#gd-radio")setRadioHidden(false)});
  setRadioHidden(true);
  if(location.hash==="#gd-radio")setRadioHidden(false);

  status('Radio is idle. Press PLAY or choose a track to connect.');
})();
  window.VHACrystal?.registerTool({
    id: "radio",
    label: "V/A RADIO",
    description: "Show or minimise the shared listening player.",
    presentation: "dock",
    run: () => window.dispatchEvent(new Event("vha-radio-toggle"))
  });

})();
