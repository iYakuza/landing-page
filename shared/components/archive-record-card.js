/* Shared Human Archive record-card renderer and interaction path. */
(() => {
  const handlers = new Map();
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[char]));
  function formatNicheCode(record) {
    const stamp=String(record?.published_at||record?.created_at||record?.date||'').trim();
    const hasTime=/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(stamp);
    const dateOnly=stamp.match(/^\d{4}-\d{2}-\d{2}/)?.[0]||'';
    const value=new Date(hasTime?stamp:(dateOnly?dateOnly+'T12:00:00Z':''));
    const prefix=record?.source_type==='transmission'?'T-':'HA-';
    if(Number.isNaN(value.getTime()))return prefix+'DATE NOT RECORDED, TIME NOT RECORDED / '+String(record?.slug||'SLUG NOT RECORDED');
    const zone=hasTime?'Europe/Rome':'UTC';
    const dateLabel=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:zone}).format(value).toUpperCase();
    const timeLabel=hasTime?new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZone:'Europe/Rome'}).format(value):'TIME NOT RECORDED';
    return prefix+dateLabel+', '+timeLabel+' / '+String(record?.slug||'SLUG NOT RECORDED');
  }
  function render(record,options={}) {
    const prefix=record?.source_type==='transmission'?'T-':'HA-';
    const key=prefix+String(record?.id??record?.slug??'unknown');
    handlers.set(key,{record,...options});
    const id=String(record?.id??''),title=String(record?.title||'Untitled record'),date=String(record?.date||''),slug=String(record?.slug||'');
    const code=formatNicheCode(record),favoriteId=options.favoriteId===undefined?id:String(options.favoriteId??'');
    const hasFavorite=favoriteId!=='',contentId=String(options.contentId||('ha-record-'+id));
    const wrapperClass=String(options.wrapperClass||('ha-record-card '+(prefix==='T-'?'T-record-card':'HA-record-card')));
    const contentClass=String(options.contentClass||(prefix==='T-'?'T-entry-content':'HA-entry-content'));
    const wrapperId=options.wrapperId?' id="'+escapeHtml(options.wrapperId)+'"':'';
    const postType=options.postType?' data-post-type="'+escapeHtml(options.postType)+'"':'';
    const recordId=options.recordId===undefined?id:String(options.recordId);
    const postToggle=options.postSlug?' data-post-toggle="'+escapeHtml(options.postSlug)+'"':'';
    const favoriteButton=hasFavorite?'<button type="button" class="ha-favorite-toggle" data-ha-card-favorite data-ha-favorite-id="'+escapeHtml(favoriteId)+'" aria-pressed="'+String(Boolean(options.isFavorite))+'" aria-label="'+(options.isFavorite?'Remove author favourite':'Mark as favourite')+'" title="'+(options.favoriteSaveError?'SAVE FAILED — ACTIVATE TO RETRY':(options.isFavorite?'REMOVE AUTHOR FAVOURITE':'MARK AS FAVOURITE'))+'"'+(options.canFavorite?'':' hidden')+'>'+(options.isFavorite?'★':'☆')+'</button>':'';
    const starPath='<svg viewBox="0 0 40 40" focusable="false"><path d="M20 1 24.8 14.2 39 15.2 28 24.1 31.5 38 20 30.4 8.5 38 12 24.1 1 15.2 15.2 14.2Z"></path></svg>';
    const favoriteMark='<span class="ha-favorite-mark"'+(hasFavorite?' data-ha-favorite-mark="'+escapeHtml(favoriteId)+'"':'')+' aria-hidden="true"'+(options.isFavorite?'':' hidden')+'>'+starPath+'</span>';
    const contentHTML=options.contentHTML==null?'':String(options.contentHTML);
    const hydrated=options.contentHTML!=null?' data-hydrated="true"':'';
    return '<article class="'+escapeHtml(wrapperClass)+'" data-ha-card-key="'+escapeHtml(key)+'" data-ha-record-id="'+escapeHtml(recordId)+'"'+wrapperId+postType+' data-record="'+escapeHtml(code)+'" style="--entry-order:'+Math.max(0,Number(options.index)||0)+'">'+
      '<button type="button" class="ha-entry" data-ha-card-toggle'+postToggle+' aria-expanded="false" aria-controls="'+escapeHtml(contentId)+'" aria-label="Read local archive record: '+escapeHtml(title)+', '+escapeHtml(date)+'">'+
      '<span class="ha-entry-top"><small class="ha-entry-code">'+escapeHtml(code)+'</small></span><strong>'+escapeHtml(title)+'</strong>'+
      '<span class="ha-entry-bottom"><small class="ha-entry-id">ID // '+escapeHtml(record.post_id||record.id)+'</small><span data-ha-card-label>ACCESS NICHE ↓</span></span>'+favoriteMark+'</button>'+
      '<div class="ha-entry-quick-actions '+escapeHtml(prefix==='T-'?'T-entry-actions':'HA-entry-actions')+'" hidden><button type="button" class="ha-entry-chamber" data-ha-card-chamber>ENTER THE CHAMBER ↗</button>'+favoriteButton+'</div>'+
      '<div class="ha-entry-content '+escapeHtml(contentClass)+'" id="'+escapeHtml(contentId)+'"'+postType+' hidden'+hydrated+'>'+contentHTML+'</div></article>';
  }
  function create(record,options={}) {
    const template=document.createElement('template');template.innerHTML=render(record,options);return template.content.firstElementChild;
  }
  async function setExpanded(article,open) {
    if(!article)return;
    const toggle=article.querySelector('[data-ha-card-toggle]'),content=article.querySelector('.ha-entry-content'),actions=article.querySelector('.ha-entry-quick-actions');
    if(!toggle||!content)return;
    content.hidden=!open;toggle.setAttribute('aria-expanded',String(Boolean(open)));
    const label=toggle.querySelector('[data-ha-card-label]');if(label)label.textContent=open?'EXIT NICHE ↑':'ACCESS NICHE ↓';
    if(actions)actions.hidden=!open;
    if(!open||content.dataset.hydrated==='true')return;
    const options=handlers.get(article.dataset.haCardKey);
    if(!options?.onExpand){content.dataset.hydrated='true';return;}
    toggle.disabled=true;
    try{await options.onExpand(content,options.record);content.dataset.hydrated='true';}
    catch(error){console.error('Archive card content could not be loaded:',options.record?.id,error);content.replaceChildren(Object.assign(document.createElement('p'),{className:'ha-media-unavailable',textContent:'THIS RECORD COULD NOT BE LOADED. PLEASE TRY AGAIN.'}));}
    finally{toggle.disabled=false;}
  }
  document.addEventListener('click',event=>{
    const toggle=event.target.closest?.('[data-ha-card-toggle]');
    if(toggle){event.preventDefault();void setExpanded(toggle.closest('.ha-record-card'),toggle.getAttribute('aria-expanded')!=='true');return;}
    const chamber=event.target.closest?.('[data-ha-card-chamber]');
    if(chamber){event.preventDefault();const options=handlers.get(chamber.closest('.ha-record-card')?.dataset.haCardKey);if(options?.onChamber)void options.onChamber(chamber,options.record);return;}
    const favorite=event.target.closest?.('[data-ha-card-favorite]');
    if(favorite){event.preventDefault();event.stopPropagation();const options=handlers.get(favorite.closest('.ha-record-card')?.dataset.haCardKey);if(options?.onFavorite)void options.onFavorite(favorite,options.record);}
  });
  window.VHAArchiveCard={create,render,setExpanded,formatNicheCode};
})();
