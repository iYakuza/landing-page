/* V/A Radio — complete shared player, YouTube playlist engine, drag/resize and controls. */
(() => {
  if (!document.getElementById("gd-radio")) {
    const radio = document.createElement("aside");
    radio.className = "gd-radio";
    radio.id = "gd-radio";
    radio.setAttribute("aria-label", "Floating radio player");
    radio.innerHTML = '<div class="gd-radio-body"><button id="gd-close" class="gd-radio-dismiss" aria-label="Minimize radio" aria-expanded="true" title="Minimize radio">×</button><div class="gd-radio-code"><span>TRN_TCLAS_B00095</span><span class="gd-radio-network">NET // BROADCAST</span></div><h2 class="gd-radio-unused-heading">RADIO</h2><section class="gd-now-playing" aria-label="Now playing"><div class="gd-cover"><img id="gd-cover" alt="" loading="lazy" hidden><div class="gd-cover-fallback" aria-hidden="true"><span>V/A</span><div class="gd-cover-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="gd-cover-label">LIVE TRANSMISSION</div></div><div class="gd-now-meta"><p class="gd-tiny">NOW PLAYING</p><strong class="gd-track" id="gd-track">Green Dream Playlist</strong><small class="gd-artist" id="gd-artist">Choose a track</small><span class="gd-track-code" id="gd-track-code">V/A CHANNEL // STANDBY</span></div></section><div class="gd-timeline"><span id="gd-elapsed">0:00</span><div class="gd-progress" role="progressbar" aria-label="Track progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="gd-progress"><span id="gd-progress-fill"></span></div><span id="gd-duration">0:00</span></div><div class="gd-controls"><span class="gd-control-side" aria-hidden="true">— — —</span><button id="gd-play" class="gd-control gd-control-primary" aria-label="Play radio" title="Play">▶</button><span class="gd-control-side" aria-hidden="true">— — —</span></div><section class="gd-stations" aria-label="Playlist"><div class="gd-stations-head"><span>FREQUENCIES // PLAYLIST</span><span id="gd-track-count">-- TRACKS</span></div><div class="gd-tracklist" id="gd-tracklist" role="group" tabindex="0" aria-label="Green Dream playlist"><div class="gd-tracklist-empty">CONNECTING TO NETWORK…</div></div></section><div class="gd-player" id="gd-player" hidden></div><small class="gd-note" id="gd-radio-note" role="status" aria-live="polite">Radio is idle. Press play to connect.</small></div>';
    document.body.appendChild(radio);
  }

(() => {
  const root=document;
  const playlistId='PL-HvxCN6LbEtKhlSDDndY8mdupqTbTlgn';
  const radio=root.querySelector('#gd-radio'),dragSurface=radio?.querySelector('.gd-radio-body'),track=root.querySelector('#gd-track'),artist=root.querySelector('#gd-artist'),play=root.querySelector('#gd-play'),host=root.querySelector('#gd-player'),note=root.querySelector('#gd-radio-note'),trackList=root.querySelector('#gd-tracklist'),cover=root.querySelector('#gd-cover'),trackCode=root.querySelector('#gd-track-code'),trackCount=root.querySelector('#gd-track-count'),elapsed=root.querySelector('#gd-elapsed'),durationLabel=root.querySelector('#gd-duration'),progress=root.querySelector('#gd-progress'),progressFill=root.querySelector('#gd-progress-fill');
  const close=radio?.querySelector('#gd-close');
  if(!radio||!dragSurface||!track||!artist||!play||!host||!note||!trackList||!cover||!trackCode||!trackCount||!elapsed||!durationLabel||!progress||!progressFill)return;
  radio.style.setProperty('--acid','#EFF000');
  const radioTheme=document.createElement("style");
  radioTheme.id="vha-radio-theme";
  radioTheme.textContent="\n    #gd-radio{--radio-acid:#EFF000;box-sizing:border-box!important;width:min(420px,calc(100vw - 24px))!important;max-height:min(680px,calc(100dvh - 108px))!important;overflow:auto!important;color:#f1f3ed!important;background:linear-gradient(135deg,rgba(255,255,255,.13),rgba(17,23,24,.34) 42%,rgba(5,9,10,.48))!important;border:0!important;border-radius:18px!important;box-shadow:0 18px 56px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.16)!important;backdrop-filter:blur(28px) saturate(165%)!important;-webkit-backdrop-filter:blur(28px) saturate(165%)!important;clip-path:none!important;font-family:\"Avenir Next\",\"Segoe UI\",Arial,sans-serif!important;scrollbar-color:rgba(239,240,0,.45) #090a07!important;scrollbar-width:thin!important}\n    #gd-radio .gd-radio-unused-head{position:relative!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;min-height:48px!important;padding:10px 13px!important;border-bottom:1px solid rgba(239,240,0,.34)!important;background:linear-gradient(100deg,rgba(239,240,0,.13),rgba(239,240,0,.025) 55%,transparent 100%)!important;box-shadow:inset 0 3px 0 #EFF000!important;color:#EFF000!important;font:800 12px/1.1 \"Avenir Next\",\"Segoe UI\",Arial,sans-serif!important;letter-spacing:1.6px!important;text-transform:uppercase!important}\n    #gd-radio .gd-radio-unused-lockup{display:flex!important;align-items:center!important;gap:8px!important;min-width:0!important}\n    #gd-radio .gd-radio-unused-lockup>b{font-size:15px!important;color:#EFF000!important}\n    #gd-radio .gd-radio-unused-head small{display:inline-flex!important;align-items:center!important;gap:5px!important;margin:0 0 0 4px!important;padding:4px 6px!important;border:1px solid rgba(239,240,0,.36)!important;background:rgba(239,240,0,.07)!important;color:#EFF000!important;font:700 7px/1 ui-monospace,Consolas,monospace!important;letter-spacing:1.5px!important}\n    #gd-radio .gd-radio-unused-head small:before{content:\"\"!important;width:5px!important;height:5px!important;flex:0 0 5px!important;border-radius:50%!important;background:#EFF000!important;box-shadow:0 0 8px rgba(239,240,0,.9)!important}\n    #gd-radio .gd-radio-unused-head button{display:grid!important;place-items:center!important;flex:0 0 28px!important;width:28px!important;height:28px!important;padding:0!important;border:1px solid rgba(239,240,0,.55)!important;border-radius:0!important;background:rgba(239,240,0,.08)!important;color:#EFF000!important;font:18px/1 ui-monospace,Consolas,monospace!important;cursor:pointer!important;transition:background .18s ease,color .18s ease,border-color .18s ease!important}\n    #gd-radio .gd-radio-unused-head button:hover{border-color:#EFF000!important;background:#EFF000!important;color:#080907!important}\n    #gd-radio .gd-radio-dismiss{position:absolute!important;z-index:5!important;top:10px!important;right:10px!important;display:grid!important;place-items:center!important;width:26px!important;height:26px!important;padding:0!important;border:0!important;border-radius:50%!important;background:rgba(255,255,255,.12)!important;color:#EFF000!important;font:18px/1 ui-monospace,Consolas,monospace!important;cursor:pointer!important;backdrop-filter:blur(10px)!important;-webkit-backdrop-filter:blur(10px)!important;transition:background .18s ease,transform .18s ease!important}\n    #gd-radio .gd-radio-dismiss:hover{background:rgba(239,240,0,.22)!important;transform:rotate(90deg)!important}\n    #gd-radio *,#gd-radio *::before,#gd-radio *::after{box-sizing:border-box!important;min-width:0}\n    #gd-radio .gd-radio-body{display:block!important;width:100%!important;min-width:0!important;padding:18px 18px 16px!important;overflow-wrap:anywhere!important}\n    #gd-radio .gd-radio-code{display:flex!important;justify-content:space-between!important;gap:8px!important;padding-right:34px!important;color:#c5cbc4!important;font:700 7px/1.4 ui-monospace,Consolas,monospace!important;letter-spacing:1.1px!important}\n    #gd-radio .gd-radio-network{color:#5ef6ff!important}\n    #gd-radio .gd-radio-unused-heading{margin:5px 0 13px!important;padding:0 0 8px!important;border-bottom:1px solid rgba(239,240,0,.42)!important;color:#f2f2e9!important;font:700 30px/.95 \"Arial Narrow\",\"Avenir Next\",\"Segoe UI\",Arial,sans-serif!important;letter-spacing:.18em!important;text-transform:uppercase!important}\n    #gd-radio .gd-now-playing{display:grid!important;grid-template-columns:104px minmax(0,1fr)!important;align-items:center!important;gap:14px!important;padding:0 0 13px!important}\n    #gd-radio .gd-cover{position:relative!important;display:grid!important;place-items:center!important;width:104px!important;aspect-ratio:1!important;overflow:hidden!important;border:1px solid rgba(239,240,0,.5)!important;background:radial-gradient(circle at 50% 40%,rgba(94,246,255,.18),transparent 48%),linear-gradient(145deg,#20251b,#070908 72%)!important;box-shadow:inset 0 0 24px rgba(0,0,0,.7)!important}\n    #gd-radio .gd-cover:before,#gd-radio .gd-cover:after{position:absolute!important;z-index:2!important;content:\"\"!important;width:13px!important;height:13px!important;border-color:#EFF000!important;pointer-events:none!important}\n    #gd-radio .gd-cover:before{left:4px!important;top:4px!important;border-left:1px solid!important;border-top:1px solid!important}\n    #gd-radio .gd-cover:after{right:4px!important;bottom:4px!important;border-right:1px solid!important;border-bottom:1px solid!important}\n    #gd-radio .gd-cover img{position:absolute!important;inset:0!important;z-index:1!important;width:100%!important;height:100%!important;object-fit:cover!important;opacity:.86!important;filter:saturate(.8) contrast(1.08)!important}\n    #gd-radio .gd-cover img[src=\"\"]{display:none!important}\n    #gd-radio .gd-cover-fallback{position:absolute!important;inset:0!important;z-index:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:8px!important;color:#EFF000!important;font:800 20px/1 \"Avenir Next\",\"Segoe UI\",Arial,sans-serif!important;letter-spacing:2px!important}\n    #gd-radio .gd-cover-wave{display:flex!important;align-items:center!important;gap:2px!important;height:20px!important}\n    #gd-radio .gd-cover-wave i{display:block!important;width:2px!important;height:7px!important;background:#EFF000!important;box-shadow:0 0 5px rgba(239,240,0,.45)!important;animation:gd-wave .75s ease-in-out infinite alternate!important}\n    #gd-radio .gd-cover-wave i:nth-child(3n){height:18px!important;animation-delay:.25s!important}\n    #gd-radio .gd-cover-wave i:nth-child(2n){height:12px!important;animation-delay:.12s!important}\n    #gd-radio .gd-cover-wave i:nth-child(4n){height:5px!important;animation-delay:.38s!important}\n    #gd-radio .gd-cover-label{position:absolute!important;left:0!important;right:0!important;bottom:0!important;z-index:3!important;padding:4px 2px!important;background:rgba(0,0,0,.72)!important;color:#EFF000!important;text-align:center!important;font:700 6px/1.2 ui-monospace,Consolas,monospace!important;letter-spacing:1px!important}\n    #gd-radio .gd-now-meta{display:flex!important;flex-direction:column!important;align-items:flex-start!important;gap:5px!important;min-width:0!important}\n    #gd-radio .gd-tiny{margin:0!important;color:#EFF000!important;font:700 7px/1.4 ui-monospace,Consolas,monospace!important;letter-spacing:1.5px!important}\n    #gd-radio .gd-track{display:block!important;max-width:100%!important;margin:0!important;color:#f4f4eb!important;font:700 16px/1.18 \"Avenir Next\",\"Segoe UI\",Arial,sans-serif!important;overflow-wrap:anywhere!important}\n    #gd-radio .gd-artist{display:block!important;color:#aeb3a7!important;font:9px/1.35 ui-monospace,Consolas,monospace!important;letter-spacing:.35px!important}\n    #gd-radio .gd-track-code{display:block!important;margin-top:3px!important;color:#5ef6ff!important;font:700 7px/1.4 ui-monospace,Consolas,monospace!important;letter-spacing:1px!important}\n    #gd-radio .gd-timeline{display:grid!important;grid-template-columns:30px minmax(0,1fr) 30px!important;align-items:center!important;gap:8px!important;margin:0 0 10px!important;color:#b8bdb2!important;font:8px/1 ui-monospace,Consolas,monospace!important;font-variant-numeric:tabular-nums!important}\n    #gd-radio .gd-timeline>span:last-child{text-align:right!important}\n    #gd-radio .gd-progress{position:relative!important;height:3px!important;overflow:hidden!important;background:rgba(229,236,220,.2)!important}\n    #gd-radio .gd-progress>span{display:block!important;width:0;height:100%!important;background:#EFF000!important;box-shadow:0 0 8px rgba(239,240,0,.7)!important;transition:width .18s linear!important}\n    #gd-radio .gd-controls{display:flex!important;justify-content:center!important;align-items:center!important;gap:10px!important;margin:0 0 15px!important;padding:0 0 13px!important;border-bottom:1px solid rgba(239,240,0,.24)!important}\n    #gd-radio .gd-control-side{color:#5ef6ff!important;font:700 8px/1 ui-monospace,Consolas,monospace!important;letter-spacing:2px!important;opacity:.62!important}\n    #gd-radio .gd-control{display:grid!important;place-items:center!important;flex:0 0 34px!important;width:34px!important;height:32px!important;padding:0!important;border:1px solid rgba(239,240,0,.5)!important;border-radius:0!important;background:rgba(239,240,0,.035)!important;color:#EFF000!important;font:700 13px/1 ui-monospace,Consolas,monospace!important;cursor:pointer!important;transition:background .16s ease,color .16s ease,border-color .16s ease!important}\n    #gd-radio .gd-control-primary{flex-basis:42px!important;width:42px!important;height:38px!important;background:#EFF000!important;color:#080907!important;border-color:#EFF000!important;font-size:15px!important;box-shadow:0 0 16px rgba(239,240,0,.13)!important}\n    #gd-radio .gd-control:hover{border-color:#EFF000!important;background:rgba(239,240,0,.16)!important}\n    #gd-radio .gd-control-primary:hover{background:#f9ff4b!important;color:#080907!important}\n    #gd-radio .gd-control:disabled{opacity:.45!important;cursor:wait!important}\n    #gd-radio .gd-stations{display:block!important;margin:0!important}\n    #gd-radio .gd-stations-head{display:flex!important;justify-content:space-between!important;gap:8px!important;margin:0 0 7px!important;color:#EFF000!important;font:700 8px/1.4 ui-monospace,Consolas,monospace!important;letter-spacing:1.1px!important}\n    #gd-radio .gd-stations-head span:last-child{color:#8e9589!important}\n    #gd-radio .gd-tracklist{display:flex!important;flex-direction:column!important;gap:2px!important;max-height:210px!important;overflow-y:auto!important;padding:0 3px 0 0!important;scrollbar-width:thin!important;scrollbar-color:rgba(239,240,0,.5) transparent!important}\n    #gd-radio .gd-tracklist::-webkit-scrollbar{width:3px!important}\n    #gd-radio .gd-tracklist::-webkit-scrollbar-thumb{background:rgba(239,240,0,.48)!important}\n    #gd-radio .gd-tracklist-empty{padding:14px 8px!important;border:1px dashed rgba(239,240,0,.18)!important;color:#a4a99e!important;text-align:center!important;font:8px/1.5 ui-monospace,Consolas,monospace!important;letter-spacing:1px!important}\n    #gd-radio .gd-station{position:relative!important;display:grid!important;grid-template-columns:37px minmax(0,1fr) auto 15px!important;align-items:center!important;gap:8px!important;width:100%!important;min-height:42px!important;padding:6px 8px!important;border:1px solid transparent!important;border-bottom-color:rgba(221,231,211,.1)!important;border-radius:0!important;background:rgba(255,255,255,.015)!important;color:#dfe4d9!important;text-align:left!important;cursor:pointer!important;transition:background .14s ease,border-color .14s ease!important}\n    #gd-radio .gd-station:before{position:absolute!important;left:0!important;top:6px!important;bottom:6px!important;width:2px!important;background:transparent!important;content:\"\"!important}\n    #gd-radio .gd-station:hover{border-color:rgba(239,240,0,.24)!important;background:rgba(239,240,0,.055)!important}\n    #gd-radio .gd-station[aria-pressed=\"true\"]{border-color:rgba(239,240,0,.32)!important;background:linear-gradient(90deg,rgba(239,240,0,.12),rgba(239,240,0,.025))!important;color:#EFF000!important}\n    #gd-radio .gd-station[aria-pressed=\"true\"]:before{background:#EFF000!important;box-shadow:0 0 8px rgba(239,240,0,.8)!important}\n    #gd-radio .gd-station-no{color:#7d8678!important;font:700 8px/1 ui-monospace,Consolas,monospace!important;letter-spacing:.5px!important}\n    #gd-radio .gd-station[aria-pressed=\"true\"] .gd-station-no{color:#EFF000!important}\n    #gd-radio .gd-station-info{display:flex!important;flex-direction:column!important;gap:3px!important;min-width:0!important}\n    #gd-radio .gd-station-name{overflow:hidden!important;color:inherit!important;font:700 9px/1.25 \"Avenir Next\",\"Segoe UI\",Arial,sans-serif!important;text-overflow:ellipsis!important;white-space:nowrap!important}\n    #gd-radio .gd-station-meta{color:#8f988b!important;font:6px/1 ui-monospace,Consolas,monospace!important;letter-spacing:.9px!important}\n    #gd-radio .gd-station-time{color:#a6afa0!important;font:7px/1 ui-monospace,Consolas,monospace!important;font-variant-numeric:tabular-nums!important}\n    #gd-radio .gd-station[aria-pressed=\"true\"] .gd-station-time{color:#EFF000!important}\n    #gd-radio .gd-station-bars{display:flex!important;align-items:center!important;justify-content:flex-end!important;gap:1px!important;height:14px!important;opacity:0!important}\n    #gd-radio .gd-station[aria-pressed=\"true\"] .gd-station-bars{opacity:1!important}\n    #gd-radio .gd-station-bars i{display:block!important;width:2px!important;height:5px!important;background:#EFF000!important;animation:gd-wave .55s ease-in-out infinite alternate!important}\n    #gd-radio .gd-station-bars i:nth-child(2n){height:12px!important;animation-delay:.15s!important}\n    #gd-radio .gd-station-bars i:nth-child(3n){height:8px!important;animation-delay:.3s!important}\n    #gd-radio .gd-note{display:block!important;margin-top:9px!important;color:#8f988b!important;font:7px/1.5 ui-monospace,Consolas,monospace!important;letter-spacing:.25px!important;overflow-wrap:anywhere!important}\n    #gd-radio .gd-player{display:block!important;width:100%!important;max-width:100%!important;aspect-ratio:16/9!important;height:auto!important;min-width:0!important;margin-top:12px!important;overflow:hidden!important;border:0!important;background:rgba(0,0,0,.3)!important}\n    #gd-radio .gd-player iframe{display:block!important;width:100%!important;max-width:100%!important;height:100%!important;border:0!important}\n    #gd-radio .gd-player[hidden]{display:none!important}\n    #gd-radio .gd-radio-resize:after{background:#EFF000!important;box-shadow:0 0 7px rgba(239,240,0,.55)!important}\n    #gd-radio .gd-radio-dismiss:focus-visible,#gd-radio .gd-control:focus-visible,#gd-radio .gd-station:focus-visible{outline:2px solid #EFF000!important;outline-offset:3px!important}\n    @media(max-width:640px){#gd-radio .gd-radio-body{padding:13px!important}#gd-radio .gd-now-playing{grid-template-columns:88px minmax(0,1fr)!important;gap:11px!important}#gd-radio .gd-cover{width:88px!important}#gd-radio .gd-track{font-size:14px!important}#gd-radio .gd-tracklist{max-height:170px!important}}\n    @media(max-width:360px){#gd-radio .gd-now-playing{grid-template-columns:76px minmax(0,1fr)!important;gap:9px!important}#gd-radio .gd-cover{width:76px!important}#gd-radio .gd-track{font-size:13px!important}}\n    @media(prefers-reduced-motion:reduce){#gd-radio .gd-cover-wave i,#gd-radio .gd-station-bars i{animation:none!important}#gd-radio .gd-control,#gd-radio .gd-radio-dismiss,#gd-radio .gd-progress>span{transition:none!important}}\n";
  if(!document.getElementById("vha-radio-theme"))document.head.appendChild(radioTheme);
  const hiddenStyle=document.createElement('style');
  hiddenStyle.textContent="\n    #gd-radio.radio-hidden{display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important}\n    #gd-radio.vha-radio-floating{box-sizing:border-box!important;width:min(420px,calc(100vw - 24px))!important;min-width:min(320px,calc(100vw - 24px))!important;max-width:min(420px,calc(100vw - 24px))!important;min-height:340px!important;max-height:min(680px,calc(100dvh - 108px))!important;overflow:auto!important;resize:both!important}\n        #gd-radio.vha-radio-floating .gd-radio-body{position:relative!important;max-height:none!important;overflow:visible!important;cursor:default!important}\n    #gd-radio.vha-radio-floating .gd-radio-code,#gd-radio.vha-radio-floating .gd-radio-heading,#gd-radio.vha-radio-floating .gd-now-meta{cursor:grab!important}\n        #gd-radio.vha-radio-floating .gd-player{aspect-ratio:16/9!important}\n";
  document.head.appendChild(hiddenStyle);
  if(radio.parentElement!==document.body)document.body.appendChild(radio);

  const playerTarget=document.createElement("div");
  playerTarget.id="gd-radio-player-frame";
  host.replaceChildren(playerTarget);
  let player=null,playing=false,playlistIds=[],playlistTitles=[],apiPromise=null,playerPromise=null,progressFrame=0,lastProgressPaint=0;
  const status=s=>{note.textContent=s};
  const formatTime=value=>{
    const seconds=Math.max(0,Math.floor(Number(value)||0));
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  };
  function paintProgress(timestamp){
    if(!playing||!player){progressFrame=0;return;}
    if(timestamp-lastProgressPaint>=220){
      const current=player.getCurrentTime?.()||0;
      const total=player.getDuration?.()||0;
      const ratio=total?Math.max(0,Math.min(1,current/total)):0;
      elapsed.textContent=formatTime(current);
      durationLabel.textContent=formatTime(total);
      progressFill.style.width=(ratio*100).toFixed(2)+'%';
      progress.setAttribute('aria-valuenow',String(Math.round(ratio*100)));
      lastProgressPaint=timestamp;
    }
    progressFrame=requestAnimationFrame(paintProgress);
  }
  function setPlaying(value){
    playing=Boolean(value);
    play.textContent=playing?'Ⅱ':'▶';
    play.setAttribute('aria-label',playing?'Pause radio':'Play radio');
    play.title=playing?'Pause':'Play';
    play.classList.toggle('is-playing',playing);
    if(playing){
      if(!progressFrame)progressFrame=requestAnimationFrame(paintProgress);
    }else if(progressFrame){
      cancelAnimationFrame(progressFrame);
      progressFrame=0;
    }
    const currentIndex=player?.getPlaylistIndex?.();
    trackList.querySelectorAll('.gd-station').forEach(button=>{
      const active=Number(button.dataset.index)===currentIndex;
      button.setAttribute('aria-pressed',String(active));
    });
  }
  function updateCurrent(){
    if(!player)return;
    const data=player.getVideoData?.()||{};
    const index=player.getPlaylistIndex?.();
    if(data.title)track.textContent=data.title;
    else if(Number.isInteger(index)&&playlistTitles[index])track.textContent=playlistTitles[index];
    artist.textContent=data.author||'GREEN DREAM // '+String((Number.isInteger(index)?index:0)+1).padStart(2,'0');
    trackCode.textContent='PLAYLIST // '+String((Number.isInteger(index)?index:0)+1).padStart(2,'0')+' OF '+(playlistIds.length||'…');
    cover.dataset.videoId=data.video_id?String(data.video_id):'';
    cover.alt='';
    if(Number.isInteger(index)){
      trackList.querySelectorAll('.gd-station').forEach(button=>{
        const active=Number(button.dataset.index)===index;
        button.setAttribute('aria-pressed',String(active));
        if(active){
          const time=button.querySelector('.gd-station-time');
          const total=player.getDuration?.()||0;
          if(time&&total)time.textContent=formatTime(total);
        }
      });
    }
    const total=player.getDuration?.()||0;
    if(total)durationLabel.textContent=formatTime(total);
  }
  function selectTrack(index){
    if(!player||!Number.isInteger(index)||index<0||index>=playlistIds.length)return;
    showPlayer(true);
    player.playVideoAt(index);
    setPlaying(true);
    status('Tuning playlist track '+String(index+1).padStart(2,'0')+'.');
    updateCurrent();
  }
  function populatePlaylist(){
    if(!player)return false;
    const ids=player.getPlaylist?.()||[];
    if(!ids.length)return false;
    playlistIds=ids;
    playlistTitles=ids.map((_,index)=>'Track '+String(index+1).padStart(2,'0'));
    const fragment=document.createDocumentFragment();
    ids.forEach((id,index)=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='gd-station';
      button.dataset.index=String(index);
      button.dataset.videoId=id;
      button.setAttribute('aria-pressed','false');
      button.innerHTML='<span class="gd-station-no">CH '+String(index+1).padStart(2,'0')+'</span><span class="gd-station-info"><span class="gd-station-name">Loading title…</span><small class="gd-station-meta">GREEN DREAM PLAYLIST</small></span><span class="gd-station-time">--:--</span><span class="gd-station-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
      button.addEventListener('click',()=>selectTrack(index));
      fragment.appendChild(button);
    });
    trackList.replaceChildren(fragment);
    trackCount.textContent=ids.length+' TRACKS';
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
        if(title)playlistTitles[index]=title;
        const row=trackList.querySelector('[data-index="'+index+'"]');
        const name=row?.querySelector('.gd-station-name');
        if(name&&row.dataset.videoId===id)name.textContent=title||'Track '+String(index+1).padStart(2,'0');
      }
    });
    await Promise.all(workers);
    try{localStorage.setItem('vha-youtube-title-cache-v1',JSON.stringify(cache))}catch{}
    status(ids.length+' playlist tracks ready. Select a channel to tune in.');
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
              if(event.data===2||event.data===0){setPlaying(false);updateCurrent()}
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
      else{showPlayer(false);setPlaying(false);status('Playlist ready. Choose a track from the station list.')}
    }catch(error){
      status(error?.message||'Could not connect to YouTube.');
      setPlaying(false);
      if(!player)playerPromise=null;
    }finally{
      play.disabled=false;
    }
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
  trackList.addEventListener('focusin',()=>{if(!player&&!playerPromise)start(false)});
  trackList.addEventListener('pointerdown',()=>{if(!player&&!playerPromise)start(false)});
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
  radio.style.setProperty('width','min(420px, calc(100vw - 24px))','important');
  radio.style.setProperty('min-width','min(320px, calc(100vw - 24px))','important');
  radio.style.setProperty('max-width','min(420px, calc(100vw - 24px))','important');
  radio.style.setProperty('min-height','340px','important');
  radio.style.setProperty('resize','both','important');
  radio.style.setProperty('overflow','auto','important');
  radio.style.setProperty('height','auto','important');
  radio.style.setProperty('max-height','min(680px, calc(100dvh - 108px))','important');
  radio.style.setProperty('overflow-y','auto','important');
  radio.style.setProperty('overscroll-behavior','contain','important');
  radio.style.setProperty('z-index','2147483647','important');
  radio.style.setProperty('margin','0','important');

  // Drag from non-interactive content; the frameless surface has no title bar.
  let dragState=null;
  dragSurface.addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.target.closest('.gd-radio-code,.gd-radio-heading,.gd-now-meta')||event.target.closest('button,a,input,select,textarea'))return;
    const rect=radio.getBoundingClientRect();
    dragState={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,left:rect.left,top:rect.top};
    radio.style.setProperty('left',rect.left+'px','important');
    radio.style.setProperty('top',rect.top+'px','important');
    radio.style.setProperty('right','auto','important');
    radio.style.setProperty('bottom','auto','important');
    radio.style.setProperty('transform','none','important');
    radio.classList.add('gd-radio-dragging');
    dragSurface.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });
  dragSurface.addEventListener('pointermove',event=>{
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
  dragSurface.addEventListener('pointerup',finishRadioDrag);
  dragSurface.addEventListener('pointercancel',finishRadioDrag);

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
