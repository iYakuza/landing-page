'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const radioSource = read('shared/crystal/tools/radio.js');
const crystalSource = read('shared/crystal/crystal.js');
const postsSource = read('transmissions/posts.js');
const storybookSource = read('shared/storybook/storybook.js');
const storybookCssSource = read('shared/storybook/storybook.css');
const gameUiSource = read('game-ui.js');
const crystalLoaderSource = read('shared/crystal/crystal-loader.js');
const moodSource = read('shared/crystal/tools/mood.js');
const moodCssSource = read('shared/crystal/tools/mood.css');
const oldSchoolLayoutSource = read('shared/crystal/tools/old-school-layout.js');
const standaloneMoodBridgeSource = read('shared/presentation/old-school-bridge.js');
const standalonePresentationSource = read('shared/presentation/presentation.js');
const standalonePresentationPage = read('presentation/index.html');
const crystalPresentationSource = read('shared/crystal/tools/presentation.js');
const homeSource = read('index.html');
const archiveSource = read('human-archive/archive.js');
const chamberSource = read('human-archive/chamber.css');
const creatorSource = read('creator-posting.js');
const standardCss = read('transmissions/archive-standard.css');
const transmissionsCssSource = read('transmissions/posts.css');
const archiveCssSource = read('human-archive/archive.css');
const sharedArchiveCardSource = read('shared/components/archive-record-card.js');
const transmissionsCollection = JSON.parse(read('content/transmissions.json'));
const humanArchiveCollection = JSON.parse(read('content/human-archive.json'));

