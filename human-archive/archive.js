(()=>{'use strict';
// The shared layout renderer normally expands these templates before this deferred script runs.
 // Keep the archive self-sufficient if that shared asset fails to load on the preview deployment.
function ensureArchiveLayout(){
 const root=document.querySelector('[data-vha-layout-root]');
 if(!root)return;
 root.querySelectorAll('template[data-vha-component="section"]').forEach(template=>{
  const kind=String(template.dataset.vhaKind||'');
  if(!['hero','intro','records'].includes(kind))return;
  const section=document.createElement('section');
  section.classList.add('vha-layout-section','vha-layout-section--'+kind);
  String(template.dataset.vhaClasses||'').split(/\s+/).filter(name=>/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(name)).forEach(name=>section.classList.add(name));
  for(const attribute of [...template.attributes]){
   const name=attribute.name.toLowerCase();
   if(name.startsWith('data-vha-'))continue;
   if(name==='id'||name==='role'||name==='lang'||name.startsWith('aria-'))section.setAttribute(name,attribute.value);
  }
  section.dataset.vhaComponent='section';
  section.dataset.vhaKind=kind;
  section.append(template.content.cloneNode(true));
  template.replaceWith(section);
 });
}
const initialArchiveParams=new URLSearchParams(window.location.search);
if(initialArchiveParams.get('record')||initialArchiveParams.get('slug'))document.documentElement.classList.add('ha-direct-record-route');
ensureArchiveLayout();
const search=document.getElementById('ha-search'),year=document.getElementById('ha-year'),category=document.getElementById('ha-category'),list=document.getElementById('ha-list'),count=document.getElementById('ha-count'),mediaStatus=document.getElementById('ha-media-status');
const newTransmissionButton=document.getElementById('ha-new-transmission'),createTransmissionStatus=document.getElementById('ha-create-status');
const hasArchiveIndex=Boolean(search&&year&&category&&list&&count);
const archiveSiteBasePath='/landing-page';
const archiveHomeUrl=new URL(archiveSiteBasePath+'/human-archive/',window.location.origin);
let chamberSaveConflict=false;
let flushActiveChamberAutosave=async()=>true;
let records=[],mediaItems=[],mediaMap=new Map(),mediaByPost=new Map(),mediaReady=false,publicBase='';
let imageViewer=null,imageViewerImage=null,imageViewerCaption=null,imageViewerZoom=null,imageViewerOriginal=null,imageViewerClose=null;
const expandedCategories=new Set();
const categoryOrder=['Nimic și Ființă','This notion','Dialog monolog','Gânduri','Cântec','Belief','Snob','PERSONAL PROJECTS','Haiku'];
const transmissionCategories=['HUMAN ARCHIVE','THE AWAKENING','THE DESCENT','THE RECONNECTION','THE TRANSFORMATION','THE RETURN'];

// Human Archive chamber state and GitHub-backed persistence.
let chamberRecordId=null;
let releaseActiveChamberLocalMedia=()=>{};
let archiveAdmin=false,archiveUserId=null,archiveAuthBound=false,archiveWriteReady=true,archivePublicHeadSha=null;
let standaloneTransmissionRecordsPromise=null;
let favoriteRecordIds=new Set(),favoriteSaveError=false,recordStructureOverrides=new Map(),privateMediaUrlToPath=new Map();
let mediaHashByPath=new Map();
let recordChamber=null,recordChamberReturnFocus=null;

const clean=value=>String(value??'').normalize('NFKC').toLocaleLowerCase().trim();
function searchableBody(record){
 const source=String(record.content_html||'');
 if(record._searchBodySource!==source){
  const parsed=new DOMParser().parseFromString(source,'text/html');
  record._searchBodySource=source;
  record._searchBodyText=parsed.body.textContent||'';
 }
 return record._searchBodyText||'';
}
function slugifyArchiveTitle(value){
 const transliteration={'ß':'ss','ẞ':'ss','æ':'ae','Æ':'ae','œ':'oe','Œ':'oe','ø':'o','Ø':'o','ł':'l','Ł':'l','đ':'d','Đ':'d','ð':'d','Ð':'d','þ':'th','Þ':'th'};
 return String(value||'').replace(/[ßẞæÆœŒøØłŁđĐðÐþÞ]/g,char=>transliteration[char]||char)
  .normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase()
  .replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
}
function assignArchiveSlugs(items){
 const used=new Set();
 return items.map(record=>{
  const base=slugifyArchiveTitle(record.title)||('record-'+record.id);
  let slug=base,suffix=2;
  while(used.has(slug)){slug=base+'-'+suffix;suffix++;}
  used.add(slug);
  const dateParts=String(record.date||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const identifier=dateParts?'HA-'+dateParts[1]+'-'+dateParts[2]+dateParts[3]+'-'+slug:'HA-'+record.year+'-'+slug;
  return {...record,slug,archiveIdentifier:identifier};
 });
}


function isWordPressHost(host){
 host=String(host||'').toLowerCase();
 return host==='emanuelstefancu.com'||host==='www.emanuelstefancu.com'||host==='emanuelstefancu.wordpress.com'||host.endsWith('.wordpress.com')||host.endsWith('.wp.com');
}
function urlKey(raw){
 try{
  const url=new URL(String(raw||''),document.baseURI);
  const host=url.hostname.toLowerCase();
  return (isWordPressHost(host)?'wp:':host+':')+url.pathname;
 }catch{return '';}
}
function localMediaUrl(item){
 const storage=String(item?.storage||'');
 const storedPath=String(item?.local_path||item?.storage_path||item?.path||'');
  if((storage==='github-public'||storage==='github-transmission')&&storedPath.startsWith('media/'))return archiveSiteBasePath+'/'+storedPath.split('/').map(encodeURIComponent).join('/');
 if(storage==='github-private'&&String(item?.url||'').startsWith('blob:'))return item.url;
  if(storage==='github-release'&&/^https:\/\/github\.com\/iYakuza\/landing-page\/releases\/download\/human-archive-media\/[a-zA-Z0-9._-]+$/i.test(String(item?.url||'')))return item.url;
 const recordId=(item?.post_ids||[]).map(value=>String(value).trim()).find(value=>/^[0-9]+$/.test(value));
 const filename=storedPath.split('/').pop();
 if(!recordId||!filename)return '';
  return archiveSiteBasePath+'/media/human-archive/HA-'+recordId.padStart(4,'0')+'/'+encodeURIComponent(filename);
}
function getMedia(raw){return mediaMap.get(urlKey(raw))||null;}
function isPrivateDraftBlobUrl(raw){const value=String(raw||'');return value.startsWith('blob:')&&privateMediaUrlToPath.has(value);}
function isKnownPrivateDraftMediaPath(raw){
 const value=String(raw||'');
 return value.startsWith('cms-data/v1/media/drafts/')&&[...privateMediaUrlToPath.values()].includes(value);
}
function privateDraftBlobUrlForPath(raw){
 const value=String(raw||'');
 for(const [url,path] of privateMediaUrlToPath)if(path===value)return url;
 return '';
}
function resolvePrivateDraftMediaUrl(raw){
 const value=String(raw||'');
 if(isPrivateDraftBlobUrl(value))return value;
 if(isKnownPrivateDraftMediaPath(value))return privateDraftBlobUrlForPath(value);
 return '';
}
function serializePrivateDraftMediaReferences(value){
 let output=String(value||'');
 for(const [url,path] of privateMediaUrlToPath)output=output.split(url).join(path);
 return output;
}
function markUsed(item,used){
 if(!item||!used)return;
 used.add(String(item.id));
 const path=String(item.local_path||item.storage_path||item.path||'');
 if(path)used.add('path:'+path);
}
function archiveMediaMimeType(item,typeHint=''){
 const declared=String(item?.mime_type||'').trim().toLowerCase();
 if(declared&&!declared.endsWith('/unknown')&&declared!=='application/octet-stream')return declared;
 const source=String(item?.path||item?.local_path||item?.storage_path||item?.src||item?.url||item?.source_url||item?.name||'').split(/[?#]/,1)[0];
 const extension=(source.match(/\.([a-z0-9]+)$/i)||[])[1]?.toLowerCase()||'';
 const byExtension={
  jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',avif:'image/avif',svg:'image/svg+xml',
  mp3:'audio/mpeg',m4a:'audio/mp4',m4b:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg',oga:'audio/ogg',opus:'audio/ogg',flac:'audio/flac',weba:'audio/webm',
  mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm',mov:'video/quicktime',ogv:'video/ogg'
 };
 if(byExtension[extension])return byExtension[extension];
 if(declared)return declared;
 const type=String(item?.type||typeHint||'').trim().toLowerCase();
 return ['image','audio','video'].includes(type)?type+'/unknown':'application/octet-stream';
}
function appendMissing(parent,label){
 const notice=document.createElement('span');
 notice.className='ha-media-unavailable';
 notice.textContent=label||'Media file is not present in the recovered collection.';
 parent.append(notice);
}
function safeExternalUrl(raw,allowedHosts){
 try{
  const url=new URL(String(raw||''),document.baseURI);
  if(url.protocol!=='https:'||!url.hostname||url.username||url.password||!allowedHosts.has(url.hostname.toLowerCase()))return null;
  return url.href;
 }catch{return null;}
}
function safeArchiveMediaUrl(raw,allowedHosts){
 const rawValue=String(raw||'').trim();
 const privateDraftUrl=resolvePrivateDraftMediaUrl(rawValue);
 if(privateDraftUrl)return privateDraftUrl;
 if(/^media\//.test(rawValue)&&!rawValue.split('/').some(part=>part==='..')&&!rawValue.includes('?')&&!rawValue.includes('#')&&!rawValue.includes(String.fromCharCode(92))){
  return new URL(archiveSiteBasePath+'/'+rawValue.split('/').map(encodeURIComponent).join('/'),window.location.origin).href;
 }
  if(/^https:\/\/github\.com\/iYakuza\/landing-page\/releases\/download\/human-archive-media\/[a-zA-Z0-9._-]+$/i.test(rawValue))return rawValue;
 const remote=safeExternalUrl(rawValue,new Set(allowedHosts||[]));
 if(remote)return remote;
try{
  const url=new URL(rawValue,document.baseURI);
  if(url.protocol==='https:'&&url.origin===window.location.origin&&
    (url.pathname.startsWith(archiveSiteBasePath+'/media/')||url.pathname.startsWith('/landing-page/media/')))return url.href;
 }catch{}
 return null;
}
function mediaTitle(item,record){
 return String(item.title||record.title||'Archive media').replace(/&nbsp;/g,' ').trim();
}
function ensureImageViewer(){
 if(imageViewer)return;
 imageViewer=document.createElement('dialog');imageViewer.className='ha-image-viewer';imageViewer.setAttribute('aria-label','Archive image viewer');
 const panel=document.createElement('div');panel.className='ha-image-viewer-panel';
 const toolbar=document.createElement('div');toolbar.className='ha-image-viewer-toolbar';
 imageViewerCaption=document.createElement('span');imageViewerCaption.className='ha-image-viewer-caption';
 imageViewerZoom=document.createElement('button');imageViewerZoom.type='button';imageViewerZoom.className='ha-image-viewer-control';imageViewerZoom.textContent='VIEW ORIGINAL SIZE';
 imageViewerOriginal=document.createElement('a');imageViewerOriginal.className='ha-image-viewer-control';imageViewerOriginal.target='_blank';imageViewerOriginal.rel='noopener noreferrer';imageViewerOriginal.textContent='OPEN ORIGINAL FILE ↗';
 imageViewerClose=document.createElement('button');imageViewerClose.type='button';imageViewerClose.className='ha-image-viewer-control ha-image-viewer-close';imageViewerClose.textContent='CLOSE ✕';imageViewerClose.addEventListener('click',()=>imageViewer.close());
 toolbar.append(imageViewerCaption,imageViewerZoom,imageViewerOriginal,imageViewerClose);
 const stage=document.createElement('div');stage.className='ha-image-viewer-stage';
 imageViewerImage=document.createElement('img');imageViewerImage.className='ha-image-viewer-image';imageViewerImage.alt='';imageViewerImage.addEventListener('click',()=>setImageViewerZoom(!imageViewer.classList.contains('is-zoomed')));
 stage.append(imageViewerImage);panel.append(toolbar,stage);imageViewer.append(panel);document.body.append(imageViewer);
 imageViewerZoom.addEventListener('click',()=>setImageViewerZoom(!imageViewer.classList.contains('is-zoomed')));
 imageViewer.addEventListener('click',event=>{if(event.target===imageViewer)imageViewer.close();});
 imageViewer.addEventListener('close',()=>setImageViewerZoom(false));
}
function setImageViewerZoom(zoomed){
 if(!imageViewer)return;
 imageViewer.classList.toggle('is-zoomed',Boolean(zoomed));
 if(imageViewerZoom)imageViewerZoom.textContent=zoomed?'FIT TO SCREEN':'VIEW ORIGINAL SIZE';
}
function openImageSourceViewer(src,label,alt){
 ensureImageViewer();
 imageViewerCaption.textContent=label;
 imageViewerImage.src=src;imageViewerImage.alt=alt||label;
 imageViewerOriginal.href=src;
 setImageViewerZoom(false);
 imageViewer.showModal();
 imageViewerClose.focus();
}
function openImageViewer(item,record){
 const label=mediaTitle(item,record);
 openImageSourceViewer(localMediaUrl(item),label,item.alt_text||label);
}
function bindEgoPortraitViewer(){
 const portraitWrap=document.querySelector('.ha-ego-portrait-wrap');
 const portrait=portraitWrap?.querySelector('.ha-ego-portrait');
 if(!portraitWrap||!portrait)return;
 const open=()=>openImageSourceViewer(portrait.currentSrc||portrait.src,'EGO // MEMORIAL NODE 001',portrait.alt);
 portraitWrap.addEventListener('click',open);
 portraitWrap.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}
 });
}
function openRelatedRecord(record){
 search.value=record.title;year.value='';category.value='';
 (record.categories||[]).forEach(name=>expandedCategories.add(name));
 render();
 const target=document.getElementById('ha-record-'+record.id);
 if(target){
  const control=target.previousElementSibling;
  if(control?.classList.contains('ha-entry'))control.click();
  else target.hidden=false;
  target.scrollIntoView({behavior:'smooth',block:'center'});
 }
}
function makeRelatedRecordButton(record,label){
 const button=document.createElement('button');button.type='button';button.className='ha-related-record-link';
 button.textContent=label||'OPEN RELATED LOCAL RECORD — '+record.title;
 button.setAttribute('aria-label','Open local archive record: '+record.title);
 button.addEventListener('click',()=>openRelatedRecord(record));
 return button;
}
function appendLocalImage(parent,item,record,used){
 const embedded=parent.tagName==='FIGURE';
 const figure=embedded?parent:document.createElement('figure');figure.classList.add('ha-local-media','ha-local-image');
 const img=document.createElement('img');img.src=localMediaUrl(item);img.alt=item.alt_text||mediaTitle(item,record);img.loading='lazy';img.decoding='async';
 const open=document.createElement('button');open.type='button';open.className='ha-image-open';open.setAttribute('aria-label','Open image full screen: '+mediaTitle(item,record));open.title='Open image full screen';open.append(img);
 open.addEventListener('click',()=>openImageViewer(item,record));
 figure.append(open);
 const caption=item.alt_text||mediaTitle(item,record);
 if(caption&&!embedded){const figcaption=document.createElement('figcaption');figcaption.textContent=caption;figure.append(figcaption);}
 if(!embedded)parent.append(figure);markUsed(item,used);
}
function appendLocalAudio(parent,item,record,used){
 const embedded=parent.tagName==='FIGURE';
 const figure=embedded?parent:document.createElement('figure');figure.classList.add('ha-local-media','ha-local-audio');
 if(!embedded){const title=document.createElement('figcaption');title.textContent=mediaTitle(item,record);figure.append(title);}
 const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src=localMediaUrl(item);audio.setAttribute('aria-label','Audio: '+mediaTitle(item,record));figure.append(audio);
 if(!embedded)parent.append(figure);markUsed(item,used);
}
function appendLocalVideo(parent,item,record,used){
 const embedded=parent.tagName==='FIGURE';
 const figure=embedded?parent:document.createElement('figure');figure.classList.add('ha-local-media','ha-local-video');
 const video=document.createElement('video');video.controls=true;video.preload='none';video.playsInline=true;video.src=localMediaUrl(item);video.setAttribute('aria-label','Video: '+mediaTitle(item,record));figure.append(video);
 if(!embedded){const title=document.createElement('figcaption');title.textContent=mediaTitle(item,record);figure.append(title);parent.append(figure);}
 markUsed(item,used);
}
function appendMediaLink(parent,item,record,used){
 const link=document.createElement('a');link.className='ha-local-media-link';link.href=localMediaUrl(item);link.target='_blank';link.rel='noopener noreferrer';link.textContent='OPEN FILE — '+mediaTitle(item,record);parent.append(link);markUsed(item,used);
}
function parseSanitizedHTML(source){
 const purifier=window.DOMPurify;
 const body=document.createElement('div');
 if(!purifier||typeof purifier.sanitize!=='function'){
  console.error('Human Archive HTML sanitizer is unavailable; refusing to render untrusted markup.');
  return {body};
 }
 const fragment=purifier.sanitize(String(source??''),{
  RETURN_DOM_FRAGMENT:true,
  // Keep iframes inert until the renderer recreates them from the provider allowlist.
  ADD_TAGS:['iframe']
 });
 if(!fragment||fragment.nodeType!==Node.DOCUMENT_FRAGMENT_NODE){
  console.error('Human Archive HTML sanitizer returned an invalid fragment.');
  return {body};
 }
 body.append(fragment);
 return {body};
}
function appendMarkdownInline(parent,source,copySafeNode){
 const pattern=/!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\x60([^\x60]+)\x60|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\*([^*\n]+)\*|_([^_\n]+)_/g;
 const text=String(source??'');
 let cursor=0,match;
 while((match=pattern.exec(text))){
  if(match.index>cursor)parent.append(document.createTextNode(text.slice(cursor,match.index)));
  if(match[1]!==undefined){
   const image=document.createElement('img');
   image.setAttribute('src',match[2]);image.setAttribute('alt',match[1]);
   copySafeNode(image,parent);
  }else if(match[3]!==undefined){
   const link=document.createElement('a');link.setAttribute('href',match[4]);
   appendMarkdownInline(link,match[3],copySafeNode);
   copySafeNode(link,parent);
  }else{
   const tag=match[5]!==undefined?'code':(match[6]!==undefined||match[7]!==undefined?'strong':(match[8]!==undefined?'del':'em'));
   const inline=document.createElement(tag);
   inline.textContent=match[5]??match[6]??match[7]??match[8]??match[9]??match[10]??'';
   parent.append(inline);
  }
  cursor=pattern.lastIndex;
 }
 if(cursor<text.length)parent.append(document.createTextNode(text.slice(cursor)));
}

function appendMarkdownBlock(parent,source,copySafeNode,textColor=''){
 const wrapper=document.createElement('div');wrapper.className='ha-markdown-rendered';
 const safeTextColor=String(textColor||'').trim();
 if(/^#[0-9a-f]{6}$/i.test(safeTextColor))wrapper.style.color=safeTextColor;
 const lines=String(source??'').replace(/\r\n?/g,'\n').split('\n');
 let paragraph=[],quote=[],listType='',listItems=[];
 const appendLines=(element,items)=>{
  items.forEach((line,index)=>{
   if(index)element.append(document.createElement('br'));
   appendMarkdownInline(element,line,copySafeNode);
  });
 };
 const flushParagraph=()=>{
  if(!paragraph.length)return;
  const p=document.createElement('p');appendLines(p,paragraph);wrapper.append(p);paragraph=[];
 };
 const flushQuote=()=>{
  if(!quote.length)return;
  const blockquote=document.createElement('blockquote'),p=document.createElement('p');
  appendLines(p,quote);blockquote.append(p);wrapper.append(blockquote);quote=[];
 };
 const flushList=()=>{
  if(!listType)return;
  const list=document.createElement(listType);
  listItems.forEach(value=>{const li=document.createElement('li');appendMarkdownInline(li,value,copySafeNode);list.append(li);});
  wrapper.append(list);listType='';listItems=[];
 };
 const flushAll=()=>{flushParagraph();flushQuote();flushList();};
 const cells=line=>line.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(cell=>cell.trim());
 const tableRule=line=>line.includes('|')&&/^[\s|:-]+$/.test(line)&&line.includes('-');

 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  if(/^ {0,3}\x60\x60\x60/.test(line)){
   flushAll();const codeLines=[];i++;
   while(i<lines.length&&!/^ {0,3}\x60\x60\x60/.test(lines[i])){codeLines.push(lines[i]);i++;}
   const pre=document.createElement('pre'),code=document.createElement('code');
   code.textContent=codeLines.join('\n');pre.append(code);wrapper.append(pre);continue;
  }
  if(line.includes('|')&&i+1<lines.length&&tableRule(lines[i+1])){
   flushAll();
   const headers=cells(line),rows=[];i+=2;
   while(i<lines.length&&lines[i].includes('|')&&lines[i].trim()){rows.push(cells(lines[i]));i++;}
   i--;
   const table=document.createElement('table'),thead=document.createElement('thead'),headerRow=document.createElement('tr');
   headers.forEach(value=>{const th=document.createElement('th');appendMarkdownInline(th,value,copySafeNode);headerRow.append(th);});
   thead.append(headerRow);table.append(thead);
   const tbody=document.createElement('tbody');
   rows.forEach(row=>{const tr=document.createElement('tr');headers.forEach((_value,index)=>{const td=document.createElement('td');appendMarkdownInline(td,row[index]||'',copySafeNode);tr.append(td);});tbody.append(tr);});
   table.append(tbody);wrapper.append(table);continue;
  }
  if(!line.trim()){flushAll();continue;}
  const heading=line.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
  if(heading){
   flushAll();const h=document.createElement('h'+Math.min(4,heading[1].length));
   appendMarkdownInline(h,heading[2],copySafeNode);wrapper.append(h);continue;
  }
  if(/^ {0,3}(-{3,}|_{3,}|\*{3,})\s*$/.test(line)){flushAll();wrapper.append(document.createElement('hr'));continue;}
  const quoteMatch=line.match(/^ {0,3}>\s?(.*)$/);
  if(quoteMatch){flushParagraph();flushList();quote.push(quoteMatch[1]);continue;}
  const listMatch=line.match(/^\s*(?:([-+*])|(\d+)[.)])\s+(.+)$/);
  if(listMatch){
   flushParagraph();flushQuote();
   const nextType=listMatch[2]?'ol':'ul';
   if(listType&&listType!==nextType)flushList();
   listType=nextType;listItems.push(listMatch[3]);continue;
  }
  flushQuote();flushList();paragraph.push(line);
 }
 flushAll();
 if(wrapper.childNodes.length)parent.append(wrapper);
}

function appendSafeContent(container,source,record,used){
 // DOMPurify removes transient blob: URLs. Serialize only verified private
 // draft blobs first, then resolve them back to their session URLs below.
 const doc=parseSanitizedHTML(serializePrivateDraftMediaReferences(String(source??'')));
 const allowed=new Set(['P','BR','STRONG','B','EM','I','U','S','STRIKE','DEL','H1','H2','H3','H4','UL','OL','LI','BLOCKQUOTE','HR','PRE','CODE','A','FIGURE','FIGCAPTION','DIV','SECTION','ASIDE','DETAILS','SUMMARY','SPAN','SMALL','SUP','SUB','TABLE','THEAD','TBODY','TR','TH','TD','NAV','ARTICLE','MARK']);
 const blocked=new Set(['SCRIPT','STYLE','OBJECT','EMBED','SVG','MATH','FORM','INPUT','BUTTON','TEXTAREA','SELECT','OPTION','LINK','META']);
 const iframeHosts=new Set(['www.youtube.com','www.youtube-nocookie.com','open.spotify.com','w.soundcloud.com','player.vimeo.com','www.dailymotion.com','www.loom.com','www.udio.com']);
 const layoutClasses=new Set(['suno-post-layout','suno-text-column','suno-lyrics','suno-notes','suno-style-prompt','suno-learned','suno-chatgpt-learned','suno-label','plain-post-layout','plain-copy','plain-response','ha-pullquote','ha-verse','ha-button-block','ha-more-block','ha-markdown-source','ha-code-block','ha-html-source','ha-buttons','ha-button','ha-columns','ha-group','ha-row','ha-stack','ha-grid','ha-spacer','ha-social-icons','ha-icon-block','ha-timeline','ha-tabs','ha-callout','ha-card','ha-media-text','ha-image-compare','ha-gallery','ha-slideshow','ha-tiled-gallery','ha-cover','ha-embed','ha-embed-youtube','ha-embed-spotify','ha-embed-soundcloud','ha-embed-card','ha-embed-link','ha-file-block','ha-audio-block','ha-podcast','ha-playlist','ha-page-break','wp-block-pullquote','wp-block-verse']);
 function copy(node,parent){
  if(node.nodeType===Node.TEXT_NODE){parent.append(document.createTextNode(node.nodeValue||''));return;}
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  const tag=node.tagName;
  if(blocked.has(tag))return;
  const blockName=String(node.getAttribute('data-ha-block-name')||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,80);
  if(blockName&&!node.classList?.contains('ha-columns')){
   const wrapper=makeChamberNode('div','ha-chamber-saved-block');
   wrapper.append(makeChamberNode('div','ha-chamber-saved-block-name',blockName));
   const content=node.cloneNode(true);content.removeAttribute('data-ha-block-name');
   copy(content,wrapper);parent.append(wrapper);return;
  }
  if(tag==='IMG'){
   const raw=node.getAttribute('src')||node.getAttribute('data-src')||'';
   const item=getMedia(raw);
   if(item&&mediaReady){appendLocalImage(parent,item,record,used);}
   else{
    const privateDraftUrl=resolvePrivateDraftMediaUrl(raw);
    const src=privateDraftUrl||safeArchiveMediaUrl(raw,new Set());
    let valid=Boolean(src);
    if(valid){
     if(privateDraftUrl)valid=true;
     else if(String(src).startsWith('blob:'))valid=false;
     else{
      const url=new URL(src);
      if(url.origin===window.location.origin)valid=(url.pathname.startsWith('/landing-page/'));
      else valid=url.pathname.includes('/wp-content/uploads/');
     }
    }
    if(valid){const image=document.createElement('img');image.src=src;image.alt=node.getAttribute('alt')||record.title;image.loading='lazy';image.style.maxWidth='100%';image.style.height='auto';parent.append(image);}
    else appendMissing(parent,'Image not yet available in the recovered media collection.');
   }
   return;
  }
  if(tag==='AUDIO'||tag==='VIDEO'){
   const raw=node.getAttribute('src')||'';
   const item=getMedia(raw);
   if(item&&mediaReady){if(tag==='AUDIO')appendLocalAudio(parent,item,record,used);else appendLocalVideo(parent,item,record,used);return;}
   // Private draft blobs are trusted only while mapped to a verified path in this
   // draft's private repository. The local-origin check below intentionally rejects
   // arbitrary external/blob sources, but must not reject those mapped upload blobs.
   const privateDraftUrl=resolvePrivateDraftMediaUrl(raw);
   const src=privateDraftUrl||safeArchiveMediaUrl(raw,new Set());
   const valid=Boolean(privateDraftUrl)||(Boolean(src)&&(()=>{const url=new URL(src);return (url.origin===window.location.origin&&url.pathname.startsWith('/landing-page/'))||/^https:\/\/github\.com\/iYakuza\/landing-page\/releases\/download\/human-archive-media\//i.test(src);})());
   const mediaNode=document.createElement(tag.toLowerCase());mediaNode.controls=true;mediaNode.preload='none';
   if(valid)mediaNode.src=src;
   if(tag==='VIDEO')mediaNode.playsInline=true;
   node.childNodes.forEach(child=>copy(child,mediaNode));
   if(valid||mediaNode.childNodes.length){parent.append(mediaNode);return;}
   appendMissing(parent,'Audio/video file not yet available in the recovered media collection.');return;
  }
  if(tag==='SOURCE'){
   const raw=node.getAttribute('src')||'';
   const item=getMedia(raw);
   const privateDraftUrl=resolvePrivateDraftMediaUrl(raw);
   if((privateDraftUrl||(item&&mediaReady))&&(parent.tagName==='AUDIO'||parent.tagName==='VIDEO')){
    const source=document.createElement('source');
    source.src=privateDraftUrl||localMediaUrl(item);
    const mime=String(item?.mime_type||node.getAttribute('type')||'').trim();
    if(mime)source.type=mime;
    parent.append(source);
    if(item)markUsed(item,used);
   }
   return;
  }
  if(tag==='PRE'&&node.classList?.contains('ha-code-block')){
   const pre=document.createElement('pre');
   pre.className='ha-code-block';
   const code=document.createElement('code');
   // Keep the source text and line breaks unchanged; only wrap standalone
   // bracketed section labels so they can be styled more quietly.
   String(node.textContent||'').split(/(\r\n|\n|\r)/).forEach(part=>{
    if(part==='\r\n'||part==='\n'||part==='\r'){
     code.append(document.createTextNode(part));
    }else if(/^\s*\[[^\]\r\n]+\]\s*$/.test(part)){
     const label=document.createElement('span');
     label.className='ha-code-block-section';
     label.textContent=part;
     code.append(label);
    }else{
     code.append(document.createTextNode(part));
    }
   });
   pre.append(code);
   parent.append(pre);
   return;
  }
  if(tag==='PRE'&&node.classList?.contains('ha-markdown-source')){
    const textColor=String(node.getAttribute('data-ha-text-color')||'').trim();
    appendMarkdownBlock(parent,node.textContent||'',copy,textColor);
    return;
   }
   if(tag==='IFRAME'){
   try{
    const original=new URL(node.getAttribute('src')||'',document.baseURI);
    const sourceHost=original.hostname.toLowerCase();
    if(isWordPressHost(sourceHost)){
     original.pathname=original.pathname.replace(/\/embed\/?$/,'/');
     const related=records.find(item=>urlKey(item.url)===urlKey(original.href));
     if(related){parent.append(makeRelatedRecordButton(related));return;}
     appendMissing(parent,'The original WordPress embed is not available as a local archive record.');return;
    }
   }catch{}
   const src=safeExternalUrl(node.getAttribute('src'),iframeHosts);
   if(!src){appendMissing(parent,'This embedded media provider is not on the archive allowlist.');return;}
   const embedUrl=new URL(src);
   if(embedUrl.hostname==='www.udio.com'&&!/^\/embed\/[A-Za-z0-9_-]+\/?$/.test(embedUrl.pathname)){appendMissing(parent,'Only official Udio embed URLs are allowed in the archive.');return;}
   const frame=document.createElement('iframe');frame.src=src;frame.title=node.getAttribute('title')||('Embedded media in '+record.title);
   frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allow=embedUrl.hostname==='www.udio.com'?'encrypted-media':'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
   frame.allowFullscreen=true;frame.className='ha-archive-embed';parent.append(frame);return;
  }
  if(!allowed.has(tag)){node.childNodes.forEach(child=>copy(child,parent));return;}
  const el=document.createElement(tag.toLowerCase());
  if(tag==='A'){
   const href=node.getAttribute('href')||'';
   const media=getMedia(href);
   if(media&&mediaReady){el.href=localMediaUrl(media);el.target='_blank';el.rel='noopener noreferrer';markUsed(media,used);}
   else{
    try{
     const url=new URL(href,document.baseURI);
     if(isWordPressHost(url.hostname)){
      const related=records.find(item=>urlKey(item.url)===urlKey(url.href));
      if(related){
       const button=makeRelatedRecordButton(related,'');
       node.childNodes.forEach(child=>copy(child,button));
       if(!button.textContent.trim())button.textContent=related.title;
       parent.append(button);
      }else node.childNodes.forEach(child=>copy(child,parent));
      return;
     }
     if(url.protocol==='https:'&&url.hostname&&!url.username&&!url.password){el.href=url.href;el.target='_blank';el.rel='noopener noreferrer';}
    }catch{}
   }
  }
  if(tag==='TD'||tag==='TH'){const span=node.getAttribute('colspan');if(span&&/^\d{1,2}$/.test(span))el.colSpan=Number(span);}
  if(node.hasAttribute('class')){const classes=(node.getAttribute('class')||'').split(/\s+/).filter(name=>layoutClasses.has(name));if(classes.length)el.className=classes.join(' ');}
  const alignment=(node.style?.textAlign||'').toLowerCase();
  if(['left','center','right','justify'].includes(alignment))el.style.textAlign=alignment;
  node.childNodes.forEach(child=>copy(child,el));parent.append(el);
 }
 doc.body.childNodes.forEach(node=>copy(node,container));
}
function makeAttachmentGallery(record,used){
 const remaining=mediaItems.filter(item=>{
  if(!(item.post_ids||[]).some(id=>String(id)===String(record.id)))return false;
  const path=String(item.local_path||item.storage_path||item.path||'');
  return !used.has(String(item.id))&&(!path||!used.has('path:'+path));
 });
 if(!remaining.length)return null;
 const section=document.createElement('section');section.className='ha-attachment-gallery';
 const heading=document.createElement('h4');heading.textContent='ATTACHED MEDIA // '+String(remaining.length).padStart(2,'0')+' FILES';section.append(heading);
 const grid=document.createElement('div');grid.className='ha-attachment-grid';
 remaining.forEach(item=>{
  if(item.mime_type.startsWith('image/'))appendLocalImage(grid,item,record,used);
  else if(item.mime_type.startsWith('audio/'))appendLocalAudio(grid,item,record,used);
  else if(item.mime_type.startsWith('video/'))appendLocalVideo(grid,item,record,used);
  else appendMediaLink(grid,item,record,used);
 });
 section.append(grid);return section;
}

function syncFavoriteControls(){
 document.querySelectorAll('[data-ha-favorite-id]').forEach(button=>{
  const id=String(button.dataset.haFavoriteId||''),isFavorite=favoriteRecordIds.has(id),title=records.find(record=>String(record.id)===id)?.title||'record';
  const canManageFavorites=archiveAdmin&&archiveWriteReady;
  button.hidden=!canManageFavorites;button.disabled=!canManageFavorites;button.textContent=isFavorite?'★':'☆';button.setAttribute('aria-pressed',String(isFavorite));
  button.setAttribute('aria-label',favoriteSaveError?'Saving the favourite failed. Activate to retry.':(isFavorite?'Remove '+title+' as an author favourite':'Mark '+title+' as an author favourite'));
  button.title=favoriteSaveError?'SAVE FAILED — ACTIVATE TO RETRY':(isFavorite?'REMOVE AUTHOR FAVOURITE':(canManageFavorites?'MARK AS FAVOURITE':''));
  button.classList.toggle('is-error',favoriteSaveError);button.classList.toggle('is-saved',isFavorite);
 });
 document.querySelectorAll('[data-ha-favorite-mark]').forEach(mark=>{mark.hidden=!favoriteRecordIds.has(String(mark.dataset.haFavoriteMark||''));});
}
async function loadArchiveFavorites(){
 if(!archiveAdmin||!window.VHACMSStore){favoriteRecordIds=new Set();return;}
 try{favoriteRecordIds=new Set(await window.VHACMSStore.getFavorites());}
 catch(error){console.warn('Private Human Archive favourites could not be loaded:',error);}
}

async function loadRecordStructureOverrides(){
 // The canonical Human Archive JSON already contains the complete editor_structures array.
 // The standalone editor launcher also needs to hydrate it when no archive index has run.
 if(recordStructureOverrides.size)return recordStructureOverrides;
 const collection=await fetchArchiveJson('../content/human-archive.json',true);
 if(!collection||!Array.isArray(collection.editor_structures))throw new Error('The canonical Human Archive editor structures are unavailable.');
 recordStructureOverrides=new Map(collection.editor_structures.map(item=>[String(item.record_id),item]));
 return recordStructureOverrides;
}

function shouldHydratePrivateDraftMedia(draft){
 const params=new URLSearchParams(window.location.search);
 const requestedRecordId=params.get('record');
 const requestedSlug=params.get('slug');
 if(!requestedRecordId&&!requestedSlug)return false;
 return Boolean(
  (requestedRecordId&&String(draft?.record_id)===requestedRecordId)||
  (requestedSlug&&String(draft?.metadata?.slug||'')===requestedSlug)
 );
}

async function hydratePrivateDraftMediaForRecord(record){
 if(!record?.draft_id||record._privateMediaHydrated)return;
 if(record._privateMediaHydrationPromise)return record._privateMediaHydrationPromise;
 record._privateMediaHydrationPromise=(async()=>{
  const draft=record._draftData||await window.VHACMSStore.getDraft(record.draft_id);
  if(!draft)throw new Error('The private draft for this archive record could not be found.');
  const commitSha=draft._repoCommitSha||record._repoCommitSha;
  const privateAssets=await window.VHACMSStore.getDraftMediaFiles(record.draft_id,commitSha);
  const urlByPath=new Map(privateAssets.map(asset=>[asset.path,asset.url]));
  privateAssets.forEach(asset=>privateMediaUrlToPath.set(asset.url,asset.path));
  const hydrate=item=>{
   if(!item||typeof item!=='object')return item;
   const path=String(item.path||'');
   const url=urlByPath.get(path)||item.url||path;
   return {...item,url,src:url,storage:item.storage||'github-private'};
  };
  const draftContent=draft.content||{};
  const body=String(draftContent.transmission_body||'').replace(/cms-data\/v1\/media\/drafts\/[^\s"'<>)]*/g,match=>urlByPath.get(match)||match);
  const blocks=(draftContent.blocks||[]).map(block=>({...block,html:String(block.html||'').replace(/cms-data\/v1\/media\/drafts\/[^\s"'<>)]*/g,match=>urlByPath.get(match)||match)}));
  const structure={
   record_id:Number(record.id),transmission_body:body,
   prompt_style:draftContent.prompt_style||'',lyrics_style:draftContent.lyrics_style||'',output_text:draftContent.output_text||'',
   output_media:Object.fromEntries(['image','audio','video'].map(kind=>[kind,(draftContent.output_media?.[kind]||[]).map(hydrate)])),
   blocks,updated_at:draft.updated_at
  };
  recordStructureOverrides.set(String(record.id),structure);
  record.content_html=body;
  record.media_items=(draftContent.media_items||[]).map(hydrate);
  record.media_items.forEach(item=>{
   if(!item.url)return;
   const mapped={...item,post_ids:[Number(record.id)],storage:'github-private'};
   mediaItems.push(mapped);
   mediaMap.set(urlKey(item.url),mapped);
  });
  record._privateMediaHydrated=true;
 })();
 try{return await record._privateMediaHydrationPromise;}
 finally{delete record._privateMediaHydrationPromise;}
}

async function hydrateArchiveCardContent(record,content){
 if(content.dataset.hydrated==='true')return;
 content.dataset.hydrating='true';
 content.replaceChildren(makeChamberNode('p','ha-entry-loading','LOADING RECORD CONTENT…'));
 let privateMediaError=null;
 try{await hydratePrivateDraftMediaForRecord(record);}
 catch(error){privateMediaError=error;console.warn('Private draft media could not be hydrated for archive card '+record.id,error);}
 const body=document.createElement('div');body.className='ha-entry-body';
 const used=new Set();
 appendSafeContent(body,record.content_html||'',record,used);
 if(!body.childNodes.length){
  const message=document.createElement('p');message.textContent='No local text was captured for this entry.';body.append(message);
 }
 const children=[body];
 if(privateMediaError)children.push(makeChamberNode('p','ha-media-unavailable','PRIVATE MEDIA COULD NOT BE LOADED. TEXT REMAINS AVAILABLE.'));
 const gallery=makeAttachmentGallery(record,used);
 if(gallery)children.push(gallery);
 const source=safeExternalUrl(record.url,new Set(['emanuelstefancu.wordpress.com']));
 if(source){
  const original=makeChamberNode('a','ha-chamber-source ha-record-source','OPEN ORIGINAL SOURCE ↗');
  original.href=source;original.target='_blank';original.rel='noopener noreferrer';children.push(original);
 }
 content.replaceChildren(...children);
 content.dataset.hydrated='true';
 delete content.dataset.hydrating;
}

function syncPublishedTransmissionMedia(record,post,makePublicUrl){
 const recordId=Number(record.id);
 const previousIds=new Set(mediaItems.filter(item=>item.storage==='github-transmission'&&(item.post_ids||[]).some(id=>String(id)===String(recordId))).map(item=>String(item.id)));
 mediaItems=mediaItems.filter(item=>!previousIds.has(String(item.id)));
 for(const [key,item] of mediaMap){if(previousIds.has(String(item.id)))mediaMap.delete(key);}
 for(const [id,items] of mediaByPost){
  const remaining=items.filter(item=>!previousIds.has(String(item.id)));
  if(remaining.length)mediaByPost.set(id,remaining);else mediaByPost.delete(id);
 }
 const sourceItems=Array.isArray(post.media_items)?post.media_items:(post.media_url?[{url:post.media_url,path:post.media_path,type:post.media_type||'audio',name:post.title}]:[]);
 const indexed=sourceItems.filter(item=>item&&item.status!=='pending_recovery'&&typeof(item.src||item.url)==='string'&&['image','audio','video'].includes(item.type)).map((item,index)=>{
  const relative=String(item.src||item.url||item.path||'');
  const storedPath=String(item.path||item.src||item.url||'').replace(/^\/+/, '');
  const publicUrl=/^https?:\/\//i.test(relative)?relative:makePublicUrl(relative);
  return {id:'transmission-'+post.id+'-'+index,title:item.name||post.title,alt_text:item.name||post.title,
   mime_type:archiveMediaMimeType(item,item.type),storage_path:storedPath,path:storedPath,
   source_url:item.source_url||publicUrl,url:publicUrl,type:item.type,status:item.status||'available',
   storage:'github-transmission',post_ids:[recordId]};
 });
 record.media_items=indexed.map(item=>({...item,storage:'github-public'}));
 mediaItems.push(...indexed);
 indexed.forEach(item=>{
  [item.url,item.source_url,...(item.aliases||[])].map(urlKey).filter(Boolean).forEach(key=>mediaMap.set(key,item));
 });
 if(indexed.length)mediaByPost.set(recordId,indexed);
}
async function loadTransmissionRecords(){
 const collection=await fetchArchiveJson('../content/transmissions.json',true);
 if(!collection||!Array.isArray(collection.records))throw new Error('The canonical Transmissions collection is unavailable.');
 records=records.filter(record=>record.source_type!=='transmission');
 mediaItems=mediaItems.filter(item=>item.storage!=='github-transmission');
 for(const [key,item] of mediaMap){if(item.storage==='github-transmission')mediaMap.delete(key);}
 const additions=collection.records.filter(post=>post&&post.status==='published'&&Number.isSafeInteger(Number(post.archive_record_id))&&post.slug).map(post=>{
  const id=Number(post.archive_record_id),stamp=post.published_at||post.created_at||new Date().toISOString();
  const date=String(stamp).slice(0,10),year=date.slice(0,4);
  const sourceItems=Array.isArray(post.media_items)?post.media_items:(post.media_url?[{url:post.media_url,path:post.media_path,type:post.media_type||'audio',name:post.title}]:[]);
  const attached=sourceItems.filter(item=>item&&item.status!=='pending_recovery'&&typeof(item.src||item.url)==='string'&&['image','audio','video'].includes(item.type)).map((item,index)=>{
   const relative=String(item.src||item.url||item.path||'');
   const storedPath=String(item.path||item.src||item.url||'').replace(/^\/+/, '');
   const publicUrl=/^https?:\/\//i.test(relative)?relative:(archiveSiteBasePath+'/'+relative.replace(/^\/+/, ''));
   return {id:'transmission-'+post.id+'-'+index,title:item.name||post.title,alt_text:item.name||post.title,
    mime_type:archiveMediaMimeType(item,item.type),
    storage_path:storedPath,path:storedPath,source_url:item.source_url||publicUrl,url:publicUrl,
    type:item.type,status:item.status||'available',storage:'github-transmission',post_ids:[id]};

  });
  const normalizedPostHtml=rewriteTransmissionMediaReferences(post.content_html,post.id,sourceItems);
   const postHtml=String(normalizedPostHtml||'').replace(/(["'])((?:media\/transmissions)\/[^"']+)\1/g,(match,quote,path)=>quote+archiveSiteBasePath+'/'+path.replace(/^\/+/, '')+quote);
  return {id,title:post.title,slug:post.slug,archiveIdentifier:'HA-'+year+'-'+String(id).padStart(4,'0'),year,date,url:'',categories:[post.category||'TRANSMISSIONS'],content_html:postHtml,source_type:'transmission',post_id:post.id,status:'published',excerpt:post.excerpt||'',media_items:attached,created_at:post.created_at,published_at:post.published_at,updated_at:post.updated_at,media_width:post.media_width||100,publish_to_legacy:Boolean(post.publish_to_legacy)};
 });
 additions.forEach(record=>{
  records.push(record);
  record.media_items.forEach(item=>{mediaItems.push(item);if(item.url)mediaMap.set(urlKey(item.url),item);});
  const name=record.categories[0];
  if(!categoryOrder.includes(name))categoryOrder.push(name);
  if(category&&![...category.options].some(option=>option.value===name)){const option=document.createElement('option');option.value=name;option.textContent=name;category.append(option);}
  expandedCategories.add(name);
 });
 if(archiveAdmin&&window.VHACMSStore){
  try{
   const drafts=await window.VHACMSStore.listDrafts();
   for(const draft of drafts){
    const id=Number(draft.record_id);
    if(!Number.isSafeInteger(id)||!draft.post_id)continue;
    const draftContent=draft.content||{};
    const body=String(draftContent.transmission_body||'');
    const blocks=(draftContent.blocks||[]).map(block=>({...block,html:String(block.html||'')}));
    const structure={
     record_id:id,transmission_body:body,prompt_style:draftContent.prompt_style||'',
     lyrics_style:draftContent.lyrics_style||'',output_text:draftContent.output_text||'',
     output_media:Object.fromEntries(['image','audio','video'].map(kind=>[kind,(draftContent.output_media?.[kind]||[]).map(item=>({...item,url:item.url||item.path||'',src:item.src||item.url||item.path||'',storage:item.storage||'github-private'}))])),
     blocks,updated_at:draft.updated_at
    };
    recordStructureOverrides.set(String(id),structure);
    const stamp=draft.created_at||new Date().toISOString(),date=String(stamp).slice(0,10);
    const hadPublishedRecord=records.some(item=>item.source_type==='transmission'&&item.post_id===draft.post_id);
    if(hadPublishedRecord)records=records.filter(item=>!(item.source_type==='transmission'&&item.post_id===draft.post_id));
    const record={
     id,title:draft.metadata?.title||'Untitled Transmission',slug:draft.metadata?.slug||'untitled-transmission',
     archiveIdentifier:'HA-'+date.slice(0,4)+'-'+String(id).padStart(4,'0'),year:date.slice(0,4),date,url:'',
     categories:[draft.metadata?.category||'UNASSIGNED'],content_html:body,source_type:'transmission',post_id:draft.post_id,draft_id:draft.draft_id,
     status:hadPublishedRecord?'published':'draft',excerpt:draft.metadata?.excerpt||'',
     media_items:(draftContent.media_items||[]).map(item=>({...item,url:item.url||item.path||'',src:item.src||item.url||item.path||'',storage:item.storage||'github-private'})),
     created_at:draft.created_at,updated_at:draft.updated_at,published_at:null,
     media_width:draft.metadata?.media_width||100,isDraft:true,isNew:draft.source==='new',
     _editOfPublished:hadPublishedRecord,draft_source:draft.source,_repoCommitSha:draft._repoCommitSha,publish_to_legacy:Boolean(draft.metadata?.publish_to_legacy),
     _draftData:draft,_privateMediaHydrated:false
    };
    records.push(record);
    if(shouldHydratePrivateDraftMedia(draft))await hydratePrivateDraftMediaForRecord(record);
    if(record.categories[0]&&!categoryOrder.includes(record.categories[0]))categoryOrder.push(record.categories[0]);
   }
  }catch(error){console.warn('Private Transmission drafts could not be loaded:',error);}
 }
}

async function ensureStandaloneTransmissionRecords(){
 if(hasArchiveIndex)return;
 if(!standaloneTransmissionRecordsPromise){
  standaloneTransmissionRecordsPromise=Promise.all([loadRecordStructureOverrides(),loadTransmissionRecords()])
   .catch(error=>{standaloneTransmissionRecordsPromise=null;throw error;});
 }
 await standaloneTransmissionRecordsPromise;
}
async function refreshArchiveAdmin(sessionOverride){
 if(!window.VHAGitHub){archiveAdmin=false;archiveUserId=null;return false;}
 try{
  const session=sessionOverride===undefined?await window.VHAGitHub.restoreSession():sessionOverride;
  const user=session?.user||null;
  archiveAdmin=Boolean(user&&String(user.login||'').toLowerCase()==='iyakuza');
  archiveUserId=archiveAdmin?String(user.login):null;
 }catch(error){archiveAdmin=false;archiveUserId=null;}
 return archiveAdmin;
}

const archiveGithubClientSrc='/landing-page/cms/github-client.js?v=20261120-github-cms-4';
const archiveCmsStoreSrc='/landing-page/cms/github-store.js?v=20261121-private-media-perf-5';
function hasStoredGitHubToken(){
 try{return Boolean(sessionStorage.getItem('vha.github.token.v1'));}
 catch{return false;}
}
function loadArchiveScript(src,isReady){
 if(isReady())return Promise.resolve();
 const target=new URL(src,document.baseURI).href;
 let script=[...document.scripts].find(item=>item.src===target);
 return new Promise((resolve,reject)=>{
  const loaded=()=>isReady()?resolve():reject(new Error('A Human Archive CMS dependency loaded but did not initialize: '+src));
  const failed=()=>reject(new Error('A Human Archive CMS dependency could not be loaded: '+src));
  if(script){
   script.addEventListener('load',loaded,{once:true});
   script.addEventListener('error',failed,{once:true});
   if(isReady())resolve();
   return;
  }
  script=document.createElement('script');
  script.src=src;script.async=true;
  script.addEventListener('load',loaded,{once:true});
  script.addEventListener('error',failed,{once:true});
  document.head.append(script);
 });
}
async function prepareArchiveAdmin(sessionOverride){
 if(!hasStoredGitHubToken()){
  archiveAdmin=false;archiveUserId=null;archiveWriteReady=true;favoriteRecordIds=new Set();
  return;
 }
 try{
  if(!window.VHAGitHub)await loadArchiveScript(archiveGithubClientSrc,()=>Boolean(window.VHAGitHub));
  await refreshArchiveAdmin(sessionOverride);
  if(!archiveAdmin){archiveWriteReady=true;favoriteRecordIds=new Set();return;}
  await loadArchiveScript(archiveCmsStoreSrc,()=>Boolean(window.VHACMSStore));
  archivePublicHeadSha=await window.VHAGitHub.getBranchHead('public');
  archiveWriteReady=true;
 }catch(error){
  archiveWriteReady=false;
  console.error('Human Archive CMS could not be initialized:',error);
 }
}

async function toggleArchiveFavorite(recordId,button){
 const id=String(recordId);
 if(!archiveAdmin||!archiveWriteReady||!window.VHACMSStore||!/^[0-9]+$/.test(id)||button.disabled)return;
 const wasFavorite=favoriteRecordIds.has(id);button.disabled=true;favoriteSaveError=false;
 button.title=wasFavorite?'REMOVING FAVOURITE…':'SAVING FAVOURITE…';
 try{
  await window.VHACMSStore.setFavorite(id,!wasFavorite);
  if(wasFavorite)favoriteRecordIds.delete(id);else favoriteRecordIds.add(id);
 }catch(error){console.error('Human Archive favourite could not be saved:',error);favoriteSaveError=true;}
 finally{document.querySelectorAll('[data-ha-favorite-id="'+id+'"]').forEach(control=>{control.disabled=!archiveAdmin;});syncFavoriteControls();}
}

function chamberShareUrl(record){
 if(record?.source_type==='transmission'){
  const url=new URL(archiveSiteBasePath+'/transmissions/',window.location.origin);
  url.searchParams.set('record',String(record.id));
  return url.href;
 }
 return new URL(encodeURIComponent(record.slug),archiveHomeUrl).href;
}
function makeChamberNode(tag,className,text){
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(text!==undefined&&text!==null)node.textContent=String(text);
 return node;
}
async function copyChamberLink(url,status){
 try{
  if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);
  else{
   const field=makeChamberNode('textarea','',url);field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();
   const copied=document.execCommand('copy');field.remove();if(!copied)throw new Error('Clipboard access is unavailable');
  }
  status.textContent='LINK COPIED TO CLIPBOARD';
 }catch(error){console.warn('Could not copy Human Archive link:',error);status.textContent='COPY FAILED — USE THE ADDRESS BAR LINK';}
}
function appendChamberShareActions(parent,record,status){
 const url=chamberShareUrl(record),encodedUrl=encodeURIComponent(url),encodedTitle=encodeURIComponent(record.title);
 const nativeShare=makeChamberNode('button','ha-chamber-share-action','↗ SHARE');
 nativeShare.type='button';
 nativeShare.addEventListener('click',async()=>{
  if(navigator.share){
   try{await navigator.share({title:record.title,text:'A record from the Human Archive',url});status.textContent='SHARE SHEET OPENED';return;}
   catch(error){if(error?.name==='AbortError')return;}
  }
  await copyChamberLink(url,status);
 });
 const copy=makeChamberNode('button','ha-chamber-share-action','COPY LINK');
 copy.type='button';copy.addEventListener('click',()=>copyChamberLink(url,status));
 const links=[
  ['FACEBOOK','https://www.facebook.com/sharer/sharer.php?u='+encodedUrl],
  ['X','https://twitter.com/intent/tweet?url='+encodedUrl+'&text='+encodedTitle],
  ['LINKEDIN','https://www.linkedin.com/sharing/share-offsite/?url='+encodedUrl],
  ['WHATSAPP','https://wa.me/?text='+encodedTitle+'%20'+encodedUrl],
  ['EMAIL','mailto:?subject='+encodedTitle+'&body='+encodedUrl]
 ];
 parent.append(nativeShare,copy);
 links.forEach(([label,href])=>{const link=makeChamberNode('a','ha-chamber-share-action',label);link.href=href;link.target='_blank';link.rel='noopener noreferrer';parent.append(link);});
}
function defaultRecordOutputText(record){
 const parsed=parseSanitizedHTML(record.content_html||'');
 parsed.body.querySelectorAll('figure,iframe,img,audio,video,source,object,embed,script,style').forEach(node=>node.remove());
 const read=node=>{
  if(node.nodeType===Node.TEXT_NODE)return node.nodeValue||'';
  if(node.nodeType!==Node.ELEMENT_NODE)return '';
  if(node.tagName==='BR')return '\n';
  const value=[...node.childNodes].map(read).join('');
  return ['P','DIV','LI','H2','H3','H4','BLOCKQUOTE'].includes(node.tagName)?value+'\n\n':value;
 };
 return read(parsed.body).replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
function rewriteTransmissionMediaReferences(html,postId,items){
 const folder='media/transmissions/'+String(postId||'').trim()+'/';
 if(!/^media\/transmissions\/T-[0-9]+\/$/.test(folder))return String(html||'');
 const byReference=new Map(),byFilename=new Map(),ambiguous=new Set();
 const referenceKey=raw=>{
  try{
   const url=new URL(String(raw||''),window.location.href);
   if(!['http:','https:'].includes(url.protocol))return '';
   return url.origin+url.pathname;
  }catch{return '';}
 };
 const filenameKey=raw=>{
  const key=referenceKey(raw);
  if(!key)return '';
  try{return decodeURIComponent(new URL(key).pathname.split('/').pop()||'');}
  catch{return '';}
 };
 const register=(map,key,url)=>{
  if(!key)return;
  if(map.has(key)&&map.get(key)!==url){map.delete(key);ambiguous.add(key);return;}
  if(!ambiguous.has(key))map.set(key,url);
 };
 (Array.isArray(items)?items:[]).forEach(item=>{
  if(!item||item.status==='pending_recovery')return;
  const rawPath=String(item.path||item.local_path||item.storage_path||item.src||item.url||'').trim();
  const path=rawPath.replace(/^\/+/, '');
  if(!path.startsWith(folder)||/[?#\\]/.test(path))return;
  const segments=path.split('/');
  if(segments.some(part=>!part||part==='.'||part==='..'))return;
  const filename=segments[segments.length-1];
  const localUrl=archiveSiteBasePath+'/'+segments.map(encodeURIComponent).join('/');
  register(byFilename,filename,localUrl);
  [item.source_url,item.original_url,item.url,item.src,item.path,item.local_path,item.storage_path]
   .filter(value=>typeof value==='string'&&value.trim())
   .forEach(value=>register(byReference,referenceKey(value),localUrl));
 });
 return String(html||'').replace(/(\bsrc\s*=\s*)(["'])(.*?)\2/gi,(match,prefix,quote,raw)=>{
  const direct=byReference.get(referenceKey(raw));
  const byName=(()=>{
   try{
    const url=new URL(String(raw||''),window.location.href);
    const trustedArchivePath=url.origin===window.location.origin&&
     (url.pathname.startsWith(archiveSiteBasePath+'/media/human-archive/HA-')||
      url.pathname.startsWith('/landing-page/media/human-archive/HA-')||
      false);
    return trustedArchivePath?byFilename.get(filenameKey(raw)):undefined;
   }catch{return undefined;}
  })();
  const localUrl=direct||byName;
  return localUrl?prefix+quote+localUrl+quote:match;
 });
}
function getRecordStructure(record){
 const saved=recordStructureOverrides.get(String(record.id));
 const isTransmission=record.source_type==='transmission';
 const transmissionItems=isTransmission?(record.media_items||[]):[];
 const normalizeHTML=value=>isTransmission?rewriteTransmissionMediaReferences(String(value||''),record.post_id,transmissionItems):String(value||'');
 return {
  transmission_body:isTransmission?normalizeHTML(record.content_html||saved?.transmission_body||''):(typeof saved?.transmission_body==='string'?saved.transmission_body:''),
  prompt_style:String(saved?.prompt_style||''),
  lyrics_style:String(saved?.lyrics_style||''),
  output_text:typeof saved?.output_text==='string'?saved.output_text:defaultRecordOutputText(record),
  output_media:saved?.output_media&&typeof saved.output_media==='object'&&!Array.isArray(saved.output_media)?saved.output_media:null,
  blocks:Array.isArray(saved?.blocks)?saved.blocks.map(block=>({...block,html:normalizeHTML(block?.html)})):[],
  updated_at:String(saved?.updated_at||'')
 };
}
function uniqueRecordMedia(record,mimePrefix){
 const items=mediaItems.filter(item=>(item.post_ids||[]).some(id=>String(id)===String(record.id))&&String(item.mime_type||'').startsWith(mimePrefix));
 if(mimePrefix==='audio/')items.sort((a,b)=>Number(clean(b.title)===clean(record.title))-Number(clean(a.title)===clean(record.title)));
 const seen=new Set();
 return items.filter(item=>{
  const path=String(item.storage_path||'');
  const hash=mediaHashByPath.get(path)||'';
  const key=hash?'sha256:'+hash:(path?'path:'+path:'id:'+String(item.id));
  if(seen.has(key))return false;
  seen.add(key);return true;
 });
}
function mediaName(item,record){
 return String(item?.name||item?.title||record.title||'Archive media').replace(/&nbsp;/g,' ').trim();
}
function defaultChamberOutputMedia(record,type){
 const prefix=type==='image'?'image/':type==='audio'?'audio/':'video/';
 const recovered=uniqueRecordMedia(record,prefix).filter(item=>mediaReady).map(item=>({
  id:'recovered-'+String(item.id),
  name:mediaTitle(item,record),
  url:localMediaUrl(item),
  path:String(item.storage_path||''),
  mime_type:String(item.mime_type||''),
   storage:item.storage||'recovered'
 }));
 if(type!=='video')return recovered;
 const allowedHosts=new Set(['www.youtube.com','www.youtube-nocookie.com']);
 const parsed=parseSanitizedHTML(record.content_html||'');
 const seen=new Set();
 const embeds=[...parsed.body.querySelectorAll('iframe[src]')].map(frame=>safeExternalUrl(frame.getAttribute('src'),allowedHosts)).filter(Boolean).filter(src=>{
  const key=new URL(src).origin+new URL(src).pathname;
  if(seen.has(key))return false;
  seen.add(key);return true;
 }).map((url,index)=>({id:'external-video-'+index,name:record.title+' — embedded video',url,mime_type:'video/embed',storage:'external'}));
 return [...embeds,...recovered];
}
function getRecordOutputMedia(record,structure,type){
 const saved=structure.output_media;
 if(saved&&Object.prototype.hasOwnProperty.call(saved,type)&&Array.isArray(saved[type]))return saved[type];
 return defaultChamberOutputMedia(record,type);
}
function makeChamberDisclosure(label,className,summaryClass){
 const details=makeChamberNode('details','ha-chamber-disclosure '+(className||''));details.open=true;details.dataset.haDisclosure='true';
 const summary=makeChamberNode('summary',summaryClass||'ha-chamber-panel-heading',label);
 summary.setAttribute('aria-label',label+' — expand or retract');
 const body=makeChamberNode('div','ha-chamber-disclosure-body');
 details.append(summary,body);
 return {details,body};
}
function syncChamberExpandButton(grid,button){
 if(!button)return;
 const disclosures=[...grid.querySelectorAll('details[data-ha-disclosure]')];
 const allOpen=disclosures.length>0&&disclosures.every(item=>item.open);
 button.textContent=allOpen?'SEAL ALL ↑':'UNSEAL ALL ↓';
 button.setAttribute('aria-expanded',String(allOpen));
 button.setAttribute('aria-label',allOpen?'Retract all chamber sections':'Expand all chamber sections');
}
function bindChamberDisclosureControls(grid,button){
 grid.querySelectorAll('details[data-ha-disclosure]').forEach(details=>{
  details.addEventListener('toggle',()=>syncChamberExpandButton(grid,button));
 });
 syncChamberExpandButton(grid,button);
}
function sanitizeTransmissionBody(source){
 // DOMPurify rejects blob: media URLs. Convert only this editor session's
 // verified private uploads to repository-relative references before sanitizing.
 const raw=serializePrivateDraftMediaReferences(String(source??''));
 const parsed=parseSanitizedHTML(raw);
 // Legacy archive fields may contain plain text rather than HTML. Convert their
 // actual newline structure into paragraphs and line breaks before sanitizing.
 if(!parsed.body.children.length&&/[\r\n]/.test(raw)){
  const fragment=document.createDocumentFragment();
  raw.replace(/\r\n?/g,'\n').split(/\n{2,}/).forEach(paragraph=>{
   const block=document.createElement('p');
   paragraph.split('\n').forEach((line,index)=>{
    if(index)block.append(document.createElement('br'));
    block.append(document.createTextNode(line));
   });
   fragment.append(block);
  });
  const holder=document.createElement('div');holder.append(fragment);return holder.innerHTML;
 }
 const allowed=new Set(['P','BR','STRONG','B','EM','I','U','S','STRIKE','DEL','H1','H2','H3','H4','BLOCKQUOTE','UL','OL','LI','A','HR','CODE','PRE','DIV','SECTION','ASIDE','DETAILS','SUMMARY','FIGURE','FIGCAPTION','IMG','AUDIO','VIDEO','SOURCE','IFRAME','TABLE','THEAD','TBODY','TR','TH','TD','NAV','ARTICLE','MARK','SMALL','SPAN']);
 const allowedClasses=new Set(['suno-post-layout','suno-text-column','suno-lyrics','suno-notes','suno-style-prompt','suno-learned','suno-chatgpt-learned','suno-label','plain-post-layout','plain-copy','plain-response','ha-pullquote','ha-verse','ha-button-block','ha-more-block','ha-markdown-source','ha-code-block','ha-html-source','ha-buttons','ha-button','ha-columns','ha-group','ha-row','ha-stack','ha-grid','ha-spacer','ha-social-icons','ha-icon-block','ha-timeline','ha-tabs','ha-callout','ha-card','ha-media-text','ha-image-compare','ha-gallery','ha-slideshow','ha-tiled-gallery','ha-cover','ha-embed','ha-embed-youtube','ha-embed-spotify','ha-embed-soundcloud','ha-embed-card','ha-embed-link','ha-file-block','ha-audio-block','ha-podcast','ha-playlist','ha-page-break','wp-block-pullquote','wp-block-verse']);
 function copy(node,parent){
  if(node.nodeType===Node.TEXT_NODE){parent.append(document.createTextNode(node.nodeValue||''));return;}
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  if(node.hasAttribute('data-ha-editor-block')){
   const content=node.querySelector('[data-ha-block-content]');
   if(content)content.childNodes.forEach(child=>copy(child,parent));
   return;
  }
  if(node.hasAttribute('data-ha-block-content')){node.childNodes.forEach(child=>copy(child,parent));return;}
  if(!allowed.has(node.tagName)){node.childNodes.forEach(child=>copy(child,parent));return;}
  const element=document.createElement(node.tagName.toLowerCase());
  if(node.tagName==='IMG'){
   const rawSrc=node.getAttribute('src')||'';
   const media=getMedia(rawSrc);
   const src=media&&mediaReady?localMediaUrl(media):safeArchiveMediaUrl(rawSrc,new Set());
   let valid=Boolean(src);
   if(valid){
    if(isKnownPrivateDraftMediaPath(rawSrc))valid=true;
    else if(String(src).startsWith('blob:'))valid=privateMediaUrlToPath.has(rawSrc);
    else{
     const url=new URL(src,document.baseURI);
     if(url.origin===window.location.origin)valid=(url.pathname.startsWith('/landing-page/'));
     else valid=url.pathname.includes('/wp-content/uploads/');
    }
   }
   if(!valid)return;
   element.src=src;element.alt=String(node.getAttribute('alt')||'');element.loading='lazy';element.style.maxWidth='100%';element.style.height='auto';
  }
  if(node.tagName==='AUDIO'||node.tagName==='VIDEO'){
   const rawSrc=node.getAttribute('src')||'';
   if(rawSrc){
    const media=getMedia(rawSrc);
    const src=media&&mediaReady?localMediaUrl(media):safeArchiveMediaUrl(rawSrc,new Set());
     let valid=Boolean(src);
     if(valid){
      if(isKnownPrivateDraftMediaPath(rawSrc))valid=true;
      else if(String(src).startsWith('blob:'))valid=privateMediaUrlToPath.has(rawSrc);
      else{
       const url=new URL(src,document.baseURI);
       valid=url.origin===window.location.origin&&(url.pathname.startsWith('/landing-page/'));
      }
     }
     if(!valid)return;
    element.src=src;
   }else if(!node.querySelector('source'))return;
   element.controls=true;element.preload='none';
   if(node.tagName==='VIDEO')element.playsInline=true;
  }
  if(node.tagName==='SOURCE'){
   const rawSrc=node.getAttribute('src')||'';
   const media=getMedia(rawSrc);
   const src=media&&mediaReady?localMediaUrl(media):safeArchiveMediaUrl(rawSrc,new Set());
    let valid=Boolean(src);
    if(valid){
     if(isKnownPrivateDraftMediaPath(rawSrc))valid=true;
     else if(String(src).startsWith('blob:'))valid=privateMediaUrlToPath.has(rawSrc);
     else{
      const url=new URL(src,document.baseURI);
      valid=url.origin===window.location.origin&&(url.pathname.startsWith('/landing-page/'));
     }
    }
    if(!valid)return;
   element.src=src;element.type=String(node.getAttribute('type')||'');
  }
  if(node.tagName==='IFRAME'){
   const src=safeExternalUrl(node.getAttribute('src'),new Set(['www.youtube.com','www.youtube-nocookie.com','open.spotify.com','w.soundcloud.com','player.vimeo.com','www.dailymotion.com','www.loom.com','www.udio.com']));
   if(!src)return;
   const url=new URL(src,document.baseURI),host=url.hostname.toLowerCase();
   if((host.includes('youtube')&&!url.pathname.startsWith('/embed/'))||(host==='open.spotify.com'&&!url.pathname.startsWith('/embed/'))||(host==='w.soundcloud.com'&&!url.pathname.startsWith('/player/'))||(host==='player.vimeo.com'&&!url.pathname.startsWith('/video/'))||(host==='www.dailymotion.com'&&!url.pathname.startsWith('/embed/video/'))||(host==='www.loom.com'&&!url.pathname.startsWith('/embed/'))||(host==='www.udio.com'&&!/^\/embed\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)))return;
   element.src=src;element.title=String(node.getAttribute('title')||'Embedded media');element.loading='lazy';element.referrerPolicy='strict-origin-when-cross-origin';element.allow=host==='www.udio.com'?'encrypted-media':'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';element.allowFullscreen=true;
  }
  if(node.tagName==='A'){
   const raw=(node.getAttribute('href')||'').trim();
   try{const url=new URL(raw);if((url.protocol==='https:'&&url.hostname&&!url.username&&!url.password)||(url.protocol==='mailto:'&&url.pathname)){element.href=url.href;element.target='_blank';element.rel='noopener noreferrer';}}catch{}
  }
  if(node.hasAttribute('class')){
   const classes=(node.getAttribute('class')||'').split(/\s+/).filter(name=>allowedClasses.has(name));
   if(classes.length)element.className=classes.join(' ');
  }
  const blockName=String(node.getAttribute('data-ha-block-name')||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,80);
  if(blockName)element.setAttribute('data-ha-block-name',blockName);
  if(node.tagName==='PRE'&&node.classList?.contains('ha-markdown-source')){
   const textColor=String(node.getAttribute('data-ha-text-color')||'').trim();
   if(/^#[0-9a-f]{6}$/i.test(textColor))element.setAttribute('data-ha-text-color',textColor);
  }
  const alignment=(node.style?.textAlign||'').toLowerCase();
  if(['left','center','right','justify'].includes(alignment))element.style.textAlign=alignment;
  node.childNodes.forEach(child=>copy(child,element));parent.append(element);
 }
 const fragment=document.createDocumentFragment();
 parsed.body.childNodes.forEach(node=>copy(node,fragment));
 const holder=document.createElement('div');holder.append(fragment);return holder.innerHTML;
}
function clearChamberFormattingToolbar(){
 const toolbar=recordChamber?.querySelector(':scope > .ha-rich-toolbar');
 toolbar?.remove();
 recordChamber?.querySelector('.ha-chamber-delete-draft')?.remove();
 recordChamber?.classList.remove('has-floating-formatting-toolbar');
}
function renderRecordStructureView(record,grid,status,editButton,expandButton,closeButton){
 clearChamberFormattingToolbar();
 grid.classList.remove('ha-chamber-grid-editor');
 const titleNode=recordChamber?.querySelector('.ha-chamber-title');
 if(titleNode)titleNode.textContent=record.title||'';
 const structure=getRecordStructure(record);
 grid.replaceChildren();
 const body=makeChamberNode('div','ha-chamber-blocks-view');
 const savedBlocks=Array.isArray(structure.blocks)?structure.blocks:[];
 const html=savedBlocks.length?savedBlocks.map(block=>{
  const source=String(block?.html||'');
  const name=String(block?.name||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,80);
  if(!name||String(block?.type||'').toLowerCase()==='columns')return source;
  const parsed=parseSanitizedHTML(source);
  if(parsed.body.firstElementChild&&!parsed.body.firstElementChild.hasAttribute('data-ha-block-name'))parsed.body.firstElementChild.setAttribute('data-ha-block-name',name);
  return parsed.body.innerHTML;
 }).join(''):
  [structure.transmission_body,structure.prompt_style,structure.lyrics_style,structure.output_text,record.content_html].filter(value=>String(value||'').trim()).join('');
 const usedMedia=new Set();
 if(html)appendSafeContent(body,html,record,usedMedia);
 else body.append(makeChamberNode('p','ha-chamber-note','NO CONTENT BLOCKS HAVE BEEN ADDED TO THIS RECORD.'));
 // Keep attached media visible even when a legacy inline reference cannot be resolved.
 const attachmentGallery=makeAttachmentGallery(record,usedMedia);
 if(attachmentGallery)body.append(attachmentGallery);
 const savedColumns=body.querySelectorAll('.ha-columns');
 if(savedColumns.length)body.classList.add('ha-chamber-blocks-view-wide');
 savedColumns.forEach(columns=>{
  const count=[...columns.children].filter(node=>node.tagName==='SECTION').length;
  if(count)columns.style.setProperty('--ha-saved-column-count',String(count));
 });
 grid.append(body);
 if(editButton){
  editButton.hidden=!archiveAdmin||!archiveWriteReady;editButton.disabled=false;editButton.textContent='REDESIGN CHAMBER';
  editButton.setAttribute('aria-label','Redesign this archive chamber');
  editButton.onclick=async()=>{
   if(!archiveAdmin||!archiveWriteReady||!window.VHACMSStore){status.textContent='GITHUB OWNER SESSION REQUIRED';return;}
   editButton.disabled=true;
   try{
    if(record.source_type==='transmission'&&record.status==='published'&&!record.draft_id){
     status.textContent='CREATING PRIVATE EDIT DRAFT…';
     const draft=await window.VHACMSStore.createEditDraft(record.post_id);
     record.draft_id=draft.draft_id;record._draftData=draft;record._repoCommitSha=draft._repoCommitSha;
     record._editOfPublished=true;record.isNew=false;record.draft_source='existing';record.status='published';
     record.title=draft.metadata.title;record.slug=draft.metadata.slug;record.categories=[draft.metadata.category];
     record.excerpt=draft.metadata.excerpt;record.media_width=draft.metadata.media_width;
     record.content_html=draft.content.transmission_body||record.content_html;
     recordStructureOverrides.set(String(record.id),{
      record_id:Number(record.id),transmission_body:draft.content.transmission_body||record.content_html,
      prompt_style:draft.content.prompt_style||'',lyrics_style:draft.content.lyrics_style||'',output_text:draft.content.output_text||'',
      output_media:draft.content.output_media||{},blocks:draft.content.blocks||[],updated_at:draft.updated_at
     });
    }
    if(record.source_type!=='transmission'){
     status.textContent='REFRESHING CHAMBER DATA…';
     const latestStructure=await window.VHACMSStore.getPublicStructure(record.id);
     if(latestStructure)recordStructureOverrides.set(String(record.id),latestStructure);
     else recordStructureOverrides.delete(String(record.id));
    }
    renderRecordStructureEditor(record,grid,status,editButton,expandButton,closeButton);
   }catch(error){
    console.error('Private edit draft could not be created:',error);
    status.textContent='EDITOR COULD NOT OPEN — '+String(error.message||'PLEASE TRY AGAIN');
    editButton.disabled=false;
   }
  };
 }
 if(closeButton){
  closeButton.className='ha-chamber-close';closeButton.textContent='CLOSE ✕';closeButton.disabled=false;
  closeButton.setAttribute('aria-label','Close record chamber');
  closeButton.onclick=()=>{closeRecordChamberSafely();};
 }
 if(expandButton)expandButton.hidden=true;
}

function shouldRunTransmissionDraftAutosave(record,enabled,stopped=false){
 return Boolean(enabled&&!stopped&&record?.source_type==='transmission'&&record?.draft_id);
}
function transmissionDraftAutosaveSignature(state){
 return JSON.stringify({metadata:state.metadata,row:{...state.row,updated_at:null},mediaItems:state.mediaItems,blocks:state.blocks});
}
function isTransmissionDraftSnapshotUnchanged(draft,metadata,content){
 if(!draft||typeof draft!=='object')return false;
 return JSON.stringify(draft.metadata||{})===JSON.stringify(metadata||{})&&
  JSON.stringify(draft.content||{})===JSON.stringify(content||{});
}
function chamberUploadToken(){
 try{if(window.crypto?.randomUUID)return window.crypto.randomUUID();}catch{}
 return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
}
async function waitForPublishedMedia(paths,commitSha){
 const targets=[...new Set((Array.isArray(paths)?paths:[]).filter(path=>String(path||'').startsWith('media/')))];
 if(!targets.length)return true;
 const deadline=Date.now()+90000;
 let delay=1500;
 while(Date.now()<deadline){
  const ready=await Promise.all(targets.map(async path=>{
   const url=archiveSiteBasePath+'/'+path.split('/').map(encodeURIComponent).join('/')+'?v='+encodeURIComponent(String(commitSha||Date.now()).slice(0,16));
   try{
    const response=await fetch(url,{method:'HEAD',cache:'no-store',credentials:'same-origin'});
    return response.ok;
   }catch{return false;}
  }));
  if(ready.every(Boolean))return true;
  if(Date.now()+delay>=deadline)break;
  await new Promise(resolve=>setTimeout(resolve,delay));
  delay=Math.min(8000,Math.round(delay*1.5));
 }
 return false;
}
function renderRecordStructureEditor(record,grid,status,editButton,expandButton,closeButton,readOnly=false){
 record._publicCommitSha=record._publicCommitSha||archivePublicHeadSha;
 grid.classList.add('ha-chamber-grid-editor');
 const structure=getRecordStructure(record);
 const initialRecordSnapshot=JSON.parse(JSON.stringify(record));
 const initialStructureSnapshot=JSON.parse(JSON.stringify(structure));
  const initialDraftSnapshot=record._draftData?JSON.parse(JSON.stringify(record._draftData)):null;
 const editorMedia={
  image:getRecordOutputMedia(record,structure,'image').map(item=>({...item})),
  audio:getRecordOutputMedia(record,structure,'audio').map(item=>({...item})),
  video:getRecordOutputMedia(record,structure,'video').map(item=>({...item}))
 };
 const mediaTouched={image:false,audio:false,video:false};
 let recordMetadataInputs=null;
 let slugManuallyEdited=false;
 let attachedPostMedia=(Array.isArray(record.media_items)?record.media_items:[]).map((item,index)=>{
  const mime=String(item.mime_type||'').toLowerCase();
  const type=['image','audio','video'].includes(item.type)?item.type:(mime.startsWith('image/')?'image':mime.startsWith('video/')?'video':'audio');
  return {id:String(item.id||'attached-'+index),name:String(item.title||item.name||record.title),url:String(item.url||item.src||item.source_url||''),path:String(item.local_path||item.storage_path||item.path||item.src||''),type,mime_type:mime,storage:String(item.storage||'github-public')};
 }).filter(item=>item.url);
 const blockMediaUploadedPaths=[];
 const blockMediaUploadedAssets=[];
 const pendingPublicBlockMedia=new Map();
 const releasePendingPublicBlockMedia=(uploaded=new Map())=>{
  for(const [localUrl,pending] of pendingPublicBlockMedia){
   const saved=uploaded.get(localUrl);
   if(saved){
    Object.assign(pending.asset,{url:saved.url,path:saved.path,mime_type:saved.mime_type,storage:saved.storage||'github-public'});
    delete pending.asset.file;
    if(saved.path)blockMediaUploadedPaths.push(saved.path);
   }else{
    const index=blockMediaUploadedAssets.indexOf(pending.asset);
    if(index>=0)blockMediaUploadedAssets.splice(index,1);
   }
   try{URL.revokeObjectURL(localUrl);}catch{}
  }
  pendingPublicBlockMedia.clear();
 };
 releaseActiveChamberLocalMedia=()=>releasePendingPublicBlockMedia();
 let repaintAttachedPostMedia=()=>{};

 grid.replaceChildren();
 const metadataDetails=makeChamberDisclosure('00 // RECORD DETAILS','ha-chamber-panel ha-chamber-edit-panel ha-chamber-metadata-panel','ha-chamber-panel-heading');
 metadataDetails.details.open=false;
 if(expandButton)expandButton.hidden=true;
 const metadataFields=makeChamberNode('div','ha-chamber-metadata-grid');
 const addMetadataField=(labelText,name,value,options={})=>{
  const wrap=makeChamberNode('label','ha-chamber-metadata-field');
  const label=makeChamberNode('span','ha-chamber-metadata-label',labelText);
  const control=document.createElement(options.multiline?'textarea':'input');
  control.className='ha-chamber-editor-field ha-chamber-meta-input';control.name=name;
  if(options.multiline){control.rows=3;control.maxLength=options.maxLength||400;}
  else{control.type='text';control.maxLength=options.maxLength||180;control.autocomplete='off';}
  control.value=String(value??'');if(options.placeholder)control.placeholder=options.placeholder;
  wrap.append(label,control);metadataFields.append(wrap);return control;
 };
 const addMetadataSelect=(labelText,name,value,options)=>{
  const wrap=makeChamberNode('label','ha-chamber-metadata-field');
  const label=makeChamberNode('span','ha-chamber-metadata-label',labelText);
  const control=document.createElement('select');control.className='ha-chamber-editor-field ha-chamber-meta-input';control.name=name;
  options.forEach(([optionValue,optionLabel])=>{const option=document.createElement('option');option.value=optionValue;option.textContent=optionLabel;control.append(option);});
  control.value=String(value??'');wrap.append(label,control);metadataFields.append(wrap);return control;
 };
 const titleInput=addMetadataField('TITLE','title',record.title,{placeholder:'Transmission title',maxLength:180});
 const slugInput=addMetadataField('PUBLIC URL SLUG','slug',record.slug,{placeholder:'lowercase-words-separated-by-hyphens',maxLength:180});
 const currentCategory=(record.categories||[])[0]||(record.source_type==='transmission'?'THE TRANSFORMATION':'');
 const categoryInputWrap=makeChamberNode('label','ha-chamber-metadata-field');
 const categoryInputLabel=makeChamberNode('span','ha-chamber-metadata-label','ARCHIVE / MOVEMENT');
 const categoryInput=document.createElement('select');
 categoryInput.className='ha-chamber-editor-field ha-chamber-meta-input';categoryInput.name='category';
 const archiveCategoryGroup=document.createElement('optgroup');archiveCategoryGroup.label='HUMAN ARCHIVE';
 const movementGroup=document.createElement('optgroup');movementGroup.label='TRANSMISSIONS';
 const addedCategoryValues=new Set();
 const appendUniqueCategory=(group,name,label=name)=>{
  const key=String(name).normalize('NFKC').trim().toLocaleUpperCase();
  if(!key||addedCategoryValues.has(key))return;
  addedCategoryValues.add(key);
  const option=document.createElement('option');option.value=name;option.textContent=label;group.append(option);
 };
 categoryOrder.forEach(name=>appendUniqueCategory(archiveCategoryGroup,name));
 transmissionCategories.filter(name=>name!=='HUMAN ARCHIVE').forEach(name=>appendUniqueCategory(movementGroup,name));
 if(currentCategory==='HUMAN ARCHIVE')appendUniqueCategory(movementGroup,'HUMAN ARCHIVE','HUMAN ARCHIVE — LEGACY');
 categoryInput.append(archiveCategoryGroup,movementGroup);
 categoryInput.value=categoryOrder.includes(currentCategory)||transmissionCategories.includes(currentCategory)?currentCategory:categoryOrder[0];
 categoryInputWrap.append(categoryInputLabel,categoryInput);metadataFields.append(categoryInputWrap);
 const excerptInput=addMetadataField('EXCERPT','excerpt',record.excerpt||'',{multiline:true,placeholder:'Short description shown in previews (up to 400 characters)',maxLength:400});
 const mediaWidthWrap=makeChamberNode('label','ha-chamber-metadata-field');
 const mediaWidthLabel=makeChamberNode('span','ha-chamber-metadata-label','MEDIA WIDTH');
 const mediaWidthInput=document.createElement('input');mediaWidthInput.type='range';mediaWidthInput.min='20';mediaWidthInput.max='100';mediaWidthInput.step='5';mediaWidthInput.value=String(Math.max(20,Math.min(100,Number(record.media_width)||100)));mediaWidthInput.className='ha-chamber-editor-field ha-chamber-meta-input';mediaWidthInput.name='media_width';
 const mediaWidthOutput=makeChamberNode('output','ha-chamber-media-width-value',mediaWidthInput.value+'%');
 mediaWidthInput.addEventListener('input',()=>{mediaWidthOutput.textContent=mediaWidthInput.value+'%';});
 mediaWidthWrap.append(mediaWidthLabel,mediaWidthInput,mediaWidthOutput);metadataFields.append(mediaWidthWrap);
 const statusWrap=makeChamberNode('label','ha-chamber-metadata-field');
 const statusLabel=makeChamberNode('span','ha-chamber-metadata-label','PUBLICATION STATUS');
 const statusSelect=document.createElement('select');statusSelect.className='ha-chamber-editor-field ha-chamber-meta-input';statusSelect.name='status';
 [['draft','DRAFT — PRIVATE'],['published','PUBLISHED — PUBLIC']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;statusSelect.append(option);});
 statusSelect.value=record.source_type==='transmission'?(record.status==='published'?'published':'draft'):'published';
 statusWrap.append(statusLabel,statusSelect);metadataFields.append(statusWrap);
 const legacyPublishWrap=makeChamberNode('label','ha-chamber-legacy-publish-field');
 const legacyPublishInput=document.createElement('input');
 legacyPublishInput.type='checkbox';legacyPublishInput.name='publish_to_legacy';
 legacyPublishInput.className='ha-chamber-legacy-publish-checkbox';
 legacyPublishInput.checked=Boolean(record.publish_to_legacy);
 const legacyPublishCopy=makeChamberNode('span','ha-chamber-legacy-publish-copy');
 legacyPublishCopy.append(
  makeChamberNode('span','ha-chamber-legacy-publish-label','ALSO PUBLISH ON EMANUELSTEFANCU.COM'),
  makeChamberNode('small','ha-chamber-legacy-publish-note','Creates or updates a WordPress copy on publish. One-time GitHub secret setup is required.')
 );
 legacyPublishWrap.append(legacyPublishInput,legacyPublishCopy);metadataFields.append(legacyPublishWrap);
 const statusNote=makeChamberNode('p','ha-chamber-metadata-note',record.source_type==='transmission'?'Drafts are private. Published Transmissions appear on the public site. Saving as draft removes a published Transmission from public listings.':'This legacy record remains anchored to its original archive source. Its content is edited as one ordered block stream.');
 if(record.source_type!=='transmission'){
  [titleInput,slugInput,categoryInput,excerptInput,mediaWidthInput,statusSelect,legacyPublishInput].forEach(control=>{control.disabled=true;});
 }
 metadataDetails.body.append(metadataFields,statusNote);
 grid.append(metadataDetails.details);
 recordMetadataInputs={title:titleInput,slug:slugInput,category:categoryInput,excerpt:excerptInput,mediaWidth:mediaWidthInput,status:statusSelect,publishToLegacy:legacyPublishInput};
 if(!readOnly&&record.source_type==='transmission'){
  const attachments=makeChamberDisclosure('01 // ATTACHED MEDIA','ha-chamber-panel ha-chamber-edit-panel ha-chamber-attachments-panel','ha-chamber-panel-heading');
  attachments.details.open=attachedPostMedia.length>0;
  const attachmentList=makeChamberNode('div','ha-chamber-attached-media-list');
  const renderAttachedPostMedia=()=>{
   attachmentList.replaceChildren();
   if(!attachedPostMedia.length){
    attachmentList.append(makeChamberNode('p','ha-chamber-metadata-note','NO LOOSE ATTACHMENTS. MEDIA USED IN THE TRANSMISSION BODY REMAINS ATTACHED AUTOMATICALLY.'));
    return;
   }
   attachedPostMedia.forEach((item,index)=>{
    const row=makeChamberNode('div','ha-chamber-attached-media-item');
    const details=makeChamberNode('div','ha-chamber-attached-media-details');
    details.append(
     makeChamberNode('span','ha-chamber-attached-media-name',item.name||item.path||'Untitled media'),
     makeChamberNode('span','ha-chamber-attached-media-type',String(item.type||'file').toUpperCase()+' // '+String(item.mime_type||'UNKNOWN'))
    );
    const remove=makeChamberNode('button','ha-chamber-media-remove','REMOVE');
    remove.type='button';
    remove.setAttribute('aria-label','Remove '+String(item.name||'attachment')+' from this Transmission');
    remove.addEventListener('click',()=>{
     const name=String(item.name||item.path||'this attachment');
     if(!window.confirm('Remove '+name+' from this Transmission’s attachment list? The stored file will not be deleted, and media still used in the body will remain published.'))return;
     attachedPostMedia=attachedPostMedia.filter((candidate,candidateIndex)=>candidateIndex!==index);
     renderAttachedPostMedia();
     scheduleDraftAutosave();
     status.textContent='ATTACHMENT REMOVED — SAVE CHAMBER TO PUBLISH THE CHANGE.';
    });
    row.append(details,remove);
    attachmentList.append(row);
   });
  };
  repaintAttachedPostMedia=renderAttachedPostMedia;
  renderAttachedPostMedia();
  attachments.body.append(
   makeChamberNode('p','ha-chamber-metadata-note','LOOSE ATTACHMENTS APPEAR BELOW YOUR TRANSMISSION. REMOVE UNWANTED FILES HERE; FILES STILL USED IN THE BODY ARE PRESERVED.'),
   attachmentList
  );
  grid.append(attachments.details);
 }
 if(record.source_type==='transmission'){
  slugInput.addEventListener('input',()=>{slugManuallyEdited=true;});
  titleInput.addEventListener('input',()=>{
   const title=String(titleInput.value||'');
   const titleNode=recordChamber?.querySelector('.ha-chamber-title');
   if(titleNode)titleNode.textContent=title;
   if(!slugManuallyEdited){
    slugInput.value=title.normalize('NFKD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,180);
   }
  });
 }
 const focusButton=makeChamberNode('button','ha-chamber-focus-toggle','T');focusButton.type='button';focusButton.setAttribute('aria-pressed','false');
 const toolbar=makeChamberNode('div','ha-rich-toolbar');toolbar.setAttribute('role','toolbar');toolbar.setAttribute('aria-label','Block formatting tools');
 const addToolbarCategory=(name,tools)=>{
  const heading=makeChamberNode('span','ha-rich-toolbar-category',name);heading.setAttribute('role','presentation');toolbar.append(heading);
  tools.forEach(([label,command,value])=>{
   const button=makeChamberNode('button','',label);button.type='button';button.draggable=false;
   button.dataset.command=command;if(value)button.dataset.value=value;button.title=label;toolbar.append(button);
  });
 };
 addToolbarCategory('TEXT',[['B','bold'],['I','italic'],['U','underline'],['S','strikeThrough']]);
 addToolbarCategory('BLOCKS',[['P','formatBlock','p'],['H1','formatBlock','h1'],['H2','formatBlock','h2'],['H3','formatBlock','h3'],['H4','formatBlock','h4'],['QUOTE','formatBlock','blockquote']]);
 addToolbarCategory('LISTS',[['• LIST','insertUnorderedList'],['1. LIST','insertOrderedList']]);
 addToolbarCategory('ALIGNMENT',[['LEFT','justifyLeft'],['CENTER','justifyCenter'],['RIGHT','justifyRight'],['JUSTIFY','justifyFull']]);
 addToolbarCategory('HISTORY',[['UNDO','undo'],['REDO','redo'],['CLEAR','removeFormat']]);
 addToolbarCategory('LINKS',[]);
 const insertLinkButton=makeChamberNode('button','ha-rich-link','LINK');insertLinkButton.type='button';insertLinkButton.draggable=false;toolbar.append(insertLinkButton);
 const unlinkButton=makeChamberNode('button','','UNLINK');unlinkButton.type='button';unlinkButton.draggable=false;unlinkButton.dataset.command='unlink';toolbar.append(unlinkButton);
 addToolbarCategory('MODE',[]);
 focusButton.draggable=false;toolbar.append(focusButton);
 toolbar.addEventListener('dragstart',event=>event.preventDefault());
 const transmissionEditor=makeChamberNode('div','ha-chamber-editor-field ha-rich-content');transmissionEditor.contentEditable=readOnly?'false':'true';transmissionEditor.setAttribute('role','textbox');transmissionEditor.setAttribute('aria-multiline','true');transmissionEditor.setAttribute('aria-label','Archive blocks');transmissionEditor.spellcheck=true;transmissionEditor.dataset.placeholder='Start writing or add a block…';
 const savedBlocks=Array.isArray(structure.blocks)?structure.blocks:[];
 // Redesign from the exact HTML shown in the public Chamber. output_text is
 // a plain-text extraction of that same HTML, not a second content section.
 const legacyHTML=String(structure.transmission_body||record.content_html||
  [structure.prompt_style,structure.lyrics_style,structure.output_text].filter(value=>String(value||'').trim()).join(''));
 const initialBlockHTML=savedBlocks.length?savedBlocks.map(block=>String(block?.html||'')).join(''):(legacyHTML||record.content_html||'');
 transmissionEditor.innerHTML=sanitizeTransmissionBody(initialBlockHTML);
 const editorTop=makeChamberNode('div','ha-rich-editor-top');
 editorTop.append(makeChamberNode('span','ha-rich-editor-hint','ONE CANVAS // EVERY PIECE OF CONTENT IS A BLOCK'));
 grid.append(editorTop,transmissionEditor);
 const toolbarHost=recordChamber||grid.closest('.ha-record-chamber');
 toolbarHost?.append(toolbar);
 toolbarHost?.classList.add('has-floating-formatting-toolbar');
 toolbar.querySelectorAll('button').forEach(button=>{button.draggable=false;});
 toolbar.addEventListener('pointerdown',event=>{if(event.target.closest('button'))event.stopPropagation();});
 const promptArea=makeChamberNode('div','ha-legacy-hidden-field');promptArea.innerHTML='';
 const lyricsArea=makeChamberNode('div','ha-legacy-hidden-field');lyricsArea.innerHTML='';
 const textArea=makeChamberNode('div','ha-legacy-hidden-field');textArea.innerHTML='';
 const blockMediaMime=(file,type)=>{
  const mime=String(file.type||'').toLowerCase();
  const accepted={
   image:['image/jpeg','image/png','image/webp','image/gif','image/avif'],
   audio:['audio/mpeg','audio/mp4','audio/ogg','audio/wav','audio/webm'],
   video:['video/mp4','video/webm'],
   file:['image/jpeg','image/png','image/webp','image/gif','image/avif','audio/mpeg','audio/mp4','audio/ogg','audio/wav','audio/webm','video/mp4','video/webm']
  };
  if(accepted[type]?.includes(mime))return mime;
  if(mime)return null;
  const ext=String(file.name||'').split('.').pop().toLowerCase();
  const byExt={jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',gif:'image/gif',avif:'image/avif',mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',weba:'audio/webm',mp4:'video/mp4',webm:'video/webm',};
  const inferred=byExt[ext]||'';return accepted[type]?.includes(inferred)?inferred:null;
 };
 const uploadBlockMedia=async(files,type)=>{
  if(!archiveAdmin||!window.VHACMSStore||!archiveUserId)throw new Error('An active GitHub CMS owner session is required to upload media.');
  const acceptedType=type==='image'||type==='gallery'||type==='slideshow'||type==='tiled-gallery'||type==='cover'||type==='media-text'||type==='image-compare'?'image':type==='audio'||type==='playlist'||type==='podcast'?'audio':type==='video'?'video':'file';
  const assets=[];
  for(const file of files){
   const mime=blockMediaMime(file,acceptedType);
   if(!mime)throw new Error(file.name+' has an unsupported file format.');
   if(file.size>30*1024*1024&&record.source_type==='transmission')throw new Error(file.name+' exceeds the 30 MB private-draft upload limit. Large videos are supported for Human Archive records.');
   const folder=mime.startsWith('image/')?'image':mime.startsWith('audio/')?'audio':mime.startsWith('video/')?'video':'files';
   let asset;
   if(record.source_type==='transmission'){
    if(!record.draft_id)throw new Error('The private Transmission draft has not been initialized.');
    const uploaded=await window.VHACMSStore.uploadDraftMedia(record.draft_id,[file],'blocks-'+folder,record._repoCommitSha);
    const path=uploaded[0].path,url=URL.createObjectURL(file);
    privateMediaUrlToPath.set(url,path);record._repoCommitSha=uploaded[0].commitSha;
    asset={url,path,name:file.name,mime_type:mime,type:folder,storage:'github-private'};
   }else{
    const url=URL.createObjectURL(file);
    asset={url,path:'',name:file.name,mime_type:mime,type:folder,storage:'pending-upload',file};
    pendingPublicBlockMedia.set(url,{file,folder:'blocks-'+folder,asset});
   }
   if(record.source_type==='transmission')blockMediaUploadedPaths.push(asset.path);
   assets.push(asset);blockMediaUploadedAssets.push(asset);
  }
  status.textContent=record.source_type==='transmission'
   ?assets.length+' MEDIA FILE'+(assets.length===1?'':'S')+' UPLOADED TO PRIVATE DRAFT.'
   :assets.length+' MEDIA FILE'+(assets.length===1?'':'S')+' ADDED LOCALLY — SAVE CHAMBER TO UPLOAD.';
  return assets;
 };

const getBlockMediaLibrary=type=>{
  const desired=type==='image'||type==='gallery'||type==='slideshow'||type==='tiled-gallery'||type==='cover'||type==='media-text'||type==='image-compare'?'image':type==='audio'||type==='playlist'||type==='podcast'?'audio':type==='video'?'video':'';
  const archiveStructure=getRecordStructure(record);
  const archiveAssets=[
   ...['image','audio','video'].flatMap(kind=>getRecordOutputMedia(record,archiveStructure,kind).map(item=>({...item,type:kind}))),
   ...(Array.isArray(record.media_items)?record.media_items:[])
  ];
  const currentBlockAssets=(window.VHACMSStore?.getPublicMediaReferencesFromHtml?.(getEditorHTML())||[]).map(item=>({
   url:archiveSiteBasePath+'/'+item.path.split('/').map(encodeURIComponent).join('/'),
   path:item.path,name:item.path.split('/').pop(),type:item.type,mime_type:archiveMediaMimeType(item,item.type),storage:'github-public'
  }));
  const source=[...archiveAssets,...currentBlockAssets,...['image','audio','video'].flatMap(kind=>editorMedia[kind].map(item=>({...item,type:kind}))),...attachedPostMedia,...blockMediaUploadedAssets];
  const seen=new Set();
  return source.map(item=>{
   const rawUrl=item.uploadedDraft?.url||item.url||item.source_url||'';
   const rawPath=item.uploadedDraft?.path||item.path||item.storage_path||'';
   const resolved=getMedia(rawUrl);
   const resolvedPath=String(resolved?.path||resolved?.storage_path||'');
   const resolvedLocal=Boolean(resolved&&['github-public','github-transmission'].includes(String(resolved.storage||''))&&resolvedPath.startsWith('media/'));
   const privateLocal=isPrivateDraftBlobUrl(rawUrl)||String(rawPath).startsWith('cms-data/v1/media/drafts/');
   const publicLocal=['github-public','github-transmission'].includes(String(item.storage||''))&&String(rawPath).startsWith('media/');
   const available=Boolean(item.uploadedDraft||item.file||privateLocal||publicLocal||(mediaReady&&resolvedLocal));
   return {
    ...item,
    url:resolvedLocal?localMediaUrl(resolved):rawUrl,
    path:resolvedLocal?resolvedPath:rawPath,
    type:item.type||resolved?.type||'file',
    mime_type:archiveMediaMimeType(resolved||item,item.type),
    available
   };
  }).filter(item=>{
   const itemType=String(item.type||item.mime_type||'').toLowerCase();
   const matches=!desired||itemType===desired||itemType.startsWith(desired+'/')||(desired==='image'&&itemType.startsWith('image/'))||(desired==='audio'&&itemType.startsWith('audio/'))||(desired==='video'&&itemType.startsWith('video/'));
   const url=item.url||item.source_url;
   if(!matches||!url||seen.has(url))return false;seen.add(url);return true;
  }).map(item=>({
   url:item.url||item.source_url,path:item.path||item.storage_path,name:item.name||item.title||record.title,
   mime_type:archiveMediaMimeType(item,item.type),type:item.type,available:item.available!==false
  }));
 };
const cleanupBlockMediaUploads=async(keepContent='')=>{
  if(!blockMediaUploadedPaths.length)return;
  const paths=blockMediaUploadedPaths.splice(0);
  const assets=blockMediaUploadedAssets.splice(0);
  const keep=assets.filter(item=>String(keepContent||'').includes(item.url)||String(keepContent||'').includes(item.path));
  const remove=paths.filter(path=>!keep.some(item=>item.path===path));
  const privatePaths=remove.filter(path=>path.startsWith('cms-data/v1/media/drafts/'));
  const publicPaths=remove.filter(path=>path.startsWith('media/human-archive/HA-'));
  try{
   if(privatePaths.length){const result=await window.VHACMSStore.deleteDraftMedia(record.draft_id,privatePaths,record._repoCommitSha);record._repoCommitSha=result.commitSha||record._repoCommitSha;}
   if(publicPaths.length){const result=await window.VHACMSStore.deletePublicMedia(record.id,publicPaths,record._publicCommitSha);record._publicCommitSha=result.commitSha||record._publicCommitSha;}
  }catch(error){console.warn('Unreferenced media could not be cleaned up:',error);}
 };

if(!readOnly&&typeof window.VHABlockEditor?.mountBlockEditor!=='function'){
  status.textContent='BLOCK EDITOR UNAVAILABLE — REFRESH THE PAGE AND REOPEN THIS RECORD.';
  throw new Error('The Human Archive block editor module did not load.');
 }
 const blockEditorControllers=readOnly?[]:[transmissionEditor].map(editor=>window.VHABlockEditor.mountBlockEditor({editor,showTopbar:true,mediaBasePath:archiveSiteBasePath,uploadLabel:record.source_type==='transmission'?'UPLOAD & INSERT':'ADD TO CHAMBER',onUpload:uploadBlockMedia,getMediaLibrary:getBlockMediaLibrary,onChange:()=>{if(record.source_type==='transmission'&&record.status==='draft')scheduleDraftAutosave?.();}})).filter(Boolean);
 if(!readOnly&&!blockEditorControllers.length)throw new Error('The Human Archive block editor could not be mounted.');
 const getEditorHTML=()=>transmissionEditor.__haBlockEditor?.getHTML()||transmissionEditor.innerHTML;
 const getEditorBlocks=(urlReplacements=new Map())=>{
  const current=transmissionEditor.__haBlockEditor?.getBlocks?.();
  const source=Array.isArray(current)?current:(getEditorHTML().trim()?[{id:'block-001',type:'classic',html:getEditorHTML()}]:[]);
  const rewritePendingUrls=html=>{
   let value=String(html||'');
   for(const [localUrl,media] of urlReplacements){
    const publicUrl=typeof media==='string'?media:media?.url;
    if(publicUrl)value=value.split(localUrl).join(publicUrl);
   }
   return value;
  };
  return source.map((block,index)=>({id:String(block.id||'block-'+String(index+1).padStart(3,'0')),type:String(block.type||'classic'),html:sanitizeTransmissionBody(rewritePendingUrls(block.html||''))})).filter(block=>block.html.trim());
 };
 const richEditorController=readOnly?null:window.VHAEditorUI?.mountRichTextEditor({editor:transmissionEditor,editors:[transmissionEditor],toolbar,focusButton,insertLinkButton,draggableToolbar:false,focusClass:'ha-writing-focus',onInvalidLink:message=>{status.textContent=message;}});

 if(readOnly){
  grid.classList.add('ha-chamber-read-only');
  grid.querySelectorAll('input,textarea').forEach(control=>{control.readOnly=true;control.disabled=control.type==='file'||control.type==='range';});
  grid.querySelectorAll('select,button').forEach(control=>{control.disabled=true;});
  grid.querySelectorAll('[contenteditable="true"]').forEach(control=>{control.contentEditable='false';});
  grid.querySelectorAll('.ha-chamber-upload-label,.ha-chamber-media-remove').forEach(control=>{control.hidden=true;});
  if(editButton)editButton.hidden=!archiveAdmin||!archiveWriteReady;
  clearChamberFormattingToolbar();
  bindChamberDisclosureControls(grid,expandButton);
  return;
 }
 const save=closeButton;
 if(!save)throw new Error('The chamber save control is unavailable.');
 save.className='ha-chamber-close ha-chamber-save';save.type='button';save.disabled=false;save.textContent='SAVE CHAMBER';
 save.setAttribute('aria-label','Save chamber changes');
 if(editButton){
  editButton.className='ha-chamber-edit';editButton.hidden=false;editButton.disabled=false;editButton.textContent='DISCARD';
  editButton.setAttribute('aria-label','Discard editor changes');
 }

 const getCurrentTransmissionText=()=>transmissionEditor.__haBlockEditor?.getText()||transmissionEditor.innerText||'';
 const updateSaveLabel=()=>{save.textContent='SAVE CHAMBER';};
 recordMetadataInputs?.status?.addEventListener('change',updateSaveLabel);updateSaveLabel();
 // Draft Transmissions are database-backed as the user types. Publication remains an explicit action.
 let draftAutosaveTimer=null,draftAutosaveInFlight=false,draftAutosaveQueued=false,draftAutosaveStopped=false,draftAutosaveFlushing=false,draftAutosaveConflict=false,draftAutosaveLastSignature='';
 const draftAutosaveEnabled=record.source_type==='transmission'&&Boolean(record.draft_id);
 const deleteDraft=draftAutosaveEnabled?makeChamberNode('button','ha-chamber-delete-draft','DELETE DRAFT'):null;
 if(deleteDraft){
  deleteDraft.type='button';
  recordChamber?.querySelector('.ha-chamber-topbar-actions')?.append(deleteDraft);
 }
 const serializePrivateMediaRefs=value=>serializePrivateDraftMediaReferences(value);
 const persistMediaItem=item=>{
  const uploaded=item.uploadedDraft||{};
  const path=String(uploaded.path||item.path||privateMediaUrlToPath.get(item.url)||'');
  const privateRef=path.startsWith('cms-data/v1/media/drafts/');
  return {
   id:String(item.id||path||item.url||chamberUploadToken()),
   name:String(item.name||record.title||'Media'),
   url:privateRef?path:String(uploaded.url||item.url||''),
   path,
   type:String(item.type||uploaded.type||'file'),
   mime_type:String(uploaded.mime_type||item.mime_type||''),
   storage:String(uploaded.storage||item.storage||(privateRef?'github-private':'github-public'))
  };
 };
 const buildDraftAutosaveState=()=>{
  const metadata={
   title:String(recordMetadataInputs.title.value).trim(),
   slug:String(recordMetadataInputs.slug.value).trim().toLowerCase(),
   category:String(recordMetadataInputs.category.value).trim().toUpperCase(),
   excerpt:String(recordMetadataInputs.excerpt.value).trim(),
   status:String(recordMetadataInputs.status.value||'draft').trim().toLowerCase(),
   media_width:Math.max(20,Math.min(100,Number(recordMetadataInputs.mediaWidth.value)||100)),
   publish_to_legacy:Boolean(recordMetadataInputs.publishToLegacy.checked)
  };
  if(metadata.title.length>180)throw new Error('Title must contain 180 characters or fewer.');
  if(metadata.slug&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.slug))throw new Error('Use a valid lowercase URL slug with words separated by hyphens.');
  if(metadata.excerpt.length>400)throw new Error('Excerpt must be 400 characters or fewer.');
  const editorBody=sanitizeTransmissionBody(getEditorHTML());
  const editorBlocks=getEditorBlocks();
  const body=serializePrivateMediaRefs(editorBody);
  const blocks=editorBlocks.map(block=>({...block,html:serializePrivateMediaRefs(block.html)}));
  const outputMedia={};
  for(const kind of ['image','audio','video'])outputMedia[kind]=editorMedia[kind].map(persistMediaItem);
  const mediaItems=attachedPostMedia.map(persistMediaItem).filter(item=>item.url);
  const row={
   record_id:Number(record.id),transmission_body:body,
   prompt_style:'',lyrics_style:'',output_text:'',
   output_media:outputMedia,blocks,updated_at:new Date().toISOString()
  };
  return {metadata,row,mediaItems,blocks,editorBody,editorBlocks};
 };
 const uploadPendingDraftMedia=async()=>{
  const uploadedPaths=[];
  const uploadOne=async(item,folder,type)=>{
   if(!item.file||item.uploadedDraft)return;
   if(!record.draft_id)throw new Error('The private Transmission draft has not been initialized.');
   const uploaded=await window.VHACMSStore.uploadDraftMedia(record.draft_id,[item.file],folder,record._repoCommitSha);
   const path=uploaded[0].path,url=URL.createObjectURL(item.file);
   privateMediaUrlToPath.set(url,path);
   record._repoCommitSha=uploaded[0].commitSha;
   uploadedPaths.push(path);
   item.uploadedDraft={url,path,type:type||item.type,name:item.name,mime_type:item.mime_type,storage:'github-private'};
  };
  try{
   for(const item of attachedPostMedia)await uploadOne(item,'attachments',item.type);
   for(const kind of ['image','audio','video'])for(const item of editorMedia[kind])await uploadOne(item,kind,kind);
   return uploadedPaths;
  }catch(error){
    if(uploadedPaths.length){
    try{const result=await window.VHACMSStore.deleteDraftMedia(record.draft_id,uploadedPaths,record._repoCommitSha);record._repoCommitSha=result.commitSha||record._repoCommitSha;}catch(cleanupError){console.warn('Failed private uploads were retained for later cleanup:',cleanupError);}
   }
   [...attachedPostMedia,...['image','audio','video'].flatMap(kind=>editorMedia[kind])].forEach(item=>{if(item.uploadedDraft){privateMediaUrlToPath.delete(item.uploadedDraft.url);delete item.uploadedDraft;}});
   throw error;
  }
 };
 const runDraftAutosave=async()=>{
  if(draftAutosaveConflict)return false;
  if(!shouldRunTransmissionDraftAutosave(record,draftAutosaveEnabled,draftAutosaveStopped)||!archiveAdmin||!window.VHACMSStore||!archiveUserId)return true;
  if(draftAutosaveInFlight){draftAutosaveQueued=true;return null;}
  let state,signature,uploadedPaths=[],draftSaved=false;
  draftAutosaveInFlight=true;
  try{
   uploadedPaths=await uploadPendingDraftMedia();
   state=buildDraftAutosaveState();
   signature=transmissionDraftAutosaveSignature(state);
   if(signature===draftAutosaveLastSignature)return true;
   status.textContent='SAVING PRIVATE DRAFT…';
   const current=await window.VHACMSStore.getDraft(record.draft_id);
   if(!current)throw new Error('The private draft could not be found. Reload the editor before continuing.');
   const next={
    ...current,revision:Number(current.revision||0),
    metadata:state.metadata,
    content:{
     transmission_body:state.row.transmission_body,
     prompt_style:state.row.prompt_style,lyrics_style:state.row.lyrics_style,output_text:state.row.output_text,
     output_media:state.row.output_media,blocks:state.blocks,media_items:state.mediaItems
    }
   };
   const saved=await window.VHACMSStore.saveDraft(next,record._repoCommitSha||current._repoCommitSha);
   record._repoCommitSha=saved.commitSha;record.updated_at=saved.draft.updated_at;record.draft_revision=saved.draft.revision;record._draftData=saved.draft;
   record.media_width=state.metadata.media_width;
   record.publish_to_legacy=state.metadata.publish_to_legacy;
   record.title=state.metadata.title;record.slug=state.metadata.slug;
   record.categories=state.metadata.category?[state.metadata.category]:[];
   record.excerpt=state.metadata.excerpt;record.content_html=state.editorBody;record.status=record._editOfPublished?'published':'draft';
   record.media_items=attachedPostMedia.map(item=>({
    id:'transmission-'+record.post_id+'-'+String(item.name||'attachment'),
    title:item.name||record.title,alt_text:item.name||record.title,
    mime_type:item.mime_type||'application/octet-stream',storage_path:item.uploadedDraft?.path||item.path||'',
    source_url:item.uploadedDraft?.url||item.url,url:item.uploadedDraft?.url||item.url,
    storage:item.uploadedDraft?.storage||item.storage||'github-private',post_ids:[Number(record.id)]
   }));
   const liveOutput=Object.fromEntries(['image','audio','video'].map(kind=>[kind,editorMedia[kind].map(item=>({
    ...item,url:item.uploadedDraft?.url||item.url,path:item.uploadedDraft?.path||item.path,
    storage:item.uploadedDraft?.storage||item.storage||'github-private'
   }))]));
   recordStructureOverrides.set(String(record.id),{
    record_id:Number(record.id),transmission_body:state.editorBody,
    prompt_style:'',lyrics_style:'',output_text:'',output_media:liveOutput,
    blocks:state.editorBlocks,updated_at:record.updated_at
   });
   await cleanupBlockMediaUploads(state.editorBody+'\n'+state.editorBlocks.map(block=>block.html||'').join('\n'));
   [...attachedPostMedia,...['image','audio','video'].flatMap(kind=>editorMedia[kind])].forEach(item=>{
    if(item.uploadedDraft){Object.assign(item,item.uploadedDraft);item.file=null;delete item.uploadedDraft;}
   });
   repaintAttachedPostMedia();
   draftAutosaveLastSignature=signature;
   status.textContent='DRAFT SAVED AUTOMATICALLY';
   return true;
  }catch(error){
    if(uploadedPaths.length&&!draftSaved){
    try{const result=await window.VHACMSStore.deleteDraftMedia(record.draft_id,uploadedPaths,record._repoCommitSha);record._repoCommitSha=result.commitSha||record._repoCommitSha;}catch(cleanupError){console.warn('Failed draft uploads could not be cleaned up:',cleanupError);}
   }
   console.error('Human Archive draft autosave failed:',error);
   if(error?.code==='EDIT_CONFLICT'||error?.status===409){
    chamberSaveConflict=true;draftAutosaveConflict=true;
    status.textContent='EDIT CONFLICT — THE PRIVATE CMS REPOSITORY CHANGED. RELOAD BEFORE CONTINUING.';
   }else status.textContent='AUTOSAVE FAILED — '+String(error.message||'PLEASE TRY AGAIN');
   return false;
  }finally{
   draftAutosaveInFlight=false;
   if(draftAutosaveQueued&&!draftAutosaveFlushing){draftAutosaveQueued=false;scheduleDraftAutosave(0);}
  }
 };
 const scheduleDraftAutosave=(delay=850)=>{
  if(!shouldRunTransmissionDraftAutosave(record,draftAutosaveEnabled,draftAutosaveStopped)||draftAutosaveConflict)return;
  if(draftAutosaveTimer)clearTimeout(draftAutosaveTimer);
  draftAutosaveTimer=setTimeout(()=>{draftAutosaveTimer=null;runDraftAutosave();},delay);
 };
 if(!readOnly&&record.source_type==='transmission'){
  grid.addEventListener('input',scheduleDraftAutosave);
  grid.addEventListener('change',()=>{updateSaveLabel();scheduleDraftAutosave();});
 }
 // Treat the editor's initial state as the baseline. Opening Redesign alone must
 // not create a private commit when the owner immediately chooses Save.
 if(draftAutosaveEnabled&&!readOnly){
  try{draftAutosaveLastSignature=transmissionDraftAutosaveSignature(buildDraftAutosaveState());}
  catch(error){console.warn('Initial private Transmission autosave baseline could not be initialized:',error);}
 }
 const flushDraftAutosave=async()=>{
  if(draftAutosaveConflict)return false;
  if(!shouldRunTransmissionDraftAutosave(record,draftAutosaveEnabled,draftAutosaveStopped)){
   draftAutosaveQueued=false;
   if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
   return true;
  }
  draftAutosaveFlushing=true;
  try{
   for(let attempt=0;attempt<4;attempt++){
    if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
    while(draftAutosaveInFlight)await new Promise(resolve=>setTimeout(resolve,50));
    draftAutosaveQueued=false;
    const result=await runDraftAutosave();
    while(draftAutosaveInFlight)await new Promise(resolve=>setTimeout(resolve,50));
    if(result===false)return false;
    if(!draftAutosaveQueued&&!draftAutosaveTimer)return true;
   }
   return !draftAutosaveInFlight&&!draftAutosaveQueued&&!draftAutosaveTimer;
  }finally{draftAutosaveFlushing=false;}
 };
 if(draftAutosaveEnabled)flushActiveChamberAutosave=async()=>{
  if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
  return await flushDraftAutosave();
 };

 deleteDraft?.addEventListener('click',async()=>{
  if(!draftAutosaveEnabled||draftAutosaveStopped||!archiveAdmin||!window.VHACMSStore)return;
  if(!window.confirm('Permanently delete this private draft and its private media? This cannot be undone.'))return;
  draftAutosaveStopped=true;
  if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
  deleteDraft.disabled=true;save.disabled=true;editButton.disabled=true;status.textContent='WAITING FOR ANY ACTIVE DRAFT SAVE…';
  try{
   while(draftAutosaveInFlight)await new Promise(resolve=>setTimeout(resolve,50));
   draftAutosaveQueued=false;
   status.textContent='DELETING PRIVATE DRAFT…';
   await window.VHACMSStore.deleteDraft(record.draft_id,record._repoCommitSha);
   records=records.filter(item=>String(item.id)!==String(record.id));
   recordStructureOverrides.delete(String(record.id));
   await loadTransmissionRecords();
   blockEditorControllers.forEach(controller=>controller.destroy());
   richEditorController?.destroy();clearChamberFormattingToolbar();
   chamberCloseRequestedByUser=true;recordChamber?.close();if(hasArchiveIndex)render();
   setMediaStatus('PRIVATE DRAFT DELETED',true);
  }catch(error){
   draftAutosaveStopped=false;deleteDraft.disabled=false;save.disabled=false;editButton.disabled=false;
   console.error('Private draft could not be deleted:',error);
   status.textContent='DELETE FAILED — '+String(error.message||'PLEASE TRY AGAIN');
   scheduleDraftAutosave(0);
  }
 });
 bindChamberDisclosureControls(grid,expandButton);
 const destroyEditor=()=>{
  blockEditorControllers.forEach(controller=>controller.destroy());
  richEditorController?.destroy();
  clearChamberFormattingToolbar();
 };
 const waitForDraftSave=async()=>{
  while(draftAutosaveInFlight)await new Promise(resolve=>setTimeout(resolve,50));
 };
 const discardChanges=async()=>{
  if(editButton.disabled)return;
  editButton.disabled=true;save.disabled=true;if(deleteDraft)deleteDraft.disabled=true;
  status.textContent='DISCARDING CHANGES…';
  try{
   draftAutosaveStopped=true;
   if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
   await waitForDraftSave();
   releasePendingPublicBlockMedia();
   await cleanupBlockMediaUploads('');
   if(record.source_type==='transmission'&&record.draft_id){
    if(record.isNew||record._editOfPublished){
     await window.VHACMSStore.deleteDraft(record.draft_id,record._repoCommitSha);
     await loadTransmissionRecords();
     const original=records.find(item=>item.source_type==='transmission'&&item.post_id===record.post_id);
     if(original)Object.assign(record,original);
     else records=records.filter(item=>String(item.id)!==String(record.id));
     if(record.isNew&&createTransmissionStatus)createTransmissionStatus.textContent='NEW TRANSMISSION // DISCARDED';
    }else if(initialDraftSnapshot){
     const collectPaths=draft=>{
      const paths=[];
      const content=draft?.content||{};
      (content.media_items||[]).forEach(item=>{if(item?.path)paths.push(item.path);});
      Object.values(content.output_media||{}).forEach(items=>(Array.isArray(items)?items:[]).forEach(item=>{if(item?.path)paths.push(item.path);}));
      const html=[content.transmission_body||'',...(content.blocks||[]).map(block=>block.html||'')].join('\n');
      for(const match of html.matchAll(/cms-data\/v1\/media\/drafts\/[^\s"'<>)]*/g))paths.push(match[0]);
      return [...new Set(paths.filter(path=>path.startsWith('cms-data/v1/media/drafts/')))];
     };
     const latest=await window.VHACMSStore.getDraft(record.draft_id);
     const originalPaths=new Set(collectPaths(initialDraftSnapshot));
     const removePaths=collectPaths(latest).filter(path=>!originalPaths.has(path));
     if(removePaths.length){
      const removed=await window.VHACMSStore.deleteDraftMedia(record.draft_id,removePaths,record._repoCommitSha);
      record._repoCommitSha=removed.commitSha||record._repoCommitSha;
     }
     const restore={...initialDraftSnapshot};delete restore._path;delete restore._sha;delete restore._repoCommitSha;
     const restored=await window.VHACMSStore.saveDraft(restore,record._repoCommitSha);
     Object.assign(record,initialRecordSnapshot);
     record._repoCommitSha=restored.commitSha;record._draftData=restored.draft;
     recordStructureOverrides.set(String(record.id),initialStructureSnapshot);
    }
   }else{
    Object.assign(record,initialRecordSnapshot);
    recordStructureOverrides.set(String(record.id),initialStructureSnapshot);
   }
   destroyEditor();
   status.textContent='EDITOR CHANGES DISCARDED';
   if(hasArchiveIndex)render();
   renderRecordStructureView(record,grid,status,editButton,expandButton,closeButton);
  }catch(error){
   console.error('Human Archive editor changes could not be discarded:',error);
   draftAutosaveStopped=false;editButton.disabled=false;save.disabled=false;if(deleteDraft)deleteDraft.disabled=false;
   status.textContent='DISCARD FAILED — '+String(error.message||'PLEASE TRY AGAIN');
  }
 };
 if(editButton)editButton.onclick=discardChanges;
 
 save.onclick=async()=>{
  if(!archiveAdmin||!archiveWriteReady||!archiveUserId||!window.VHACMSStore){status.textContent='GITHUB EDITOR MIGRATION IS NOT YET ENABLED';return;}
  if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
  if(draftAutosaveInFlight){
   status.textContent='WAITING FOR AUTOMATIC DRAFT SAVE…';
   await new Promise(resolve=>{const wait=()=>draftAutosaveInFlight?setTimeout(wait,50):resolve();wait();});
   if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
  }
  if(record.source_type==='transmission'&&record.post_id&&recordMetadataInputs.status.value!==record.status){
   const prompt=recordMetadataInputs.status.value==='published'
    ?'Publish this Transmission? It will become visible on the public site.'
    :'Unpublish this Transmission? It will become a private draft and disappear from public listings.';
   if(!window.confirm(prompt))return;
  }
  save.disabled=true;editButton.disabled=true;if(deleteDraft)deleteDraft.disabled=true;save.textContent='SAVING…';status.textContent='PREPARING CHAMBER UPDATE…';
  const uploadedPublicPaths=[];
  let publicStructureSaved=false;
  const oldStructure=recordStructureOverrides.get(String(record.id))||{};
  const oldOutput=oldStructure.output_media&&typeof oldStructure.output_media==='object'?oldStructure.output_media:{};
  const oldOwnedPaths=['image','audio','video'].flatMap(kind=>Array.isArray(oldOutput[kind])?oldOutput[kind]:[])
   .filter(item=>item&&item.storage==='github-public'&&typeof item.path==='string'&&item.path.startsWith('media/human-archive/HA-'+String(record.id).padStart(4,'0')+'/'))
   .map(item=>item.path);
  try{
   if(record.source_type==='transmission'){
    const flushed=await flushDraftAutosave();
    if(flushed===false||draftAutosaveConflict||chamberSaveConflict)throw new Error('The private draft changed in another session. Reload before continuing.');
    const state=buildDraftAutosaveState();
    const metadata={...state.metadata};
     if(!['draft','published'].includes(metadata.status))throw new Error('Choose a valid publication status.');
     if(metadata.status==='published'){
      if(!metadata.title)throw new Error('Add a title before publishing.');
      if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.slug))throw new Error('Use a valid lowercase URL slug with words separated by hyphens.');
      if(!transmissionCategories.includes(metadata.category))throw new Error('Choose Human Archive or one of the five Movements.');
      if(!getCurrentTransmissionText().trim())throw new Error('Add transmission content before publishing.');
     }
    const current=await window.VHACMSStore.getDraft(record.draft_id);
    if(!current)throw new Error('The private draft could not be found. Reload before continuing.');
    const draftToSave={
     ...current,metadata,
     content:{
      transmission_body:state.row.transmission_body,
      prompt_style:state.row.prompt_style,lyrics_style:state.row.lyrics_style,output_text:state.row.output_text,
      output_media:state.row.output_media,blocks:state.blocks,media_items:state.mediaItems
     }
    };
    const expectedDraftHead=record._repoCommitSha||current._repoCommitSha;
    if(record._repoCommitSha&&current._repoCommitSha!==record._repoCommitSha)throw new Error('The private CMS repository changed. Reload before saving.');
    const draftUnchanged=isTransmissionDraftSnapshotUnchanged(current,draftToSave.metadata,draftToSave.content);
    const saved=draftUnchanged
     ?{draft:current,commitSha:current._repoCommitSha}
     :await window.VHACMSStore.saveDraft(draftToSave,expectedDraftHead);
    record._repoCommitSha=saved.commitSha;record._draftData=saved.draft;record.updated_at=saved.draft.updated_at;
    // Treat this explicit save as the latest autosaved snapshot. Closing the
    // Chamber must not immediately write the same draft a second time.
    if(metadata.status!=='published')draftAutosaveLastSignature=transmissionDraftAutosaveSignature(state);
    if(metadata.status==='published'){
     status.textContent='PUBLISHING TRANSMISSION TO THE PUBLIC REPOSITORY…';
     const published=await window.VHACMSStore.publishDraft(record.draft_id);
     const post=published.post;
     record.title=post.title;record.slug=post.slug;record.categories=[post.category];record.excerpt=post.excerpt||'';
     const makePublicUrl=value=>{
      const raw=String(value||'');
       return raw.startsWith('http')||raw.startsWith('blob:')?raw:(archiveSiteBasePath+'/'+raw.replace(/^\/+/, ''));
     };
      const rewriteHtml=html=>String(html||'').replace(/(["'])((?:media\/transmissions)\/[^"']+)\1/g,(match,quote,path)=>quote+archiveSiteBasePath+'/'+path.replace(/^\/+/, '')+quote);
     record.content_html=rewriteHtml(post.content_html);
     syncPublishedTransmissionMedia(record,post,makePublicUrl);
     record.status='published';record.published_at=post.published_at;record.updated_at=post.updated_at;
     record.media_width=post.media_width||100;record.publish_to_legacy=Boolean(post.publish_to_legacy);record._publicCommitSha=published.commitSha;
     record.isNew=false;record._editOfPublished=Boolean(published.privateCleanupPending);
     if(published.privateCleanupPending){record._draftData=await window.VHACMSStore.getDraft(record.draft_id);record._repoCommitSha=record._draftData?._repoCommitSha;status.textContent='PUBLISHED — PRIVATE DRAFT CLEANUP IS PENDING';}
     else{record.draft_id=null;record._draftData=null;record._repoCommitSha=null;}
     // Publication ends the private-draft lifecycle even though this editor instance remains mounted.
     // A later Close must not autosave with the draft ID that publication just deleted.
     draftAutosaveStopped=true;draftAutosaveQueued=false;
     if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
     const publicStructure=await window.VHACMSStore.getPublicStructure(record.id);
     if(publicStructure){
      const output=Object.fromEntries(['image','audio','video'].map(kind=>[kind,(publicStructure.output_media?.[kind]||[]).map(item=>({...item,url:makePublicUrl(item.url||item.path)}))]));
      recordStructureOverrides.set(String(record.id),{...publicStructure,transmission_body:rewriteHtml(publicStructure.transmission_body),blocks:(publicStructure.blocks||[]).map(block=>({...block,html:rewriteHtml(block.html)})),output_media:output});
     }
     let promotedMediaReady=true;
     if(!published.unchanged&&published.promotedMediaPaths?.length){
      status.textContent='WAITING FOR NEW MEDIA TO DEPLOY…';
      promotedMediaReady=await waitForPublishedMedia(published.promotedMediaPaths,published.commitSha);
     }
     const publicationStatus=published.privateCleanupPending
      ?'PUBLISHED — PRIVATE DRAFT CLEANUP IS PENDING'
      :published.unchanged
       ?'TRANSMISSION ALREADY UP TO DATE // NO PUBLIC COMMIT'
       :promotedMediaReady
        ?'TRANSMISSION PUBLISHED // CHANGES COMMITTED'
        :'TRANSMISSION COMMITTED — NEW MEDIA IS STILL DEPLOYING. PLAYBACK WILL BE AVAILABLE AFTER THE PREVIEW UPDATE.';
     status.textContent=publicationStatus+(post.publish_to_legacy?' // LEGACY WORDPRESS SYNC REQUESTED':'');
    }else{
     if(record._editOfPublished){
      status.textContent='REMOVING PUBLIC VERSION…';
      const unpublished=await window.VHACMSStore.unpublishDraft(record.draft_id);
      record._repoCommitSha=unpublished.privateCommitSha;
      record._editOfPublished=false;
      record._draftData=await window.VHACMSStore.getDraft(record.draft_id);
     }
     record.title=metadata.title;record.slug=metadata.slug;record.categories=metadata.category?[metadata.category]:[];
     record.excerpt=metadata.excerpt;record.media_width=metadata.media_width;record.publish_to_legacy=metadata.publish_to_legacy;record.status='draft';
     record.content_html=state.editorBody;record.updated_at=record._draftData?.updated_at||record.updated_at;
     const liveOutput=Object.fromEntries(['image','audio','video'].map(kind=>[kind,editorMedia[kind].map(item=>({
      ...item,url:item.uploadedDraft?.url||item.url,path:item.uploadedDraft?.path||item.path,
      storage:item.uploadedDraft?.storage||item.storage||'github-private'
     }))]));
     recordStructureOverrides.set(String(record.id),{
      record_id:Number(record.id),transmission_body:state.editorBody,
      prompt_style:'',lyrics_style:'',output_text:'',output_media:liveOutput,
      blocks:state.editorBlocks,updated_at:record.updated_at
     });
     status.textContent='DRAFT SAVED PRIVATELY';
     // Save has returned the Chamber to read-only mode. Stop this editor
     // instance's autosave lifecycle; a later Redesign action creates a new one.
     draftAutosaveStopped=true;draftAutosaveQueued=false;
     if(draftAutosaveTimer){clearTimeout(draftAutosaveTimer);draftAutosaveTimer=null;}
    }
    if(!categoryOrder.includes(metadata.category))categoryOrder.push(metadata.category);
    if(category&&![...category.options].some(option=>option.value===metadata.category)){
     const option=document.createElement('option');option.value=metadata.category;option.textContent=metadata.category;category.append(option);
    }
   }else{
    const outputMedia={};
    for(const kind of ['image','audio','video']){
     const savedItems=[];
     for(const item of editorMedia[kind]){
      if(item.file){
       status.textContent='UPLOADING '+kind.toUpperCase()+' TO GITHUB…';
       const uploaded=await window.VHACMSStore.uploadPublicMedia(record.id,[item.file],kind,record._publicCommitSha||archivePublicHeadSha);
        const media=uploaded[0];if(media.path)uploadedPublicPaths.push(media.path);record._publicCommitSha=media.commitSha||record._publicCommitSha;
        savedItems.push({id:'upload-'+chamberUploadToken(),name:item.name,url:media.url,path:media.path,mime_type:media.mime_type,storage:media.storage||'github-public'});
        item.url=media.url;item.path=media.path;item.storage=media.storage||'github-public';item.file=null;
      }else{
       savedItems.push({
        id:String(item.id||item.path||item.url||chamberUploadToken()),name:String(item.name||record.title),
        url:String(item.url||''),path:String(item.path||''),mime_type:String(item.mime_type||''),
        storage:String(item.storage||'recovered')
       });
      }
     }
     if(mediaTouched[kind]||Array.isArray(oldOutput[kind])||mediaReady)outputMedia[kind]=savedItems;
    }
    const rawEditorHtml=getEditorHTML();
    const pendingBlockUploads=new Map();
    for(const [localUrl,pending] of pendingPublicBlockMedia){
     if(!rawEditorHtml.includes(localUrl))continue;
     status.textContent='UPLOADING '+pending.file.name+' TO GITHUB…';
     const uploaded=await window.VHACMSStore.uploadPublicMedia(record.id,[pending.file],pending.folder,record._publicCommitSha||archivePublicHeadSha);
     const media=uploaded[0];record._publicCommitSha=media.commitSha||record._publicCommitSha;if(media.path)uploadedPublicPaths.push(media.path);
     pendingBlockUploads.set(localUrl,media);
    }
    const rewritePendingUrls=html=>{
     let value=String(html||'');
     for(const [localUrl,media] of pendingBlockUploads)value=value.split(localUrl).join(media.url);
     return value;
    };
    const body=sanitizeTransmissionBody(rewritePendingUrls(rawEditorHtml));
    const blocks=getEditorBlocks(pendingBlockUploads);
    const row={record_id:Number(record.id),transmission_body:body,prompt_style:'',lyrics_style:'',output_text:'',output_media:outputMedia,blocks,updated_at:new Date().toISOString()};
    status.textContent='SAVING HUMAN ARCHIVE STRUCTURE TO GITHUB…';
    const saved=await window.VHACMSStore.savePublicStructure(record.id,row,record._publicCommitSha||archivePublicHeadSha,initialStructureSnapshot.updated_at);
    publicStructureSaved=true;record._publicCommitSha=saved.commitSha;
    releasePendingPublicBlockMedia(pendingBlockUploads);
    recordStructureOverrides.set(String(record.id),row);
    await cleanupBlockMediaUploads(body+'\n'+blocks.map(block=>block.html||'').join('\n'));
    const keepPaths=new Set(['image','audio','video'].flatMap(kind=>Array.isArray(outputMedia[kind])?outputMedia[kind]:[])
     .filter(item=>item&&item.storage==='github-public').map(item=>item.path).filter(Boolean));
    const removedPaths=[...new Set(oldOwnedPaths)].filter(path=>!keepPaths.has(path));
    let cleanupWarning=false;
    if(removedPaths.length){
     try{const removed=await window.VHACMSStore.deletePublicMedia(record.id,removedPaths,record._publicCommitSha);record._publicCommitSha=removed.commitSha||record._publicCommitSha;}
     catch(error){cleanupWarning=true;console.warn('Removed chamber media could not be cleaned from GitHub:',error);}
    }
    status.textContent=cleanupWarning?'CHAMBER SAVED — UNUSED MEDIA CLEANUP NEEDS ATTENTION':'CHAMBER REDESIGNED // CHANGES SAVED';
   }
   blockEditorControllers.forEach(controller=>controller.destroy());
   richEditorController?.destroy();
   if(record.source_type==='transmission'){
    const titleNode=recordChamber?.querySelector('.ha-chamber-title');if(titleNode)titleNode.textContent=record.title;
    const metaNode=recordChamber?.querySelector('.ha-chamber-meta');
    if(metaNode)metaNode.textContent='HA-'+record.year+'-'+String(record.id).padStart(4,'0')+' // '+record.date+' // '+record.categories.join(' / ');
    const shareNode=recordChamber?.querySelector('.ha-chamber-share'),shareStatus=recordChamber?.querySelector('.ha-chamber-share-status');
    if(shareNode&&shareStatus){shareNode.replaceChildren();appendChamberShareActions(shareNode,record,shareStatus);}
    if(hasArchiveIndex){
     const chamberUrl=new URL(archiveHomeUrl.href);chamberUrl.searchParams.set('record',String(record.id));
     history.replaceState(history.state,'',chamberUrl.pathname+chamberUrl.search+chamberUrl.hash);
     render();
    }
   }
   renderRecordStructureView(record,grid,status,editButton,expandButton,closeButton);
  }catch(error){
   if(uploadedPublicPaths.length&&!publicStructureSaved){
    try{const removed=await window.VHACMSStore.deletePublicMedia(record.id,uploadedPublicPaths,record._publicCommitSha);record._publicCommitSha=removed.commitSha||record._publicCommitSha;}
    catch(cleanupError){console.warn('New public media could not be rolled back:',cleanupError);}
   }
   console.error('Human Archive chamber could not be saved:',error);
   if(error?.code==='EDIT_CONFLICT'||error?.status===409)chamberSaveConflict=true;
   status.textContent=chamberSaveConflict?'EDIT CONFLICT — RELOAD BEFORE CONTINUING.':'SAVE FAILED — '+String(error.message||'PLEASE TRY AGAIN');
   save.disabled=false;editButton.disabled=false;if(deleteDraft)deleteDraft.disabled=false;save.textContent='SAVE CHAMBER';
  }
 };

}
function buildRecordChamber(record){
 const shell=makeChamberNode('main','ha-chamber-shell');
 shell.dataset.haChamberLayout='fullscreen-v2';
 const header=makeChamberNode('header','ha-chamber-header');
 const topbar=makeChamberNode('div','ha-chamber-topbar');
 topbar.append(makeChamberNode('span','ha-chamber-mark','EGO // HUMAN ARCHIVE'));
 header.append(topbar);
 const heading=makeChamberNode('div','ha-chamber-heading');
 const meta=makeChamberNode('p','ha-chamber-meta','HA-'+record.year+'-'+String(record.id).padStart(4,'0')+' // '+record.date+' // '+(record.categories||[]).join(' / '));
 heading.append(meta);header.append(heading);
 const titleRow=makeChamberNode('div','ha-chamber-title-row');
 const title=makeChamberNode('h2','ha-chamber-title',record.title);
 const expand=makeChamberNode('button','ha-chamber-expand-all','SEAL ALL ↑');expand.type='button';
 expand.setAttribute('aria-expanded','true');expand.setAttribute('aria-label','Retract all chamber sections');
 titleRow.append(title,expand);
 const main=shell;
 const shareRow=makeChamberNode('div','ha-chamber-share-row');
 const share=makeChamberNode('div','ha-chamber-share','');
 const shareStatus=makeChamberNode('span','ha-chamber-share-status','');
 appendChamberShareActions(share,record,shareStatus);
 const actions=makeChamberNode('div','ha-chamber-topbar-actions');
 actions.setAttribute('aria-label','Chamber controls');
 const edit=makeChamberNode('button','ha-chamber-edit','REDESIGN CHAMBER');
 edit.type='button';edit.hidden=!archiveAdmin||!archiveWriteReady;edit.setAttribute('aria-label','Redesign this archive chamber');
 const close=makeChamberNode('button','ha-chamber-close','CLOSE ✕');
 close.type='button';close.setAttribute('aria-label','Close record chamber');
 actions.append(edit,close);
 shareRow.append(share,shareStatus,actions);main.append(shareRow);
 main.append(titleRow);
 const grid=makeChamberNode('div','ha-chamber-grid');main.append(grid);
 renderRecordStructureView(record,grid,shareStatus,edit,expand,close);
 expand.addEventListener('click',()=>{
  const disclosures=[...grid.querySelectorAll('details[data-ha-disclosure]')];
  const shouldOpen=!disclosures.every(item=>item.open);
  disclosures.forEach(item=>{item.open=shouldOpen;});
  syncChamberExpandButton(grid,expand);
 });
 // The view renderer assigns the shared REDESIGN / CLOSE actions.
 const footer=makeChamberNode('footer','ha-chamber-footer');
 const source=safeExternalUrl(record.url,new Set(['emanuelstefancu.wordpress.com']));
 if(source){const link=makeChamberNode('a','ha-chamber-source','OPEN ORIGINAL SOURCE ↗');link.href=source;link.target='_blank';link.rel='noopener noreferrer';footer.append(link);}
 footer.append(makeChamberNode('span','ha-chamber-footer-note','NO TRACE IS EVER THE WHOLE PERSON.'));
 main.append(footer);shell.prepend(header);
 // Defensively remove the former inner content wrapper from cached/legacy structures.
 const legacyMain=shell.querySelector(':scope > .ha-chamber-main');
 if(legacyMain){
  while(legacyMain.firstChild)shell.insertBefore(legacyMain.firstChild,legacyMain);
  legacyMain.remove();
 }
 return shell;
}
let chamberCloseRequestedByUser=false;
async function closeRecordChamberSafely(){
 if(!recordChamber?.open){if(window.parent!==window)window.parent.postMessage({type:'VHA_TRANSMISSION_EDITOR_CLOSED'},window.location.origin);return;}
 if(chamberSaveConflict){
  const discard=window.confirm('A newer version was saved in another tab. This tab has unsaved changes that cannot be merged safely. Close this chamber and discard this tab’s changes?');
  if(!discard){if(window.parent!==window)window.parent.postMessage({type:'VHA_TRANSMISSION_EDITOR_CLOSE_FAILED'},window.location.origin);return;}
  chamberCloseRequestedByUser=true;recordChamber.close();return;
 }
 try{
  const flushed=await flushActiveChamberAutosave();
  if(flushed===false){if(window.parent!==window)window.parent.postMessage({type:'VHA_TRANSMISSION_EDITOR_CLOSE_FAILED'},window.location.origin);return;}
  chamberCloseRequestedByUser=true;recordChamber.close();
 }catch(error){
  console.error('Human Archive chamber could not close safely:',error);
  if(window.parent!==window)window.parent.postMessage({type:'VHA_TRANSMISSION_EDITOR_CLOSE_FAILED'},window.location.origin);
 }
}
function ensureRecordChamber(){
 if(recordChamber)return recordChamber;
 recordChamber=makeChamberNode('dialog','ha-record-chamber');
 recordChamber.setAttribute('aria-label','Human Archive record chamber');
 recordChamber.addEventListener('cancel',event=>{
   event.preventDefault();
   // The media picker is a nested interaction. Escape/cancel should dismiss
   // that picker first, never close the entire archive Chamber.
   const mediaPicker=recordChamber.querySelector('.ha-media-picker');
   if(mediaPicker){mediaPicker.remove();return;}
   closeRecordChamberSafely();
  });
 let backdropPointerStart=null;
 recordChamber.addEventListener('pointerdown',event=>{
  backdropPointerStart=event.isPrimary&&event.target===recordChamber
   ?{id:event.pointerId,x:event.clientX,y:event.clientY}:null;
 });
 recordChamber.addEventListener('pointerup',event=>{
  const start=backdropPointerStart;backdropPointerStart=null;
  if(!start||start.id!==event.pointerId||event.target!==recordChamber)return;
  if(Math.hypot(event.clientX-start.x,event.clientY-start.y)>8)return;
  closeRecordChamberSafely();
 });
 recordChamber.addEventListener('pointercancel',event=>{
  if(backdropPointerStart?.id===event.pointerId)backdropPointerStart=null;
 });
 recordChamber.addEventListener('close',()=>{
  releaseActiveChamberLocalMedia();
  releaseActiveChamberLocalMedia=()=>{};
  document.body.classList.remove('ha-chamber-open');
  if(chamberCloseRequestedByUser&&window.parent!==window)window.parent.postMessage({type:'VHA_TRANSMISSION_EDITOR_CLOSED'},window.location.origin);
  chamberCloseRequestedByUser=false;
  if(hasArchiveIndex)history.replaceState(history.state,'',archiveHomeUrl.pathname+archiveHomeUrl.hash);
  else{
   const url=new URL(window.location.href);
   url.searchParams.delete('record');url.searchParams.delete('post');url.searchParams.delete('slug');
   history.replaceState(history.state,'',url.pathname+url.search+url.hash);
  }
  // A direct-link route hides the archive shell before first paint. Restore it
  // after closing the Chamber, unless another record deep link is still active.
  const remainingParams=new URLSearchParams(window.location.search);
  if(!remainingParams.has('record')&&!remainingParams.has('slug'))document.documentElement.classList.remove('ha-direct-record-route');
  if(recordChamberReturnFocus?.isConnected)recordChamberReturnFocus.focus();
  recordChamberReturnFocus=null;
 });
 window.addEventListener('message',event=>{
  if(event.origin!==window.location.origin||event.source!==window.parent||event.data?.type!=='VHA_TRANSMISSION_EDITOR_CLOSE_REQUEST')return;
  closeRecordChamberSafely();
 });
 document.body.append(recordChamber);return recordChamber;
}
function openArchiveRecordChamber(record,trigger,openInEditor=false){
 if(!record||(!record.isNew&&!records.some(item=>String(item.id)===String(record.id))))return;
 chamberSaveConflict=false;
 const dialog=ensureRecordChamber();if(dialog.open)dialog.close();
 dialog.replaceChildren(buildRecordChamber(record));chamberRecordId=String(record.id);recordChamberReturnFocus=trigger||null;
 if(!record.isNew){
  const url=hasArchiveIndex?new URL(archiveHomeUrl.href):new URL(window.location.href);
  url.searchParams.set('record',String(record.id));url.searchParams.delete('post');
  history.replaceState(history.state,'',url.pathname+url.search+url.hash);
 }
 document.body.classList.add('ha-chamber-open');
 try{
  dialog.showModal();
  if(openInEditor){
   if(!archiveAdmin||!archiveWriteReady||!archiveUserId)throw new Error('GITHUB OWNER SESSION REQUIRED');
   const grid=dialog.querySelector('.ha-chamber-grid');
   const status=dialog.querySelector('.ha-chamber-share-status');
   const editButton=dialog.querySelector('.ha-chamber-edit');
   const expandButton=dialog.querySelector('.ha-chamber-expand-all');
   const saveButton=dialog.querySelector('.ha-chamber-close');
   if(!grid||!status||!editButton||!saveButton)throw new Error('The new Transmission editor controls could not be initialized.');
   renderRecordStructureEditor(record,grid,status,editButton,expandButton,saveButton);
   editButton.className='ha-chamber-edit';editButton.hidden=false;editButton.disabled=false;
   editButton.textContent='DISCARD';editButton.setAttribute('aria-label','Discard editor changes');
   saveButton.className='ha-chamber-close ha-chamber-save';saveButton.disabled=false;
   saveButton.textContent='SAVE CHAMBER';saveButton.setAttribute('aria-label','Save chamber changes');
  }
 }catch(error){document.body.classList.remove('ha-chamber-open');console.error('Could not open the Human Archive chamber:',error);}
}
function openRequestedRecordFromUrl(){
 const params=new URLSearchParams(window.location.search);
 const requestedSlug=params.get('slug');
 const requestedId=params.get('record');
 if(!requestedSlug&&!requestedId){document.documentElement.classList.remove('ha-direct-record-route');return false;}
 const record=requestedSlug?records.find(item=>item.slug===requestedSlug):(requestedId&&/^[0-9]+$/.test(requestedId)?records.find(item=>String(item.id)===requestedId):null);
 if(!record){document.documentElement.classList.remove('ha-direct-record-route');return false;}
 // Deep links open the Chamber immediately; do not render/filter/scroll the archive index first.
 document.documentElement.classList.add('ha-direct-record-route');
 if(recordChamber?.open&&chamberRecordId===String(record.id))return true;
 openArchiveRecordChamber(record,null);
 return true;
}
async function createHumanArchiveTransmission(trigger){
 if(recordChamber?.open){recordChamber.focus();return;}
 if(!archiveAdmin||!archiveWriteReady||!window.VHACMSStore||!archiveUserId){
  if(createTransmissionStatus)createTransmissionStatus.textContent='GITHUB OWNER SESSION REQUIRED';return;
 }
 if(createTransmissionStatus)createTransmissionStatus.textContent='CREATING PRIVATE TRANSMISSION DRAFT…';
 try{
  const draft=await window.VHACMSStore.createDraft({
   title:'Untitled Transmission',slug:'untitled-transmission',category:'THE TRANSFORMATION',excerpt:'',media_width:100,publish_to_legacy:false
  });
  const now=draft.created_at||new Date().toISOString(),date=String(now).slice(0,10);
  const record={
   id:Number(draft.record_id),post_id:draft.post_id,draft_id:draft.draft_id,
   source_type:'transmission',title:draft.metadata.title,slug:draft.metadata.slug,
   categories:[draft.metadata.category],excerpt:draft.metadata.excerpt||'',
   content_html:draft.content.transmission_body||'',status:'draft',media_items:[],
   media_width:draft.metadata.media_width||100,publish_to_legacy:Boolean(draft.metadata.publish_to_legacy),created_at:now,updated_at:draft.updated_at,
   published_at:null,date,year:date.slice(0,4),url:'',
   archiveIdentifier:'HA-'+date.slice(0,4)+'-'+String(draft.record_id).padStart(4,'0'),
   isNew:true,_repoCommitSha:draft._repoCommitSha,_draftData:draft,_publicCommitSha:archivePublicHeadSha
  };
  record.draft_id=draft.draft_id;
  records=records.filter(item=>String(item.id)!==String(record.id));
  records.push(record);
  recordStructureOverrides.set(String(record.id),{
   record_id:record.id,transmission_body:'',prompt_style:'',lyrics_style:'',output_text:'',
   output_media:{image:[],audio:[],video:[]},blocks:[],updated_at:draft.updated_at
  });
  if(hasArchiveIndex){if(!categoryOrder.includes(record.categories[0]))categoryOrder.push(record.categories[0]);render();}
  openArchiveRecordChamber(record,trigger||newTransmissionButton,true);
  if(createTransmissionStatus)createTransmissionStatus.textContent='NEW TRANSMISSION // PRIVATE DRAFT CREATED';
  recordChamber?.querySelector('[name="title"]')?.focus({preventScroll:true});
 }catch(error){
  console.error('A private Transmission draft could not be created:',error);
  if(createTransmissionStatus)createTransmissionStatus.textContent='DRAFT CREATION FAILED — '+String(error.message||'INITIALIZE THE PRIVATE SEQUENCE IN ADMIN FIRST');
 }
}
async function initArchiveFeatures(){
 await prepareArchiveAdmin();
 const chamberEditButton=recordChamber?.querySelector('.ha-chamber-edit');
 if(chamberEditButton)chamberEditButton.hidden=!archiveAdmin||!archiveWriteReady;
 if(newTransmissionButton){
  newTransmissionButton.hidden=!archiveAdmin||!archiveWriteReady;
  newTransmissionButton.disabled=!archiveAdmin||!archiveWriteReady;
  if(!newTransmissionButton.dataset.githubHandlerBound){
   newTransmissionButton.dataset.githubHandlerBound='true';
   newTransmissionButton.addEventListener('click',createHumanArchiveTransmission);
  }
 }
 if(hasArchiveIndex)await Promise.all([loadArchiveFavorites(),loadRecordStructureOverrides(),loadTransmissionRecords()]);
 if(window.VHAGitHub&&!archiveAuthBound){
  archiveAuthBound=true;
  window.VHAGitHub.onAuthStateChange(async(_event,session)=>{
   await prepareArchiveAdmin(session);
   if(newTransmissionButton){newTransmissionButton.hidden=!archiveAdmin||!archiveWriteReady;newTransmissionButton.disabled=!archiveAdmin||!archiveWriteReady;}
   if(hasArchiveIndex){
    await loadArchiveFavorites();
    await loadTransmissionRecords();
    render();
    syncFavoriteControls();
   }
   const chamberEditButton=recordChamber?.querySelector('.ha-chamber-edit');
   if(chamberEditButton)chamberEditButton.hidden=!archiveAdmin||!archiveWriteReady;
  });
 }
 if(hasArchiveIndex){
  render();
  syncFavoriteControls();
  openRequestedRecordFromUrl();
 }
}
function formatHumanArchiveNicheCode(record){
 return window.VHAArchiveCard.formatNicheCode(record);
}
function makeEntry(record,index){
 const typePrefix=record?.source_type==='transmission'?'T-':'HA-';
 return window.VHAArchiveCard.create(record,{
  index,
  contentId:'ha-record-'+record.id,
  contentClass:typePrefix==='T-'?'T-entry-content':'HA-entry-content',
  wrapperClass:'ha-record-card '+(typePrefix==='T-'?'T-record-card':'HA-record-card'),
  canFavorite:archiveAdmin&&archiveWriteReady,
  isFavorite:favoriteRecordIds.has(String(record.id)),
  favoriteId:record.id,
  onChamber:async chamber=>{
   chamber.disabled=true;
   try{await hydratePrivateDraftMediaForRecord(record);openArchiveRecordChamber(record,chamber);}
   catch(error){console.error('Private record media could not be loaded before opening the chamber:',error);}
   finally{chamber.disabled=false;}
  },
  onFavorite:button=>toggleArchiveFavorite(record.id,button),
  onExpand:content=>hydrateArchiveCardContent(record,content)
 });
}

function render(){
 if(!hasArchiveIndex)return;
 const query=clean(search.value),selectedYear=year.value,selectedCategory=category.value;
 const filtered=records.filter(r=>(!selectedYear||r.year===selectedYear)&&(!query||[r.title,r.excerpt,r.year,r.date,r.id,...(r.categories||[]),searchableBody(r)].some(v=>clean(v).includes(query))));
 const visible=filtered.filter(r=>!selectedCategory||(r.categories||[]).includes(selectedCategory));
 const groups=selectedCategory?[selectedCategory]:categoryOrder.filter(name=>visible.some(r=>(r.categories||[]).includes(name)));
 count.textContent=visible.length+' / '+records.length+' RECORDS';list.replaceChildren();
 if(!visible.length){const empty=document.createElement('p');empty.className='ha-empty';empty.textContent='NO RECORDS MATCH THIS SEARCH. TRY ANOTHER CATEGORY, WORD OR YEAR.';list.append(empty);return;}
 const fragment=document.createDocumentFragment();
 groups.forEach(name=>{
  const items=visible.filter(r=>(r.categories||[]).includes(name)).sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);if(!items.length)return;
  const section=document.createElement('section');section.className='ha-category-group';section.dataset.category=name;
  const heading=document.createElement('div');heading.className='ha-category-heading';const toggle=document.createElement('button');toggle.type='button';toggle.className='ha-category-toggle';toggle.setAttribute('aria-expanded',String(expandedCategories.has(name)));const h=document.createElement('span');h.className='ha-category-title';h.textContent=name;const marker=document.createElement('span');marker.className='ha-category-marker';marker.setAttribute('aria-hidden','true');marker.textContent=expandedCategories.has(name)?'−':'+';const total=document.createElement('span');total.className='ha-category-total';total.textContent=String(items.length).padStart(2,'0')+' RECORDS';toggle.append(h,marker);heading.append(toggle,total);section.append(heading);
  const entries=document.createElement('div');entries.className='ha-category-entries';entries.hidden=!expandedCategories.has(name);
  items.forEach((r,i)=>{
   try{entries.append(makeEntry(r,i));}
   catch(error){
    console.error('A Human Archive record could not be fully rendered:',r?.id,r?.title,error);
    const fallback=document.createElement('article');const fallbackType=r?.source_type==='transmission'?'T-':'HA-';fallback.className='ha-record-card '+(fallbackType==='T-'?'T-record-card':'HA-record-card');fallback.dataset.haRecordId=String(r?.id??'');
    const title=document.createElement('strong');title.className='ha-entry';title.textContent=String(r?.title||'Untitled record');
    const code=document.createElement('small');code.className='ha-entry-code';code.textContent=formatHumanArchiveNicheCode(r);
    fallback.append(code,title);entries.append(fallback);
   }
  });
  toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));entries.hidden=!open;marker.textContent=open?'−':'+';if(open)expandedCategories.add(name);else expandedCategories.delete(name)});section.append(entries);fragment.append(section);
 });
 list.append(fragment);
}
function setMediaStatus(text,isReady){
 if(!mediaStatus)return;
 mediaStatus.hidden=false;mediaStatus.textContent=text;mediaStatus.classList.toggle('is-ready',Boolean(isReady));
}
async function fetchArchiveJson(path,required=false){
 const attempts=required?3:1;
 let lastError=null;
 for(let attempt=0;attempt<attempts;attempt++){
  try{
   const response=await fetch(path,{credentials:'same-origin',cache:'no-store'});
   if(!response.ok)throw new Error(path+' returned HTTP '+response.status);
   return await response.json();
  }catch(error){
   lastError=error;
   if(!required){console.warn('Optional Human Archive file could not be loaded:',path,error);return null;}
   if(attempt+1<attempts)await new Promise(resolve=>window.setTimeout(resolve,350*(attempt+1)));
  }
 }
 throw new Error('Could not load '+path+' after '+attempts+' attempts: '+(lastError?.message||'Unknown error'));
}
async function init(){
 try{
  const collection=await fetchArchiveJson('../content/human-archive.json',true);
  if(!collection||!Array.isArray(collection.records)||collection.record_count!==collection.records.length||!collection.media_manifest||!collection.editor_structures)throw new Error('Invalid canonical Human Archive collection');
  const manifest=collection.media_manifest;
  recordStructureOverrides=new Map(collection.editor_structures.map(item=>[String(item.record_id),item]));
  const data=collection.records.map(item=>({...item,canonical_id:item.id,id:Number(item.legacy_id)}));
  records=assignArchiveSlugs(data.filter(r=>r&&typeof r.title==='string'&&typeof r.year==='string'&&typeof r.date==='string'&&Number.isSafeInteger(r.id)&&typeof r.url==='string'&&Array.isArray(r.categories)));
  if(records.length!==collection.record_count)throw new Error('The canonical Human Archive collection is incomplete');
  if(manifest&&Array.isArray(manifest.items)&&manifest.item_count===manifest.items.length){
   mediaItems=manifest.items.filter(item=>item&&(item.source_type!=='external-inline-reference'||item.recovery_status==='verified')&&Array.isArray(item.post_ids)&&item.post_ids.length&&String(item.local_path||item.storage_path||'').split('/').pop());
   mediaHashByPath.clear();mediaReady=mediaItems.length>0;
   if(mediaReady){
    for(const item of mediaItems){
     const keys=[item.source_url,...(item.aliases||[])].map(urlKey).filter(Boolean);
     keys.forEach(key=>mediaMap.set(key,item));
     (item.post_ids||[]).forEach(id=>{if(!mediaByPost.has(id))mediaByPost.set(id,[]);mediaByPost.get(id).push(item);});
    }
    const externalCount=manifest.items.length-mediaItems.length;
    setMediaStatus('GITHUB MEDIA VERIFIED // '+mediaItems.length+' LOCAL FILES // '+externalCount+' EXTERNAL REFERENCES NOT MIRRORED',true);
   }else setMediaStatus('MEDIA INVENTORY UNAVAILABLE // LOCAL TEXT REMAINS AVAILABLE',false);
  }else if(manifest)setMediaStatus('MEDIA INVENTORY UNAVAILABLE // LOCAL TEXT REMAINS AVAILABLE',false);
  else setMediaStatus('MEDIA INVENTORY TEMPORARILY UNAVAILABLE // LOCAL TEXT REMAINS AVAILABLE',false);
  categoryOrder.filter(name=>records.some(r=>r.categories.includes(name))).forEach(name=>{expandedCategories.add(name);const option=document.createElement('option');option.value=name;option.textContent=name;category.append(option)});
  const directRecordOpened=openRequestedRecordFromUrl();
  if(!directRecordOpened)render();
  try{await initArchiveFeatures();}
  catch(error){console.error('Human Archive interactive features failed:',error);openRequestedRecordFromUrl();}
 }catch(error){console.error('Human Archive local index failed:',error);list.textContent='THE LOCAL ARCHIVE COULD NOT BE LOADED. PLEASE REFRESH IN A MOMENT.';count.textContent='LOCAL ARCHIVE UNAVAILABLE';}
}
window.__vhaArchiveChamberControllerLoaded=true;
window.addEventListener('VHA_OPEN_NEW_TRANSMISSION',async event=>{
 try{
  await window.__vhaArchiveChamberReady;
  if(!archiveAdmin||!archiveWriteReady||!archiveUserId){
   console.warn('New Transmission was requested without an active archive administrator session.');
   return;
  }
  createHumanArchiveTransmission(event.detail?.trigger||null);
 }catch(error){console.error('The shared Transmission editor could not open:',error);}
});
window.addEventListener('VHA_OPEN_EXISTING_TRANSMISSION',async event=>{
 const slug=String(event.detail?.slug||'').trim();
 const trigger=event.detail?.trigger||null;
 try{
  await window.__vhaArchiveChamberReady;
  await ensureStandaloneTransmissionRecords();
  const record=records.find(item=>item.source_type==='transmission'&&item.slug===slug);
  if(!record)throw new Error('This Transmission is unavailable. It may have been unpublished or removed.');
  if(event.detail?.edit&&(!archiveAdmin||!archiveWriteReady||!window.VHACMSStore))throw new Error('GITHUB OWNER SESSION REQUIRED.');
  if(event.detail?.edit&&record.source_type==='transmission'&&record.status==='published'&&!record.draft_id){
   const draft=await window.VHACMSStore.createEditDraft(record.post_id);
   record.draft_id=draft.draft_id;record._draftData=draft;record._repoCommitSha=draft._repoCommitSha;
   record._editOfPublished=true;record.isNew=false;record.draft_source='existing';record.status='published';
   record.title=draft.metadata.title;record.slug=draft.metadata.slug;record.categories=[draft.metadata.category];
   record.excerpt=draft.metadata.excerpt;record.media_width=draft.metadata.media_width;
   record.publish_to_legacy=Boolean(draft.metadata.publish_to_legacy);
   record.content_html=draft.content.transmission_body||record.content_html;
   recordStructureOverrides.set(String(record.id),{
    record_id:Number(record.id),transmission_body:draft.content.transmission_body||record.content_html,
    prompt_style:draft.content.prompt_style||'',lyrics_style:draft.content.lyrics_style||'',output_text:draft.content.output_text||'',
    output_media:draft.content.output_media||{},blocks:draft.content.blocks||[],updated_at:draft.updated_at
   });
  }
  await hydratePrivateDraftMediaForRecord(record);
  openArchiveRecordChamber(record,trigger,Boolean(event.detail?.edit));
 }catch(error){
  console.error('The shared Transmission chamber could not be opened:',error);
  window.dispatchEvent(new CustomEvent('VHA_TRANSMISSION_CHAMBER_ERROR',{detail:{message:String(error?.message||'The chamber could not be opened.'),trigger}}));
 }
});
if(hasArchiveIndex){
 bindEgoPortraitViewer();
 search.addEventListener('input',render);year.addEventListener('change',render);category.addEventListener('change',render);
 window.__vhaArchiveChamberReady=init();
}else{
 window.__vhaArchiveChamberReady=initArchiveFeatures();
}
})();