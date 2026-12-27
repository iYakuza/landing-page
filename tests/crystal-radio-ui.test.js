'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const root=path.join(__dirname,'..');
const radio=fs.readFileSync(path.join(root,'shared/crystal/tools/radio.js'),'utf8');

test('V/A Radio follows the Cyberpunk radio player structure',()=>{
  for(const marker of [
    'TRN_TCLAS_B00095',
    'gd-radio-heading',
    'gd-now-playing',
    'gd-cover',
    'gd-timeline',
    'gd-progress-fill',
    'FREQUENCIES // PLAYLIST',
    'gd-tracklist',
    'gd-station-name'
  ])assert.ok(radio.includes(marker),'missing radio UI marker: '+marker);
  assert.match(radio,/aria-label="Play radio"/);
  assert.doesNotMatch(radio,/class="gd-radio-head"|gd-brand-lockup/);
  assert.match(radio,/backdrop-filter:blur\(18px\) saturate\(135%\)/);
  assert.match(radio,/class="gd-radio-dismiss"/);
  assert.match(radio,/border-radius:0!important/);
  assert.match(radio,/clip-path:polygon/);
  assert.match(radio,/repeating-linear-gradient\(to bottom/);
  assert.match(radio,/--radio-cyan:#5ef6ff/);
  assert.match(radio,/border:1px solid rgba\(94,246,255/);
  assert.match(radio,/text-shadow:0 0 12px rgba\(94,246,255/);
  assert.doesNotMatch(radio,/gd-prev|gd-next|Previous station|Next station/);
  assert.match(radio,/vha-radio-reference-theme/);
  assert.match(radio,/SIGNAL \/ ACTIVE/);
  assert.match(radio,/TRANSPORT CONTROL/);
  assert.ok(radio.includes('content:"02 /"'));
  assert.match(radio,/grid-template-columns:27px minmax\\(0,1fr\\) auto 12px/);
  assert.match(radio,/border-left:2px solid #EFF000/);
  assert.match(radio,/role="progressbar"/);
});

test('the existing YouTube playlist remains the audio source',()=>{
  assert.match(radio,/PL-HvxCN6LbEtKhlSDDndY8mdupqTbTlgn/);
  assert.ok(radio.includes('https://www.youtube.com/iframe_api'));
  assert.match(radio,/new YT\.Player/);
  assert.match(radio,/player\.playVideoAt\(index\)/);
  assert.ok(radio.includes('youtube.com/oembed'));
  assert.doesNotMatch(radio,/gd-video-select/);
});

test('track selection, playback state and progress stay synchronized',()=>{
  assert.match(radio,/function populatePlaylist\(\)/);
  assert.match(radio,/button\.addEventListener\('click',\(\)=>selectTrack\(index\)\)/);
  assert.match(radio,/function updateCurrent\(\)/);
  assert.match(radio,/function paintProgress\(timestamp\)/);
  assert.match(radio,/progress\.setAttribute\('aria-valuenow'/);
  assert.match(radio,/function setPlaying\(value\)/);
  assert.match(radio,/role="status" aria-live="polite"/);
});

test('Crystal controls, dragging, resizing and reduced-motion support remain intact',()=>{
  assert.match(radio,/radio\.classList\.add\('vha-radio-floating'\)/);
  assert.match(radio,/radio\.style\.setProperty\('bottom','calc\(14px \+ 58px \+ 18px\)','important'\)/);
  assert.match(radio,/window\.addEventListener\('vha-radio-toggle'/);
  assert.match(radio,/function setRadioHidden\(hidden\)/);
  assert.match(radio,/dragSurface\.addEventListener\('pointerdown'/);
  assert.match(radio,/dragSurface\.addEventListener\('pointermove'/);
  assert.match(radio,/radio\.style\.setProperty\('resize','both','important'\)/);
  assert.match(radio,/window\.VHACrystal\?\.registerTool/);
  assert.match(radio,/prefers-reduced-motion:reduce/);
});

test('radio styling retains Green Dream identity without new remote artwork or font dependencies',()=>{
  assert.match(radio,/#EFF000/);
  assert.match(radio,/Avenir Next/);
  assert.match(radio,/Segoe UI/);
  assert.doesNotMatch(radio,/i\.ytimg\.com|fonts\.googleapis\.com|cdn\.jsdelivr\.net/);
});

test('the floating radio uses a compact footprint while keeping the playlist usable',()=>{
  assert.match(radio,/width:min\(320px,calc\(100vw - 20px\)\)/);
  assert.match(radio,/min-width:min\(260px,calc\(100vw - 20px\)\)/);
  assert.match(radio,/min-height:0!important/);
  assert.match(radio,/max-height:min\(460px,calc\(100dvh - 88px\)\)/);
  assert.match(radio,/grid-template-columns:76px minmax\(0,1fr\)/);
  assert.match(radio,/max-height:126px!important/);
  assert.match(radio,/min-height:34px!important/);
});