const pages = [
  'index.html',
  'presentation/index.html',
  'human-archive/index.html',
  'green-dream/index.html',
  'signals/index.html',
  'cv/index.html',
  '404.html',
  'transmissions/index.html',
  'transmissions/the-awakening/index.html',
  'transmissions/the-descent/index.html',
  'transmissions/the-reconnection/index.html',
  'transmissions/the-transformation/index.html',
  'transmissions/the-return/index.html'
];
const movementPages = pages.filter(page => /^transmissions\//.test(page));

test('standalone editorial presentation is self-contained and preserves its reader controls', () => {
  assert.match(standalonePresentationPage, /shared\/presentation\/presentation\.js\?v=20261206-relocation-1/);
  assert.match(standalonePresentationPage, /old-school-bridge\.js\?v=20261215-old-school-choice-1/);
  assert.doesNotMatch(standalonePresentationPage, /game-ui\.js|crystal-loader\.js/);
  assert.match(standaloneMoodBridgeSource, /vha-mood-preset-v2/);
  assert.ok(standaloneMoodBridgeSource.includes('mood.css?v='));
  assert.match(standaloneMoodBridgeSource, /old-school-layout\.js/);
  assert.doesNotMatch(standaloneMoodBridgeSource, /game-ui|crystal-loader/);
  assert.match(standalonePresentationPage, /<noscript>/);
  assert.match(standalonePresentationSource, /const manuscriptSlides = \[/);
  assert.match(standalonePresentationSource, /createElement\("main"\)/);
  assert.match(standalonePresentationSource, /data-vm="prev"/);
  assert.match(standalonePresentationSource, /data-vm="next"/);
  assert.match(standalonePresentationSource, /ArrowRight/);
  assert.match(standalonePresentationSource, /aria-live="polite"/);
  assert.match(standalonePresentationSource, /showManuscriptSlide\(target\)/);
  assert.match(standalonePresentationSource, /location\.href="\/landing-page\//);
  assert.doesNotMatch(standalonePresentationSource, /sessionStorage|VHACrystal|vha-viewer-tools/);
  assert.doesNotMatch(crystalSource, /data-tool="presentation"|presentation:'/);
  assert.doesNotMatch(crystalPresentationSource, /data-tool="presentation"|registerTool\(\{id:"presentation"/);
  assert.match(crystalPresentationSource, /hasPostPermalink/);
  assert.match(crystalPresentationSource, /vha-post-reader-close/);
});

test('Crystal storybook remains crisp and above the blur layer during first entry', () => {
  assert.ok(storybookCssSource.includes('body.vha-entry-intro > .VAH-storybook-overlay'), 'the storybook must escape the homepage entry blur');
  assert.ok(storybookCssSource.includes('z-index:2147482997!important'), 'the storybook must render above the Crystal glass layer');
  assert.ok(storybookCssSource.includes('body.vha-entry-intro.vha-crystal-open::after{content:none!important;display:none!important}'), 'the old entry veil must be disabled while Crystal is open');
  assert.ok(storybookCssSource.includes('body.vha-entry-intro.vha-crystal-open #vha-entry-prompt{display:none!important}'), 'the cover prompt must not cover the storybook');
  assert.ok(storybookCssSource.includes('body.vha-crystal-open.VAH-storybook-sky > .VAH-storybook-overlay'), 'the Living Sky overlay must let star clicks pass through');
});

test('homepage loads the active Crystal runtime without the rolled-back Storybook', () => {
  assert.ok(homeSource.includes('game-ui.js?v=20261215-old-school-choice-1&build=20261129-guide-v22-3'));
  assert.ok(gameUiSource.includes('shared/crystal/crystal-loader.js?v=20261215-old-school-choice-1'));
  assert.ok(crystalLoaderSource.includes('await load("crystal.js", moodVersion)'));
  assert.ok(crystalLoaderSource.includes('await load("tools/constellation.js")'));
  assert.doesNotMatch(crystalLoaderSource, /storybook\\.js/);
});

test('Old School is a persistent site-wide Twenty Fifteen-inspired layout', () => {
  assert.match(moodSource, /"old-school":\s*\{/);
  assert.match(moodSource, /page:"#F1F1F1", surface:"#FFFFFF", accent:"#5C6000"/);
  assert.match(moodSource, /id:"old-school"[\s\S]*?bodyFont:"serif", displayFont:"sans"/);
  assert.match(moodSource, /isPrivateCms&&emotion==="old-school"/);
  assert.match(moodSource, /oldSchoolOption\.value="old-school"/);
  assert.match(moodSource, /oldSchoolWasExplicit/);
  assert.match(moodSource, /localStorage\.setItem\("vha-mood-old-school-explicit-v1","true"\)/);
  assert.match(standaloneMoodBridgeSource, /vha-mood-old-school-explicit-v1/);
  assert.match(moodSource, /if\(!isPrivateCms&&emotionSelect/);
  assert.match(moodSource, /radius:4, lineHeight:1.82, letterSpacing:0, gap:24, padding:28/);
  assert.match(moodSource, /VHAOldSchoolLayout\?\.apply\(\)/);
  assert.match(moodSource, /VHAOldSchoolLayout\?\.reset\(\)/);
  assert.match(oldSchoolLayoutSource, /window\.VHAOldSchoolLayout/);
  assert.ok(oldSchoolLayoutSource.includes('path==="/landing-page" ? current===path'));
  assert.match(oldSchoolLayoutSource, /EȘ/);
  assert.match(moodCssSource, /\.vha-old-school-avatar/);

  assert.match(moodSource, /localStorage\.setItem\("vha-mood-preset-v2",theme\.id\)/);
  assert.match(moodSource, /localStorage\.removeItem\("vha-mood-old-school-explicit-v1"\)/);
  assert.match(moodCssSource, /html\[data-vha-mood="old-school"\] body\.vha-old-school-layout/);
  assert.match(moodCssSource, /\.vha-old-school-sidebar/);
  assert.match(moodCssSource, /#vha-manuscript/);
  assert.match(moodCssSource, /\.editor-shell/);
  assert.match(moodCssSource, /class\*="-card"/);
  assert.match(moodCssSource, /\.signal-card/);
  assert.match(moodCssSource, /\.cv-hero/);
  assert.ok(moodCssSource.includes('[class^="ha-"]'));
  assert.ok(moodCssSource.includes('[class^="gn-"]'));
  assert.ok(moodCssSource.includes('[class^="gd-"]'));
  assert.ok(moodCssSource.includes('[class^="va-"]'));
  assert.match(moodCssSource, /@media\(max-width:900px\)/);
  assert.doesNotMatch(moodSource, /html\[data-vha-mood\]\s+svg\s+:is/,
    'mood colours must not indiscriminately recolour brand and content SVG artwork');
  assert.match(crystalLoaderSource, /tools\/mood\.css/);
  assert.match(crystalLoaderSource, /await Promise\.all\(styles\)/);
  assert.match(crystalLoaderSource, /20261215-old-school-choice-1/);
  assert.match(gameUiSource, /crystal-loader\.js\?v=20261215-old-school-choice-1/);
});

test('every public and admin HTML route loads the current persistent mood runtime', () => {
  const moodPages = [
    '404.html','cms/index.html','cms/media.html','cv/index.html',
    'green-dream/guest-notes/architecture-of-harm/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/first-year-plan/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/foundations/ethical-framework/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/foundations/ethical-framework/ro/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/governance-and-accountability/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/governance-and-first-year-plan/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/implementation-blueprint/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/index.html',
    'green-dream/guest-notes/ethical-coexistence-initiative/ro/index.html',
    'green-dream/guest-notes/ethical-framework/index.html',
    'green-dream/guest-notes/ethical-framework/ro/index.html',
    'green-dream/guest-notes/index.html',
    'green-dream/guest-notes/integration-without-assimilation/index.html',
    'green-dream/guest-notes/revision-history/index.html','green-dream/index.html','explore/index.html',
    'human-archive/index.html','index.html','poetry-scorecard/index.html',
    'privacy-policy.html','secure-your-soul/index.html','signals/index.html','terms-of-service.html',
    'transmissions/index.html','transmissions/the-awakening/index.html','transmissions/the-descent/index.html',
    'transmissions/the-reconnection/index.html','transmissions/the-return/index.html','transmissions/the-transformation/index.html'
  ];
  moodPages.forEach(page => assert.match(read(page), /game-ui\.js\?v=20261215-old-school-choice-1/,
    page + ' must load the current persistent mood runtime'));
});

test('Old School image styling uses local assets and does not request remote image hosts', () => {
  assert.doesNotMatch(moodCssSource, /https?:/i, 'Old School CSS images must remain local');
  assert.doesNotMatch(oldSchoolLayoutSource, /<img[^>]+src=["']https?:/i, 'Old School layout images must remain local');
  assert.ok(oldSchoolLayoutSource.includes('/landing-page/assets/va-logo-green-dream.svg'));
});

test('Crystal storybook recovers when its opening event precedes asynchronous initialization', () => {
  const listener = storybookSource.indexOf("document.addEventListener('vha-crystal-mode-change'");
  const recovery = storybookSource.indexOf("if (document.body.classList.contains('vha-crystal-open')) VAH_showStory();", listener);
  const focusTrap = storybookSource.indexOf("VAH_root.addEventListener('keydown', event => {", listener);
  assert.ok(listener >= 0, 'Crystal mode listener must exist');
  assert.ok(recovery > listener && recovery < focusTrap, 'an already-open Crystal must initialise the storybook after the listener is registered');
});

test('shared radio does not initialize YouTube or fetch playlist metadata on page load', () => {
  assert.match(radioSource, /Radio is idle\. Press PLAY or choose a track to connect\./);
  assert.doesNotMatch(radioSource, /status\('Preparing the Green Dream playlist…'\);\s*start\(false\);/);
  assert.match(radioSource, /trackList\.addEventListener\('focusin',\(\)=>\{if\(!player&&!playerPromise\)start\(false\)\}\)/);
  assert.match(radioSource, /trackList\.addEventListener\('pointerdown',\(\)=>\{if\(!player&&!playerPromise\)start\(false\)\}\)/);
  assert.match(radioSource, /play\.addEventListener\('click',\(\)=>/);
});

test('radio can retry after an initial YouTube API failure', () => {
  assert.match(radioSource, /if\(!player\)playerPromise=null;/);
});

test('Signals SVG uses a valid, closed circular arc path', () => {
  assert.match(crystalSource, /M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8Z/);
  assert.doesNotMatch(crystalSource, /0 8 4 4 0 0 0-8Z/);
});

test('Transmission audio and video never preload metadata or duplicate attached media', () => {
  assert.match(postsSource, /setAttribute\('preload','none'\)/);
  assert.doesNotMatch(postsSource, /setAttribute\('preload','metadata'\)/);
  assert.match(postsSource, /excludedMedia\.has\(originalSrc\)/);
});

test('Human Archive and Transmissions use the same record-card renderer and interaction path', () => {
  assert.match(archiveSource, /window\.VHAArchiveCard\.create/);
  assert.match(postsSource, /window\.VHAArchiveCard\.render/);
  assert.match(sharedArchiveCardSource, /ACCESS NICHE ↓/);
  assert.match(sharedArchiveCardSource, /EXIT NICHE ↑/);
  assert.match(sharedArchiveCardSource, /ID \/\/ /);
  assert.match(sharedArchiveCardSource, /data-ha-card-chamber/);
  assert.match(sharedArchiveCardSource, /data-ha-card-favorite/);
  const start = postsSource.indexOf('function renderTransmissionRecordCard(post){');
  const end = postsSource.indexOf('function renderPostRecordCard(post){', start);
  assert.ok(start >= 0 && end > start, 'Transmission card adapter must exist');
  const adapter = postsSource.slice(start, end);
  assert.match(adapter, /archive_record_id/);
  assert.match(adapter, /post_id:post\.id/);
  assert.match(adapter, /post_id:post\.id,source_type:'transmission'/);
  assert.match(sharedArchiveCardSource, /record\.post_id\|\|record\.id/);
  assert.match(postsSource, /content\/transmissions\.json/);
  assert.doesNotMatch(postsSource, /content\/human-archive\.json/);
  assert.match(adapter, /source_type:'transmission'/);
  assert.match(adapter, /onChamber:\(\)=>\{const url=new URL\('\/landing-page\/human-archive\/'/);
  assert.match(adapter, /window\.location\.assign\(url\.href\)/);
  assert.match(adapter, /onExpand:content=>/);
  assert.doesNotMatch(adapter, /contentHTML/);
  assert.doesNotMatch(adapter, /class="ha-entry"|class="ha-entry-quick-actions"|class="ha-entry-content"/);
  const target = transmissionsCollection.records.find(record => record.slug === 'purtata-corporatristilor');
  assert.equal(target?.id, 'T-0001');
  assert.equal(target?.archive_record_id, 3008);
  assert.equal(target?.human_archive_id, 'HA-3008');
  const target3005 = transmissionsCollection.records.find(record => Number(record.archive_record_id) === 3005);
  assert.equal(target3005?.id, 'T-0003');
  assert.equal(target3005?.human_archive_id, 'HA-3005');
  assert.match(read('human-archive/index.html'), /shared\/components\/archive-record-card\.js\?v=20261211-shared-ha-card-1/);
});

test('all public post archives expose consistent date and title sorting', () => {
  for (const [page, id] of [['human-archive/index.html','ha-sort'],['transmissions/index.html','post-sort'],['signals/index.html','post-sort']]) {
    assert.match(read(page), new RegExp('id="'+id+'"'));
    assert.match(read(page), /PUBLISHED — NEWEST/);
    assert.match(read(page), /UPDATED — OLDEST/);
    assert.match(read(page), /TITLE — A–Z/);
  }
  assert.match(archiveSource, /compareArchiveRecords/);
  assert.match(archiveSource, /sort\?\.addEventListener\('change',render\)/);
  assert.match(postsSource, /comparePosts/);
  assert.match(postsSource, /sortFilter\?\.addEventListener\('change',render\)/);
  assert.match(postsSource, /updated_at:item\.updated_at/);
});

test('Transmission chamber actions and record permalinks use the canonical Human Archive route', () => {
  assert.match(postsSource, /window\.location\.replace\(url\.href\)/);
  assert.ok(postsSource.indexOf("const requestedId=params.get('record')") < postsSource.indexOf('renderCategories();renderYears();render();'), 'addressed Transmission records must redirect before the Transmissions index is rendered');
  assert.match(postsSource, /new URL\('\/landing-page\/human-archive\/',window\.location\.origin\)/);
  assert.match(postsSource, /postUrl=hasArchiveId\?new URL\('\/landing-page\/human-archive\/'/);
  assert.match(postsSource, /searchParams\.set\('record',String\(post\.archive_record_id\)\)/);
  assert.match(creatorSource, /VHA_TRANSMISSIONS_READY/);
  assert.match(creatorSource, /openAddressedTransmission/);
  assert.match(archiveSource, /url\.searchParams\.set\('record',String\(record\.id\)\)/);
  assert.match(archiveSource, /record\.source_type==='transmission'/);
  assert.doesNotMatch(postsSource, /function openTransmissionPermalink/);
});


test('Human Archive record deep links open the Chamber before rendering the archive index', () => {
  const handlerStart = archiveSource.indexOf('function openRequestedRecordFromUrl(){');
  const handlerEnd = archiveSource.indexOf('async function createHumanArchiveTransmission', handlerStart);
  const handler = archiveSource.slice(handlerStart, handlerEnd);
  assert.ok(handlerStart >= 0 && handlerEnd > handlerStart, 'deep-link handler must exist');
  assert.match(handler, /document\.documentElement\.classList\.add\('ha-direct-record-route'\)/);
  assert.match(archiveSource, /const initialArchiveParams=new URLSearchParams/);
  const archiveHtml=read('human-archive/index.html');
  const archiveHead=archiveHtml.slice(0,archiveHtml.indexOf('</head>'));
  assert.ok(archiveHead.includes('<script src="direct-route.js?v=20261212-head-bootstrap-1"></script>'), 'deep-link detection must run synchronously in the head before the archive body can paint');
  assert.match(read('human-archive/direct-route.js'), /document\.documentElement\.classList\.add\('ha-direct-record-route'\)/);
  assert.match(handler, /openArchiveRecordChamber\(record,null\)/);
  assert.doesNotMatch(handler, /render\(\)|scrollIntoView/);
  const initStart = archiveSource.indexOf('async function init(){');
  const initEnd = archiveSource.indexOf('window.__vhaArchiveChamberControllerLoaded', initStart);
  const init = archiveSource.slice(initStart, initEnd);
  assert.ok(init.indexOf('const directRecordOpened=openRequestedRecordFromUrl()') < init.indexOf('await initArchiveFeatures()'), 'the requested record must open before slower CMS initialization');
  assert.match(init, /if\(!directRecordOpened\)render\(\)/);
  assert.match(archiveCssSource, /\.ha-direct-record-route body>\.ha-shell\{visibility:hidden!important\}/);
  assert.match(read('human-archive/index.html'), /archive\.js\?v=20261215-archive-sort-1/);
});

test('Human Archive direct-route visibility is restored after the Chamber closes', () => {
  const closeStart = archiveSource.indexOf("recordChamber.addEventListener('close',()=>{");
  const closeEnd = archiveSource.indexOf("window.addEventListener('message'", closeStart);
  const closeHandler = archiveSource.slice(closeStart, closeEnd);
  assert.ok(closeStart >= 0 && closeEnd > closeStart, 'Chamber close handler must exist');
  assert.match(closeHandler, /classList\.remove\('ha-direct-record-route'\)/, 'closing a deep-linked Chamber must reveal the archive shell again');
  assert.match(closeHandler, /remainingParams\.has\('record'\).*remainingParams\.has\('slug'\)/s, 'keep the archive hidden only while another direct record route remains active');
  assert.match(closeHandler, /searchParams\.delete\('slug'\)/, 'standalone slug deep links must also be cleared when closing');
});

test('Human Archive record HA-1049 resolves its local cover and renders both Suno prompts as code blocks', () => {
  const structure = humanArchiveCollection.editor_structures.find(item => item.record_id === 1049);
  assert.ok(structure, 'HA-1049 saved structure must exist');
  const html = [structure.transmission_body, ...(structure.blocks || []).map(block => block.html)].join(' ');
  assert.ok(html.includes('src="/landing-page/media/human-archive/HA-1049/blocks-image/16db8b0d-02bb-45c3-a73a-afb61d6e19c8-Golden-Time_-A-Surreal-Dreamscape.png"'));
  assert.ok(html.includes('<pre class="ha-code-block" data-ha-block-name="SUNO // OUTPUT // STYLE // PROMPT">'));
  const bodyCodeBlocks = (structure.transmission_body.match(/<pre class="ha-code-block"/g) || []).length;
  assert.equal(bodyCodeBlocks, 2, 'both Suno prompts in the canonical body must use the shared code-block renderer');
  const coverMedia = humanArchiveCollection.media_manifest.items.find(item => item.id === 'uploaded-image-HA-1049-golden-time-surreal-dreamscape');
  assert.ok(coverMedia, 'HA-1049 cover must be registered in the media manifest');
  assert.ok(coverMedia.post_ids.includes(1049), 'HA-1049 cover must be associated with its record for the shared image viewer');
  assert.ok(archiveCssSource.includes('.ha-chamber-blocks-view pre.ha-code-block'));
  assert.ok(archiveCssSource.includes('white-space:pre-wrap'), 'long code prompts must wrap within their chamber column');
});
test('HA-3008 transmission image is registered in the Human Archive media manifest', () => {
  const imagePath = 'media/transmissions/T-0001/ae2ae42b-1f30-4ae3-bdbb-3884857ee3a9-Purtata-corporatris-tilor-lyrics.png';
  const image = humanArchiveCollection.media_manifest.items.find(item => item.id === 'transmission-T-0001-image-lyrics');
  assert.ok(image, 'HA-3008 image must be registered for the shared archive media resolver');
  assert.ok(image.post_ids.includes(3008), 'HA-3008 image must be associated with archive record 3008');
  assert.equal(image.local_path, imagePath, 'the existing Transmissions asset must remain the canonical file');
  assert.ok(image.aliases.includes('/landing-page/' + imagePath), 'the inline image URL must resolve to the registered media item');
  assert.equal(image.mime_type, 'image/png');
  const transmission = transmissionsCollection.records.find(item => item.slug === 'purtata-corporatristilor');
  assert.ok(transmission.media_items.some(item => item.type === 'image' && item.path === imagePath), 'the published Transmission must retain its attached image');
  assert.match(archiveSource, /const usedMedia=new Set\(\);[\s\S]*?makeAttachmentGallery\(record,usedMedia\)/, 'the Chamber must render unresolved attached media as a fallback gallery');
  assert.match(archiveSource, /used\.add\('path:'\+path\)/, 'inline and fallback renderers must deduplicate the same media file');
});

test('Suno sections are rendered as a vertical reading flow', () => {
  assert.match(postsSource, /suno-reading-stack/);
  assert.match(postsSource, /suno-reading-section/);
  assert.match(standardCss, /grid-template-columns:minmax\(0,1fr\)/);
  const start = postsSource.indexOf('function renderTransmissionRecordCard(post){');
  const end = postsSource.indexOf('function renderPostRecordCard(post){', start);
  const transmissionRenderer = postsSource.slice(start, end);
  assert.ok(start >= 0 && end > start, 'Transmission renderer must exist');
  assert.doesNotMatch(transmissionRenderer, /suno-three-column/);
  assert.ok(postsSource.includes("safe(String(label||'SECTION'))"));
});

test('the shared Chamber grid is full-width and saved columns collapse responsively', () => {
  assert.match(chamberSource, /\.ha-chamber-grid\{\s*display:grid;grid-template-columns:minmax\(0,1fr\)/);
  assert.match(standardCss, /repeat\(auto-fit,minmax\(min\(100%,340px\),1fr\)\)/);
  assert.match(standardCss, /grid-template-columns:minmax\(0,1fr\)!important/);
});

test('all Transmission routes use the same archive card stylesheet and renderer versions', () => {
  const creatorPostingScriptVersion = '20261130-legacy-wordpress-sync-1';
  for (const page of movementPages) {
    const html = read(page);
    assert.match(html, /human-archive\/archive\.css\?v=20261122-responsive-card-video-1/, page + ' shared Human Archive styles');
    assert.match(html, /archive-standard\.css\?v=20261211-two-column-ha-parity-3/, page + ' two-column archive layer');
    assert.match(html, /posts\.js\?v=20261215-archive-sort-1/, page + ' canonical record routing');
    assert.match(html, /shared\/components\/archive-record-card\.js\?v=20261211-shared-ha-card-1/, page + ' shared record-card renderer');
    assert.match(html, /posts\.css\?v=20261215-archive-sort-1/, page + ' two-column archive styles');
    assert.ok(html.includes('creator-posting.js?v=' + creatorPostingScriptVersion), page + ' shared Chamber bridge');
  }
});

test('primary site routes use the actual Green Dream V/A favicon', () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /rel="icon" type="image\/svg\+xml" href="\/landing-page\/assets\/va-logo-green-dream\.svg\?v=20261105-live-1"/, page + ' favicon');
  }
});

test('fallback page also declares the Green Dream V/A favicon', () => {
  assert.match(read('404.html'), /va-logo-green-dream\.svg\?v=20261105-live-1/);
});

test('Transmissions category grid matches Human Archive: never more than two columns', () => {
  assert.match(archiveCssSource, /Archive niches: never show more than two columns at any viewport width\.\s*\*\/\s*\.ha-category-entries\{\s*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
  assert.match(archiveCssSource, /@media\(max-width:590px\)[\s\S]*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
  assert.match(standardCss, /\.posts-list\.ha-list \.ha-category-entries\{\s*display:grid!important;\s*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
  assert.match(standardCss, /@media\(max-width:900px\)[\s\S]*\.posts-list\.ha-list \.ha-category-entries\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
  assert.match(standardCss, /@media\(max-width:600px\)[\s\S]*\.posts-list\.ha-list \.ha-category-entries\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
});;
