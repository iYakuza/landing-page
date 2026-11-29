/* VAH- shared interactive storybook layer for Green Dream, guide v2.2. */
(() => {
  'use strict';
  if (window.__VAHStorybookV22) return;
  window.__VAHStorybookV22 = true;

  const VAH_BASE = '/landing-page';
  const VAH_SIGNATURE = 'Human direction & editorial responsibility: Emanuel Ștefancu · AI contribution: ChatGPT';
  const VAH_ROUTE = Array.isArray(window.VAH_PUBLIC_ROUTE_CONFIG) ? window.VAH_PUBLIC_ROUTE_CONFIG : [];
  const VAH_SCENE = {
    entering: { step: '02 / 06', title: 'ENTERING THE CRYSTAL', kicker: 'THE DESCENT', copy: 'The page falls quiet. A facet catches the light, and the world opens on the other side. You are no longer looking at a map from outside; you are entering the place that gives it meaning.' },
    radio: { step: '03 / 06', title: 'V/A RADIO', kicker: 'THE INSTRUMENT OF ATTENTION', copy: 'A monumental signal tower gathers the voices, writing and sounds of Verse After Hours. Move your pointer, focus a control, or touch a frequency to tune what comes forward. Attention shapes the view; nothing is reading your mind.' },
    sky: { step: '04 / 06', title: 'THE LIVING SKY', kicker: 'THE CONSTELLATION IS THE MAP', copy: 'Every star is a real destination. The same field can be read through different patterns. Choose a star to travel directly, drag it to make the map yours, or board the rocket to follow the canonical chapter route.' },
    rocket: { step: '05 / 06', title: 'THE ROCKET', kicker: 'FROM DISCOVERY TO MOVEMENT', copy: 'The map has shown you where the chapters are. The rocket turns discovery into a journey. Board when you are ready; launch begins at Home / Ego and follows all twelve destinations in order.' }
  };
  const VAH_REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VAH_NORMALIZE = value => {
    const path = String(value || '/').replace(/index\.html$/i, '');
    const normalized = path.replace(/\/{2,}/g, '/');
    return normalized.endsWith('/') ? normalized : normalized + '/';
  };
  const VAH_CURRENT_PATH = VAH_NORMALIZE(window.location.pathname);
  const VAH_CURRENT_INDEX = VAH_ROUTE.findIndex(item => VAH_NORMALIZE(new URL(item.href, location.origin).pathname) === VAH_CURRENT_PATH);
  const VAH_HOME_INDEX = 0;
  const VAH_STORAGE_KEY = 'VAH-storybook-journey-v22';

  function VAH_readJourney() {
    try {
      const value = JSON.parse(sessionStorage.getItem(VAH_STORAGE_KEY) || 'null');
      return value && value.active === true && Number.isInteger(value.index) && value.index >= 0 && value.index < VAH_ROUTE.length ? value : null;
    } catch (_) { return null; }
  }
  function VAH_writeJourney(value) {
    try { sessionStorage.setItem(VAH_STORAGE_KEY, JSON.stringify(value)); } catch (_) { /* Private browsing can disable storage. */ }
  }
  function VAH_ensureAttribution() {
    if (!document.body || document.querySelector('.VAH-site-attribution')) return;
    let footer = document.querySelector('footer');
    if (!footer) {
      footer = document.createElement('footer');
      footer.className = 'VAH-site-footer';
      (document.querySelector('main') || document.body).after(footer);
    }
    const oldCredit = footer.querySelector('.va-footer-credit');
    if (oldCredit) oldCredit.remove();
    const signature = document.createElement('p');
    signature.className = 'VAH-site-attribution';
    signature.textContent = VAH_SIGNATURE;
    footer.appendChild(signature);
  }

  function VAH_svgCrystal() {
    return `<svg viewBox="0 0 640 430" role="img" aria-label="A luminous crystal portal opening into deep space" class="VAH-crystal-art">
      <defs>
        <linearGradient id="VAH-crystal-shell" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f5fff0" stop-opacity=".9"/><stop offset=".38" stop-color="#EFF000" stop-opacity=".58"/><stop offset="1" stop-color="#5f7c4c" stop-opacity=".08"/></linearGradient>
        <linearGradient id="VAH-crystal-face" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#efff8d" stop-opacity=".62"/><stop offset="1" stop-color="#a9b600" stop-opacity=".04"/></linearGradient>
        <radialGradient id="VAH-crystal-core"><stop stop-color="#EFF000" stop-opacity=".45"/><stop offset=".45" stop-color="#b8d35a" stop-opacity=".16"/><stop offset="1" stop-color="#eff000" stop-opacity="0"/></radialGradient>
        <filter id="VAH-crystal-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="17"/></filter>
      </defs>
      <ellipse cx="320" cy="215" rx="172" ry="174" fill="url(#VAH-crystal-core)" filter="url(#VAH-crystal-glow)"/>
      <path d="M316 34 435 103 493 217 414 355 304 399 178 324 132 208 198 88Z" fill="#eff000" fill-opacity=".035" stroke="url(#VAH-crystal-shell)" stroke-width="2"/>
      <path d="M316 34 435 103 380 205 198 88Z" fill="url(#VAH-crystal-face)" stroke="#eff000" stroke-opacity=".44"/>
      <path d="M435 103 493 217 380 205Z" fill="#eff000" fill-opacity=".14" stroke="#faffbe" stroke-opacity=".36"/>
      <path d="M493 217 414 355 380 205Z" fill="#8b9b16" fill-opacity=".16" stroke="#eff000" stroke-opacity=".32"/>
      <path d="M414 355 304 399 246 278 380 205Z" fill="#eff000" fill-opacity=".13" stroke="#f6ffbe" stroke-opacity=".34"/>
      <path d="M304 399 178 324 246 278Z" fill="#eff000" fill-opacity=".1" stroke="#eff000" stroke-opacity=".3"/>
      <path d="M178 324 132 208 246 278Z" fill="#e4f37b" fill-opacity=".12" stroke="#faffbe" stroke-opacity=".3"/>
      <path d="M132 208 198 88 246 278Z" fill="#eff000" fill-opacity=".2" stroke="#eff000" stroke-opacity=".42"/>
      <path d="M198 88 316 34 380 205 246 278Z" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".42"/>
      <path d="M316 34 380 205 435 103M198 88 380 205M132 208 380 205M178 324 380 205" fill="none" stroke="#faffc8" stroke-opacity=".54" stroke-width="1.2"/>
      <path d="M304 399 316 34" stroke="#eff000" stroke-opacity=".22" stroke-width="1"/>
      <path d="M90 350Q320 440 550 350M64 390Q320 500 576 390" fill="none" stroke="#eff000" stroke-opacity=".32" stroke-width="1" stroke-dasharray="3 9"/>
      <circle cx="320" cy="215" r="4" fill="#fff"/><circle cx="320" cy="215" r="23" fill="none" stroke="#eff000" stroke-opacity=".48"/>
    </svg>`;
  }
  function VAH_svgRadio() {
    return `<svg viewBox="0 0 1000 540" role="img" aria-label="A monumental V/A Radio signal billboard above a planetary horizon" class="VAH-radio-art">
      <defs>
        <linearGradient id="VAH-radio-frame" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2a3430"/><stop offset=".5" stop-color="#111b19"/><stop offset="1" stop-color="#030807"/></linearGradient>
        <linearGradient id="VAH-radio-light" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".28" stop-color="#efff85"/><stop offset=".75" stop-color="#EFF000"/><stop offset="1" stop-color="#747d14"/></linearGradient>
        <radialGradient id="VAH-radio-halo"><stop stop-color="#eff000" stop-opacity=".24"/><stop offset="1" stop-color="#eff000" stop-opacity="0"/></radialGradient>
        <filter id="VAH-radio-blur"><feGaussianBlur stdDeviation="16"/></filter>
      </defs>
      <ellipse cx="505" cy="275" rx="435" ry="260" fill="url(#VAH-radio-halo)"/>
      <path d="M60 440Q245 350 470 390T940 420" fill="none" stroke="#72826a" stroke-opacity=".35"/>
      <path d="M0 470Q270 395 500 445T1000 458V540H0Z" fill="#050a0a"/>
      <path d="M160 112 192 82H810L850 118V345L812 378H190L160 345Z" fill="url(#VAH-radio-frame)" stroke="#eff000" stroke-opacity=".7" stroke-width="2"/>
      <path d="M184 126 210 103H794L826 130V330L799 355H210L184 330Z" fill="#08100d" stroke="#d7df89" stroke-opacity=".3"/>
      <path d="M205 136H804M205 321H804" stroke="#eff000" stroke-opacity=".24"/>
      <text x="235" y="250" font-family="Arial,sans-serif" font-size="154" font-weight="800" letter-spacing="-16" fill="url(#VAH-radio-light)">V/A</text>
      <text x="244" y="290" font-family="Consolas,monospace" font-size="23" letter-spacing="9" fill="#d7e2ca">RADIO // OPEN CHANNEL</text>
      <g fill="none" stroke="#eff000" stroke-linecap="round">
        <path d="M660 194V261M680 169V285M700 147V305M720 181V271M740 158V294M760 196V260" stroke-width="4" opacity=".8"/>
        <path d="M648 226q-26-26 0-52M774 174q27 26 0 52M631 244q-46-44 0-88M791 156q47 44 0 88" stroke-width="1.8" opacity=".48"/>
      </g>
      <path d="M230 378 218 468M782 378 798 468M200 468H817" stroke="#7c8b73" stroke-width="4" stroke-linecap="round"/>
      <circle cx="500" cy="86" r="5" fill="#fff"/><path d="M500 34V72M477 52 500 72 523 52" fill="none" stroke="#eff000" stroke-width="1.5" opacity=".7"/>
    </svg>`;
  }
  function VAH_svgRocket() {
    return `<svg viewBox="0 0 720 510" role="img" aria-label="A silver exploratory rocket preparing for launch" class="VAH-rocket-art">
      <defs>
        <linearGradient id="VAH-rocket-hull" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#fff"/><stop offset=".22" stop-color="#c9d2c8"/><stop offset=".55" stop-color="#627169"/><stop offset=".8" stop-color="#26342e"/><stop offset="1" stop-color="#b4c0ad"/></linearGradient>
        <linearGradient id="VAH-rocket-fin" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eff000"/><stop offset=".6" stop-color="#8d9c21"/><stop offset="1" stop-color="#303a21"/></linearGradient>
        <radialGradient id="VAH-rocket-glass"><stop stop-color="#efffff"/><stop offset=".22" stop-color="#a7c7c4"/><stop offset="1" stop-color="#152b31"/></radialGradient>
        <linearGradient id="VAH-rocket-flame" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".32" stop-color="#eff000"/><stop offset="1" stop-color="#eb7d3b" stop-opacity="0"/></linearGradient>
        <filter id="VAH-rocket-glow"><feGaussianBlur stdDeviation="14"/></filter>
      </defs>
      <ellipse cx="360" cy="440" rx="116" ry="44" fill="#eff000" fill-opacity=".15" filter="url(#VAH-rocket-glow)"/>
      <path d="M357 42Q445 114 453 248L430 380 362 438 292 382 267 248Q278 112 357 42Z" fill="url(#VAH-rocket-hull)" stroke="#f4f8e9" stroke-opacity=".7" stroke-width="2"/>
      <path d="M357 42Q407 118 412 242L386 377 362 438 358 42Z" fill="#fff" fill-opacity=".2"/>
      <path d="M277 220Q222 278 180 384L285 350 310 267Z" fill="url(#VAH-rocket-fin)" stroke="#eff000" stroke-opacity=".7"/>
      <path d="M438 220Q492 278 536 384L431 350 405 267Z" fill="url(#VAH-rocket-fin)" stroke="#eff000" stroke-opacity=".7"/>
      <path d="M307 356 296 416 360 454 422 416 411 356 363 385Z" fill="#43524a" stroke="#c5d0bd" stroke-opacity=".5"/>
      <path d="M323 391Q360 440 396 391L408 478Q360 505 312 478Z" fill="url(#VAH-rocket-flame)" opacity=".9"/>
      <path d="M350 390Q359 457 370 390L379 468Q360 490 341 468Z" fill="#fff" opacity=".62"/>
      <path d="M357 116Q405 147 405 205Q401 247 359 265Q317 246 311 205Q311 146 357 116Z" fill="url(#VAH-rocket-glass)" stroke="#eff000" stroke-width="3"/>
      <path d="M336 156Q355 133 379 153Q391 166 383 190Q366 204 340 187Z" fill="#fff" fill-opacity=".28"/>
      <path d="M334 280H388M326 296H394" stroke="#56665c" stroke-width="5" stroke-linecap="round"/>
      <path d="M357 43V13M350 19H364" stroke="#eff000" stroke-width="2"/>
      <path d="M237 440Q285 413 301 403M482 403Q499 413 544 440" fill="none" stroke="#eff000" stroke-opacity=".6" stroke-width="1.5"/>
      <g fill="#f5ffdc"><circle cx="140" cy="115" r="2"/><circle cx="555" cy="94" r="2"/><circle cx="578" cy="300" r="1.5"/><circle cx="162" cy="318" r="1.5"/><circle cx="490" cy="45" r="1.5"/></g>
    </svg>`;
  }

  let VAH_root = null;
  let VAH_scene = 'entering';
  let VAH_boarded = false;
  let VAH_radioChannel = 'POETRY';
  let VAH_journeyState = VAH_readJourney();

  function VAH_makeSceneContent() {
    const data = VAH_SCENE[VAH_scene];
    if (!data || !VAH_root) return;
    VAH_root.dataset.scene = VAH_scene;
    const map = document.getElementById('vha-world-map');
    if (map) map.hidden = VAH_scene !== 'sky';
    const mapButton = document.querySelector('.vha-map-toggle');
    if (mapButton) {
      mapButton.setAttribute('aria-expanded', String(VAH_scene === 'sky'));
      mapButton.setAttribute('aria-label', VAH_scene === 'sky' ? 'Hide website constellation' : 'Exit the Green Dream story world');
      mapButton.title = VAH_scene === 'sky' ? 'Hide website constellation' : 'Exit the Green Dream story world';
    }
    VAH_root.querySelector('[data-step]').textContent = data.step;
    VAH_root.querySelector('[data-kicker]').textContent = data.kicker;
    VAH_root.querySelector('[data-title]').textContent = data.title;
    VAH_root.querySelector('[data-copy]').textContent = data.copy;
    const art = VAH_root.querySelector('[data-art]');
    const actions = VAH_root.querySelector('[data-actions]');
    const meta = VAH_root.querySelector('[data-scene-meta]');
    if (VAH_scene === 'entering') {
      art.innerHTML = VAH_svgCrystal() + '<div class="VAH-protagonist" aria-hidden="true"><span></span><i></i><b></b></div>';
      meta.textContent = 'A THRESHOLD BETWEEN THE PAGE AND THE WORLD';
      actions.innerHTML = '<button class="VAH-primary" data-action="next-scene">Continue to V/A Radio <span aria-hidden="true">→</span></button><button class="VAH-quiet" data-action="skip-intro">Skip to the Living Sky</button>';
    } else if (VAH_scene === 'radio') {
      art.innerHTML = VAH_svgRadio();
      meta.textContent = 'ATTENTION-LED TUNING // POINTER · FOCUS · TOUCH';
      actions.innerHTML = '<div class="VAH-radio-console" tabindex="0" aria-label="V/A Radio attention console"><span class="VAH-console-label">TUNE YOUR ATTENTION</span><div class="VAH-radio-channels" role="group" aria-label="Choose a radio focus">' + ['POETRY','SOUND','DIALOGUE'].map(channel => '<button type="button" data-radio-channel="'+channel+'" aria-pressed="'+String(channel===VAH_radioChannel)+'">'+channel+'</button>').join('') + '</div><p class="VAH-radio-status" aria-live="polite">FOCUS // '+VAH_radioChannel+'</p></div><div class="VAH-scene-actions"><button class="VAH-primary" data-action="open-radio">Open the V/A Radio player ↗</button><button class="VAH-primary" data-action="next-scene">Continue to the Living Sky →</button><button class="VAH-quiet" data-action="skip-intro">Skip to the Living Sky</button></div>';
      const consoleEl = actions.querySelector('.VAH-radio-console');
      let dwellTimer = 0;
      const beginDwell = () => {
        window.clearTimeout(dwellTimer);
        dwellTimer = window.setTimeout(() => {
          if (!consoleEl) return;
          consoleEl.dataset.dwell = 'true';
          const status = consoleEl.querySelector('.VAH-radio-status');
          if (status) status.textContent = 'DWELL // ' + VAH_radioChannel + ' // FOCUS HELD';
        }, 650);
      };
      const endDwell = () => {
        window.clearTimeout(dwellTimer);
        if (!consoleEl) return;
        delete consoleEl.dataset.dwell;
        const status = consoleEl.querySelector('.VAH-radio-status');
        if (status) status.textContent = 'FOCUS // ' + VAH_radioChannel;
      };
      consoleEl?.addEventListener('pointermove', event => {
        const rect = consoleEl.getBoundingClientRect();
        consoleEl.style.setProperty('--VAH-focus-x', ((event.clientX - rect.left) / Math.max(1, rect.width) * 100) + '%');
        consoleEl.style.setProperty('--VAH-focus-y', ((event.clientY - rect.top) / Math.max(1, rect.height) * 100) + '%');
        beginDwell();
      });
      consoleEl?.addEventListener('pointerleave', endDwell);
      consoleEl?.addEventListener('focusin', beginDwell);
      consoleEl?.addEventListener('focusout', endDwell);
    } else if (VAH_scene === 'sky') {
      art.innerHTML = '<div class="VAH-sky-caption"><span class="VAH-sky-orbit">12 DESTINATIONS // ONE SHARED SKY</span><p>The live constellation is open behind this guide. Select a star to enter its chapter, choose a recognised pattern to reinterpret the same anchor points, or drag stars to make the map yours.</p><label class="VAH-direct-label" for="VAH-direct-destination">DIRECT ACCESS TO A CHAPTER</label><select id="VAH-direct-destination" aria-label="Open a website destination directly">' + VAH_ROUTE.map((item,index) => '<option value="'+index+'">'+String(index+1).padStart(2,'0')+' / '+item.title+'</option>').join('') + '</select><label class="VAH-direct-label" for="VAH-sky-pattern">READ THE SKY AS</label><select id="VAH-sky-pattern" aria-label="Choose a constellation pattern"><option value="orion">Orion</option><option value="ursa-major" selected>Ursa Major</option><option value="cassiopeia">Cassiopeia</option><option value="cygnus">Cygnus</option><option value="scorpius">Scorpius</option></select></div>';
      meta.textContent = 'THE CONSTELLATION IS THE ACTUAL WEBSITE MAP';
      actions.innerHTML = '';
    } else if (VAH_scene === 'rocket') {
      art.innerHTML = VAH_svgRocket();
      meta.textContent = VAH_boarded ? 'BOARDING COMPLETE // FLIGHT SYSTEMS READY' : 'VEHICLE // EXPLORATORY CLASS';
      actions.innerHTML = VAH_boarded
        ? '<button class="VAH-primary" data-action="launch">Launch the 12-chapter journey <span aria-hidden="true">↗</span></button><button class="VAH-quiet" data-action="next-scene">Back to the Living Sky</button>'
        : '<button class="VAH-primary" data-action="board">Board the rocket <span aria-hidden="true">→</span></button><button class="VAH-quiet" data-action="next-scene">Back to the Living Sky</button>';
    }
    VAH_root.querySelector('[data-actions]').hidden = VAH_scene === 'sky';
    VAH_root.querySelector('.VAH-storybook-copy').hidden = VAH_scene === 'sky';
    VAH_root.querySelector('.VAH-storybook-sky-guide').hidden = VAH_scene !== 'sky';
    if (VAH_scene === 'sky') {
      VAH_root.querySelector('.VAH-storybook-sky-guide [data-step]').textContent = data.step;
      VAH_root.querySelector('.VAH-storybook-sky-guide [data-title]').textContent = data.title;
      VAH_root.querySelector('.VAH-storybook-sky-guide [data-copy]').textContent = data.copy;
    }
  }

  function VAH_createShell() {
    if (VAH_root) return;
    VAH_root = document.createElement('section');
    VAH_root.id = 'VAH-storybook-overlay';
    VAH_root.className = 'VAH-storybook-overlay';
    VAH_root.hidden = true;
    VAH_root.setAttribute('role','dialog');
    VAH_root.setAttribute('aria-label','Green Dream interactive storybook');
    VAH_root.innerHTML = `
      <div class="VAH-storybook-backdrop" aria-hidden="true"></div>
      <header class="VAH-storybook-header">
        <a class="VAH-storybook-brand" href="${VAH_BASE}/" aria-label="Green Dream home"><img src="${VAH_BASE}/assets/va-logo-green-dream.svg" alt=""><span>GREEN DREAM <small>INTERACTIVE STORYBOOK</small></span></a>
        <div class="VAH-storybook-progress"><span data-step>02 / 06</span><span class="VAH-progress-track"><i></i></span></div>
        <button type="button" class="VAH-storybook-exit" data-action="exit-story">Exit story <span aria-hidden="true">×</span></button>
      </header>
      <main class="VAH-storybook-main" tabindex="-1">
        <div class="VAH-storybook-art" data-art aria-hidden="false"></div>
        <section class="VAH-storybook-copy">
          <p class="VAH-storybook-kicker" data-kicker></p><h1 data-title></h1><p class="VAH-storybook-description" data-copy></p>
          <p class="VAH-storybook-meta" data-scene-meta></p><div class="VAH-storybook-actions" data-actions></div>
        </section>
        <section class="VAH-storybook-sky-guide" hidden aria-label="Living Sky guide">
          <div class="VAH-sky-guide-head"><span data-step>04 / 06</span><button type="button" data-action="exit-story" aria-label="Exit story guide">×</button></div>
          <p class="VAH-storybook-kicker">THE CONSTELLATION IS THE MAP</p><h1 data-title></h1><p data-copy></p>
          <button type="button" class="VAH-primary" data-action="next-scene">Continue to the Rocket →</button>
        </section>
      </main>
      <footer class="VAH-storybook-footer"><span>KNOW YOURSELF TO BE YOURSELF.</span><span>THE STORY IS THE NAVIGATION.</span><span>ESC / EXIT ANYTIME</span></footer>`;
    document.body.appendChild(VAH_root);
    VAH_root.addEventListener('click', VAH_handleAction);
    VAH_root.addEventListener('change', event => {
      if (event.target.id === 'VAH-direct-destination') {
        const index = Number(event.target.value);
        if (Number.isInteger(index) && VAH_ROUTE[index]) window.location.assign(VAH_ROUTE[index].href);
      }
      if (event.target.id === 'VAH-sky-pattern') {
        const patternControl = document.querySelector('#vha-viewer-tools [data-tool="patterns"]');
        if (patternControl) {
          patternControl.value = event.target.value;
          patternControl.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
    });
    VAH_root.addEventListener('click', event => {
      const channelButton = event.target.closest('[data-radio-channel]');
      if (!channelButton) return;
      VAH_radioChannel = channelButton.dataset.radioChannel;
      VAH_root.querySelectorAll('[data-radio-channel]').forEach(button => button.setAttribute('aria-pressed', String(button === channelButton)));
      const status = VAH_root.querySelector('.VAH-radio-status');
      if (status) status.textContent = 'FOCUS // ' + VAH_radioChannel;
      VAH_root.querySelector('.VAH-radio-console')?.setAttribute('data-focus', VAH_radioChannel.toLowerCase());
    });
  }

  function VAH_setScene(scene) {
    if (!VAH_SCENE[scene]) return;
    VAH_root.classList.remove('VAH-is-launching');
    VAH_scene = scene;
    VAH_boarded = false;
    VAH_root.hidden = false;
    VAH_root.setAttribute('aria-modal', String(scene !== 'sky'));
    document.body.classList.toggle('VAH-storybook-sky', scene === 'sky');
    VAH_makeSceneContent();
    const main = VAH_root.querySelector('.VAH-storybook-main');
    if (main && !VAH_REDUCED) main.focus({preventScroll:true});
  }

  function VAH_showStory() {
    // Crystal mode is the constellation itself; never cover it with the legacy
    // full-screen "Entering the Crystal" story scene.
    if (VAH_root) VAH_root.hidden = true;
    document.body.classList.remove('VAH-storybook-sky');
    const map = document.getElementById('vha-world-map');
    if (map) map.hidden = false;
  }

  function VAH_closeStory() {
    if (!VAH_root) return;
    const mapButton = document.querySelector('.vha-map-toggle');
    const tools = document.getElementById('vha-viewer-tools');
    if (mapButton && (document.body.classList.contains('vha-crystal-open') || tools?.dataset.open === 'true')) {
      mapButton.click();
    } else {
      VAH_root.hidden = true;
      const map = document.getElementById('vha-world-map');
      if (map) map.hidden = true;
      document.body.classList.remove('VAH-storybook-sky');
    }
  }

  function VAH_returnToSky() {
    const map = document.getElementById('vha-world-map');
    if (!document.body.classList.contains('vha-crystal-open')) {
      document.querySelector('.vha-map-toggle')?.click();
    }
    VAH_setScene('sky');
    if (map) map.hidden = false;
  }

  function VAH_handleAction(event) {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'exit-story') return VAH_closeStory();
    if (action === 'next-scene') {
      if (VAH_scene === 'entering') VAH_setScene('radio');
      else if (VAH_scene === 'radio') VAH_returnToSky();
      else if (VAH_scene === 'sky') VAH_setScene('rocket');
      else if (VAH_scene === 'rocket') VAH_returnToSky();
    }
    if (action === 'skip-intro') VAH_returnToSky();
    if (action === 'open-radio') window.dispatchEvent(new Event('vha-radio-toggle'));
    if (action === 'board') { VAH_boarded = true; VAH_makeSceneContent(); VAH_root.classList.add('VAH-is-boarded'); }
    if (action === 'launch') {
      VAH_root.classList.add('VAH-is-launching');
      VAH_startJourney();
    }
  }

  function VAH_startJourney() {
    const state = { active: true, index: VAH_HOME_INDEX, startedAt: new Date().toISOString() };
    VAH_writeJourney(state);
    VAH_journeyState = state;
    const run = () => {
      VAH_root.hidden = true;
      document.body.classList.remove('VAH-storybook-sky');
      const map = document.getElementById('vha-world-map');
      if (map) map.hidden = true;
      VAH_renderJourneyDock();
      if (VAH_CURRENT_INDEX !== VAH_HOME_INDEX) window.location.assign(VAH_ROUTE[VAH_HOME_INDEX].href);
    };
    window.setTimeout(run, VAH_REDUCED ? 0 : 1050);
  }

  function VAH_goTo(index) {
    if (!Number.isInteger(index) || index < 0 || index >= VAH_ROUTE.length) return;
    const current = VAH_readJourney() || { active: true, startedAt: new Date().toISOString() };
    current.active = true;
    current.index = index;
    VAH_writeJourney(current);
    VAH_journeyState = current;
    const target = VAH_ROUTE[index].href;
    if (VAH_NORMALIZE(new URL(target, location.origin).pathname) === VAH_CURRENT_PATH) {
      VAH_renderJourneyDock();
      return;
    }
    window.location.assign(target);
  }

  function VAH_renderJourneyDock() {
    let dock = document.getElementById('VAH-journey-dock');
    if (!dock) {
      dock = document.createElement('aside');
      dock.id = 'VAH-journey-dock';
      dock.className = 'VAH-journey-dock';
      dock.setAttribute('aria-label','Chapter journey controls');
      document.body.appendChild(dock);
    }
    const state = VAH_readJourney();
    if (!state || VAH_CURRENT_INDEX < 0) { dock.hidden = true; return; }
    const index = VAH_CURRENT_INDEX;
    const item = VAH_ROUTE[index];
    const isLast = index === VAH_ROUTE.length - 1;
    const percent = ((index + 1) / VAH_ROUTE.length) * 100;
    dock.hidden = false;
    dock.innerHTML = `
      <div class="VAH-journey-dock-head"><span>CHAPTER ${String(index+1).padStart(2,'0')} / ${VAH_ROUTE.length}</span><button type="button" data-journey="hide" aria-label="Hide journey controls">−</button></div>
      <strong class="VAH-journey-title">${item.title}</strong><p class="VAH-journey-context">${item.context}</p>
      <div class="VAH-journey-progress" role="progressbar" aria-label="Journey progress" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${index+1}"><i style="width:${percent}%"></i></div>
      <label class="VAH-direct-label" for="VAH-journey-direct">JUMP TO DESTINATION</label>
      <select id="VAH-journey-direct" aria-label="Jump directly to a chapter">${VAH_ROUTE.map((route,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+String(i+1).padStart(2,'0')+' / '+route.title+'</option>').join('')}</select>
      <div class="VAH-journey-controls">
        <button type="button" data-journey="previous" ${index===0?'disabled':''}>← Previous</button>
        <button type="button" data-journey="next">${isLast?'Finish':'Next →'}</button>
        <button type="button" data-journey="skip">Skip chapter ↠</button>
        <button type="button" data-journey="map">Constellation</button>
        <button type="button" data-journey="restart">Restart</button>
      </div>
      <p class="VAH-journey-note" role="status">${isLast?'You have reached the final chapter. Return to Home or restart the journey.':'The page itself is the chapter. Explore it, then continue when you are ready.'}</p>`;
    // Stable delegation survives chapter-panel updates and supports repeated actions.
    dock.onclick = VAH_handleJourneyAction;
    dock.onchange = VAH_handleJourneyAction;
  }

  function VAH_handleJourneyAction(event) {
    const control = event.target.closest('[data-journey]');
    if (control) {
      const action = control.dataset.journey;
      if (action === 'previous') VAH_goTo(VAH_CURRENT_INDEX - 1);
      if (action === 'next' || action === 'skip') {
        if (VAH_CURRENT_INDEX === VAH_ROUTE.length - 1) {
          const note = document.querySelector('.VAH-journey-note');
          if (note) note.textContent = 'Journey complete. Restart to travel through the chapters again.';
          return;
        }
        VAH_goTo(VAH_CURRENT_INDEX + 1);
      }
      if (action === 'restart') {
        VAH_writeJourney({ active: true, index: 0, startedAt: new Date().toISOString() });
        window.location.assign(VAH_ROUTE[0].href);
      }
      if (action === 'map') VAH_returnToSky();
      if (action === 'hide') {
        const dock = document.getElementById('VAH-journey-dock');
        if (dock) {
          const collapsed = dock.classList.toggle('is-collapsed');
          control.setAttribute('aria-label', collapsed ? 'Expand journey controls' : 'Hide journey controls');
          control.textContent = collapsed ? '+' : '−';
        }
      }
    }
    if (event.target.id === 'VAH-journey-direct') VAH_goTo(Number(event.target.value));
  }

  function VAH_onMapNavigation(event) {
    const node = event.target.closest('.vha-map-node');
    if (!node) return;
    const targetPath = VAH_NORMALIZE(new URL(node.href, location.href).pathname);
    const index = VAH_ROUTE.findIndex(item => VAH_NORMALIZE(new URL(item.href, location.href).pathname) === targetPath);
    if (index >= 0 && VAH_readJourney()) {
      const state = VAH_readJourney();
      state.index = index;
      VAH_writeJourney(state);
    }
  }

  function VAH_init() {
    VAH_ensureAttribution();
    // The full-screen story overlay is intentionally not mounted: the live constellation is the Crystal interface.
    const existingJourney = VAH_readJourney();
    if (existingJourney && VAH_CURRENT_INDEX >= 0) {
      existingJourney.index = VAH_CURRENT_INDEX;
      VAH_writeJourney(existingJourney);
      VAH_renderJourneyDock();
    }
    document.addEventListener('vha-crystal-mode-change', event => {
      if (event.detail?.open) VAH_showStory();
      else {
        if (VAH_root) VAH_root.hidden = true;
        document.body.classList.remove('VAH-storybook-sky');
      }
    });
    // The Crystal runtime loads asynchronously. Recover when a visitor opens it
    // before this listener is registered, otherwise the blur layer can remain
    // active without the storybook receiving its opening event.
    if (document.body.classList.contains('vha-crystal-open')) VAH_showStory();
    VAH_root?.addEventListener('keydown', event => {
      if (event.key === 'Escape' && VAH_scene !== 'sky') {
        event.preventDefault();
        VAH_closeStory();
        return;
      }
      if (event.key !== 'Tab' || VAH_scene === 'sky') return;
      const focusable = [...VAH_root.querySelectorAll('a[href],button:not([disabled]),select:not([disabled]),[tabindex="0"]')]
        .filter(element => !element.closest('[hidden]') && element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    document.addEventListener('click', VAH_onMapNavigation, true);
    document.addEventListener('DOMContentLoaded', VAH_ensureAttribution, { once: true });
    const observer = new MutationObserver(() => {
      if (!document.querySelector('.VAH-site-attribution')) VAH_ensureAttribution();
    });
    observer.observe(document.body, { childList: true, subtree: false });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', VAH_init, { once: true });
  else VAH_init();
})();
