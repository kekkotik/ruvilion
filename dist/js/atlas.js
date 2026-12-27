function placeLink(p,context=false){
  const kind=context&&p.realm?displayName(p.realm)+' · '+tr(p.type):tr(p.type);
  const symbol=isSettlement(p)?'<span class="sample '+p.type.toLowerCase()+'"></span>':icon(featureIcon(p),19);
  return '<a href="#place/'+p.id+'" class="item-link">'+symbol+displayName(p)+'<small>'+kind+'</small></a>';
}
function buildCards(){
  $('#cards').innerHTML=realms.map(r=>{
    const position=clamp((r.x/W-.155)*145,0,100)+'% '+clamp((r.y/H-.125)*137,0,100)+'%';
    return '<a class="realm-card" href="#place/'+r.id+'" style="--field:'+r.color+';--pos:'+position+'">'+
      '<div class="crop"></div>'+heraldry(r)+'<div class="card-body"><h2>'+displayName(r)+'</h2><em>'+tr(r.title)+'</em>'+
      '<p>'+tr('Capital')+' · '+displayName(r.capital)+'<br>'+format(r.population)+' '+tr('inhabitants')+'</p><span class="type">'+icon('atlas',17)+tr('View on map')+'</span></div></a>';
  }).join('');
}
function stats(rows){
  return '<dl>'+rows.map(([k,v])=>'<div class="stat"><dt>'+tr(k)+'</dt><dd>'+tr(v)+'</dd></div>').join('')+'</dl>';
}
function nearby(p){
  const others=p.realm.places.filter(v=>v!==p&&isSettlement(v))
    .map(v=>({v,d:Math.hypot(v.x-p.x,v.y-p.y)})).sort((a,b)=>a.d-b.d).slice(0,3);
  return '<h3 class="neighbours">'+tr('Nearby settlements')+'</h3>'+others.map(({v,d})=>
    '<a class="item-link" href="#place/'+v.id+'"><span class="sample '+v.type.toLowerCase()+'"></span>'+displayName(v)+
    '<small>≈ '+format(Math.round(d*(plate?.kmPerUnit||12)))+' '+tr('km')+'</small></a>').join('');
}
function realmInfo(r){
  const groups=['City','Village','Landmarks'];
  return placeLink(r.capital)+stats([['Population',format(r.population)],['Area',format(r.area)+' '+tr('km')+'²'],['Government',r.government],['Resources',r.resources]])+
    '<details><summary>'+tr('Realm profile')+'</summary>'+
    stats([['Peoples',r.peoples],['Faith',r.faith],['Annual budget',format(r.budget)],['Army size',format(r.army)],['Army quality',r.quality+'/100'],['Stability',r.stability+'/100'],['Technology',r.technology+'/100'],['Infrastructure',r.infrastructure+'/100']])+'</details>'+
    profileDetails(r)+groups.map(g=>{
      const ps=r.places.filter(p=>g==='Landmarks'?!isSettlement(p):p.type===g);
      return '<details><summary>'+tr({City:'Cities',Village:'Villages'}[g]||g)+' ('+ps.length+')</summary>'+ps.map(p=>placeLink(p)).join('')+'</details>';
    }).join('');
}
function profileDetails(r,buildingOnly=false){
  return r.profile.slice(0,buildingOnly?1:4).map((text,i)=>
    '<details class="profile"><summary>'+tr(chapters[i])+'</summary><p>'+tr(text)+'</p></details>').join('');
}
function localFacts(p,r){
  const rows=[['Local trade',r.resources]];
  if(p.site){
    const {waterway,landform}=p.site;
    const water=waterway?tr({Sea:'Sea coast',River:'Riverbank',Lake:'Lakeshore'}[waterway.type]):'';
    rows.unshift(['Terrain',[tr(landform),water].filter(Boolean).join(' · ')]);
  }
  return stats(rows)+(isSettlement(p)?profileDetails(r,true):'');
}
function showDetail(p){
  const panel=$('#detail'),r=p.realm|| (p.type==='Realm'?p:null);
  panel.innerHTML='<button class="close plain" aria-label="'+tr('Close place details')+'">'+icon('close')+'</button>'+
    '<div class="type">'+(r?heraldry(r):icon('river',28))+tr(p.type)+'</div><h2>'+displayName(p)+'</h2>'+
    (p.realm?'<a class="sub" href="#place/'+r.id+'">'+displayName(r)+'</a>':p.title?'<em>'+tr(p.title)+'</em>':'')+
    (isSettlement(p)?'<button id="town-photo" title="'+tr('Explore streets')+'"><canvas id="portrait" width="720" height="388"></canvas><span>'+icon('expand',15)+tr('Explore streets')+'</span></button><div id="town-sites"></div>':'')+
    '<p>'+story(p)+'</p>'+(p.id==='valley-of-death'?'<a class="item-link" href="#place/highfell/flowers">'+icon('leaf',20)+tr('Blood flowers')+'</a>':'')+(r===p?realmInfo(p):r?localFacts(p,r)+nearby(p):
      '<a class="item-link" href="#realms">'+icon('realms')+tr('Browse the realms')+'</a>');
  if(isSettlement(p))$('#town-photo').onclick=toggleTownCard;
  panel.hidden=false;panel.scrollTop=0;
  panel.querySelector('button').onclick=closeDetail;
  panel.querySelector('button').focus({preventScroll:true});
  if(!reduce.matches)panel.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:300});
}
function choose(p){
  hideTip();
  const target='#place/'+p.id;
  if(location.hash===target)route();else location.hash=target;
}
function closeDetail(){
  if(!selected)return;
  location.hash='atlas';
  stage.focus({preventScroll:true});
}
function route(){
  const [key,id]=location.hash.slice(1).split('/');
  const page=['realms','chronicle'].includes(key)?key:'atlas';
  const wasHidden=atlas.hidden;
  leaveTown();
  $('#mode').hidden=!!plate&&!renderGL;
  for(const el of $$('main > section'))el.hidden=el.id!==page;
  $$('nav a').forEach(a=>{
    if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  for(const dlg of $$('dialog[open]'))dlg.close();
  toggleLegend(false);hideTip();
  updateTitle();
  if(page!=='atlas'){$('#'+page).scrollTop=0;return}
  selected=key==='place'?byId(id)||null:null;
  if(key==='atlas'&&id==='2d'&&mesh)setMode(false);
  isCover=!selected&&key!=='atlas';
  atlas.classList.toggle('cover',isCover);
  atlas.classList.toggle('has-detail',!!selected);
  $('#intro').inert=!isCover;
  updateTitle();
  if(!selected)$('#detail').hidden=true;
  else{
    updateTitle();
    selectionTime=performance.now();
    showDetail(selected);
  }
  if(wasHidden||!camera)resize();
  else fly(selected?aimAt(selected):overview(),selected?650:720);
  if(mesh&&selected&&isSettlement(selected))visitTown(selected);
}
function search(){
  const q=$('#query').value.trim().toLowerCase();
  const matches=!q?[...realms,...realms.map(r=>r.capital)]:places.filter(p=>
    ['en','ru','kk'].some(lang=>(displayName(p,lang)+' '+tr(p.type,lang)+' '+(p.realm?displayName(p.realm,lang):'')).toLowerCase().includes(q))
  ).sort((a,b)=>Number(displayName(b).toLowerCase().startsWith(q))-Number(displayName(a).toLowerCase().startsWith(q)));
  const landmarks=q?realms.flatMap(({capital:p})=>{
    const sites=districtPlan(p,160,{yaw:0,tide:p.site?.waterway?.type==='Sea'}).sites;
    return sites.filter(o=>['en','ru','kk'].some(lang=>tr(o.label,lang).toLowerCase().includes(q)))
      .map(o=>'<a class="item-link" href="#place/'+p.id+'/'+o.id+'">'+icon('pin',18)+tr(o.label)+'<small>'+displayName(p)+'</small></a>');
  }):[];
  const results=[...matches.map(p=>placeLink(p,true)),...landmarks];
  $('#results').innerHTML=results.length?results.join(''):'<p>'+tr('No places found. Try a shorter name or search by type.')+'</p>';
  $('#results').scrollTop=0;
}
function openSearch(){
  $('#query').value='';search();
  $('#search-dialog').showModal();$('#query').focus();
}
function init(){
  for(const el of $$('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
  $('.engraving').innerHTML=engraving();
  prepareLanguages();buildCards();initCityView();setupMap();route();
  window.addEventListener('hashchange',route);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a&&a.hash&&a.hash===location.hash){e.preventDefault();route()}
  });
  $('#find').onclick=openSearch;
  $('#help').onclick=()=>$('#guide').showModal();
  $('#query').oninput=search;
  for(const b of $$('[data-dismiss]'))b.onclick=()=>b.closest('dialog').close();
  for(const modal of $$('dialog'))modal.addEventListener('click',e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  });
  $('#search-dialog').onkeydown=e=>{
    if(e.target===$('#query')&&e.key==='Enter')$('#results a')?.click();
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const list=[$('#query'),...$$('#results a')];
      list[clamp(list.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1),0,list.length-1)].focus();
    }
  };
  document.addEventListener('keydown',e=>{
    if(e.target.tagName==='SELECT'||$('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&!$('#tilt-panel').hidden){showTilt(false);tiltButton.focus();return}
    if(e.target===inclination)return;
    if(e.key==='/'){e.preventDefault();openSearch();return}
    if(atlas.hidden||!camera)return;
    if(e.key==='Escape'){
      if(!$('#legend').hidden)toggleLegend(false);
      else if(townView?.full)toggleTownCard();
      else if(selected)closeDetail();
      return;
    }
    const controls={'+':'plus','=':'plus','-':'minus','0':'reset'};
    if(controls[e.key]){$('#'+controls[e.key]).click();e.preventDefault();return}
    const direction={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];
    if(direction&&!e.target.closest('#detail,#legend')){stop();if(townView)townMove(...direction,false);else pan(...direction);e.preventDefault()}
    const key=e.key.toLowerCase();
    if(['q','e','w','s'].includes(key)){
      stop();
      if(townView){townMove(key==='q'?-17:key==='e'?17:0,key==='w'?14:key==='s'?-14:0,true);return}
      if(key==='q'||key==='e')camera.angle+=key==='q'?-.12:.12;
      else camera.tilt+=key==='w'?.08:-.08;
      limit();schedule();
    }
  });
}
init();
