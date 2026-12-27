// During the flight the continental camera stays active until the city has
// been built. A navigation token prevents a late model from replacing a new one.
let townView=null,townEngine=null,lastTown=null,townTimer,townToken=0;
const localCanvas=$('#town'),planCanvas=$('#plan');
const localFlat=planCanvas.getContext('2d');
function cityFrame(model,full=false){
  const sw=stage.clientWidth,sh=stage.clientHeight,small=mobile.matches;
  const cx=sw*(full?.50:small?.49:.642),cy=sh*(full?.50:small?.306:.497);
  const spaceX=sw*(full?.9:small?.94:.59),spaceY=sh*(full?.85:small?.49:.82);
  return {cx,cy,base:Math.min(spaceX,spaceY*(mode3D?1.46:1))/(2.25*model.rad)};
}
function localCamera(){
  const {model,full,x,y,angle,tilt,zoom}=townView;
  const {cx,cy,base}=cityFrame(model,full);
  return {x,y,z:model.elevation(x,y)+(townView.focusHeight??6),cx,cy,angle,tilt,scale:base*zoom};
}
function paintTown(){
  if(!townView||atlas.hidden)return;
  const c=localCamera(),w=stage.clientWidth,h=stage.clientHeight;
  const dpr=Math.min(devicePixelRatio||1,1.65);
  if(townEngine){
    townEngine.render(c,w,h,dpr);
  }else{
    planCanvas.width=w*dpr;planCanvas.height=h*dpr;
    const ctx=localFlat,dim=townView.plan.width;
    ctx.fillStyle='#878949';ctx.fillRect(0,0,planCanvas.width,planCanvas.height);
    ctx.scale(dpr,dpr);ctx.translate(c.cx,c.cy);ctx.rotate(c.angle);ctx.scale(c.scale,c.scale);
    ctx.drawImage(townView.plan,-420-c.x,-420-c.y,840,840);
  }
  $('#north').style.transform='rotate('+c.angle+'rad)';
  $('#plus').disabled=townView.zoom>=6.99;
  $('#minus').disabled=false;
  const m=[2,5,10,20,50,100,200,500].find(m=>m*c.scale>=48)||500;
  $('.distance span').textContent=m+' '+tr('m');
  $('.distance b').style.width=m*c.scale+'px';
}
// The labels and focus points come from the constructed scene, including
// adjustments for dry ground. No parallel table of landmark coordinates.
function townStops(){
  const list=$('#town-sites');
  if(!list||!townView)return;
  list.innerHTML='<h3>'+tr('Explore landmarks')+'</h3>';
  for(const o of townView.model.anchors){
    const link=document.createElement('button');
    link.dataset.stop=o.id;
    link.innerHTML=icon('pin',15)+'<span>'+tr(o.label)+'</span>'+icon('chevron',14);
    link.onclick=()=>visitStop(o);
    list.append(link);
  }
  const {homes,bridges}=townView.model;
  const counts=[['Houses in view',homes]];
  if(bridges)counts.push(['Bridges',bridges]);
  list.insertAdjacentHTML('beforeend',stats(counts));
}
function visitStop(o){
  if(!townView.full)toggleTownCard();
  const m=townView.model;
  const heights={academy:24,palace:30,cathedral:21,hall:19,iron:22,light:16,freedom:14,orrery:16,statues:6,grove:18,harvest:16,tent:14,flowers:1};
  const size=Math.max(o.w,o.d,32*o.scale);
  const zoom=clamp(m.rad*1.52/Math.max(size,(heights[o.id]||8)*o.scale*3),1.42,5.6);
  Object.assign(townView,{x:o.x,y:o.y,focusHeight:(heights[o.id]||8)*o.scale,
    zoom,angle:mode3D&&townEngine?m.orbit:0,orbit:m.orbit});
  schedule();
}
function framePortrait(){
  const el=$('#portrait');
  if(!townView||!el)return;
  townStops();
  const {model}=townView,ctx=el.getContext('2d');
  const key=mode3D?'portrait3D':'portrait2D';
  if(townView[key]){ctx.drawImage(townView[key],0,0);return}
  const angle=model.orbit+.15;
  const c=mode3D?{x:0,y:-13,z:15,cx:360,cy:207,angle,tilt:1.17,scale:720/(model.rad*1.55)}:
    {x:0,y:0,z:0,cx:360,cy:194,angle:0,tilt:0,scale:174/model.rad};
  if(townEngine){
    townEngine.render(c,720,388);
    ctx.drawImage(localCanvas,0,0);
  }else ctx.drawImage(softwareView(model,c,720,388),0,0);
  const snapshot=surface(720,388);
  snapshot.drawImage(el,0,0);townView[key]=snapshot.canvas;
}
function leaveTown(){
  clearTimeout(townTimer);townToken++;
  $('#mode').hidden=!renderGL;
  townView=null;atlas.classList.remove('town-scene','town-full','town-loading');
  localCanvas.hidden=planCanvas.hidden=true;
  $('#town-actions').hidden=true;
  $('#labels').hidden=false;
  $('#detail').hidden=true;
  $('#model-status').hidden=true;
}
function visitTown(p){
  const ticket=++townToken;
  atlas.classList.add('town-loading');
  $('#model-status').textContent=tr('Building')+' · '+displayName(p);
  $('#model-status').hidden=false;
  townTimer=setTimeout(()=>{
    if(ticket!==townToken||selected!==p||atlas.hidden)return;
    const model=lastTown?.place===p?lastTown:buildSettlement(p);
    lastTown=model;
    if(renderGL)try{
      if(!townEngine)townEngine=localRenderer(localCanvas);
      townEngine.load(model);
    }catch(err){
      console.warn(err);townEngine=null;
    }
    townView={model,angle:mode3D&&townEngine?model.orbit:0,orbit:model.orbit,tilt:mode3D&&townEngine?pitch.town:0,x:0,y:0,zoom:1,full:false};
    if(!townEngine){
      townView.plan=softwareView(model,{x:0,y:0,z:0,cx:1024,cy:1024,angle:0,tilt:0,scale:2048/840},2048,2048);
      $('#mode').hidden=true;
      if(renderGL)notifyMap(tr('City fallback'));
    }
    framePortrait();stop();
    atlas.classList.remove('town-loading');atlas.classList.add('town-scene');
    $('#model-status').hidden=true;$('#town-actions').hidden=false;
    $('#labels').hidden=true;
    localCanvas.hidden=!townEngine;planCanvas.hidden=!!townEngine;
    $('#town-title').textContent=displayName(p);
    const stopId=location.hash.split('/')[2];
    const landmark=stopId&&model.anchors.find(o=>o.id===stopId);
    if(landmark)visitStop(landmark);
    paintTown();
    const active=townEngine?localCanvas:planCanvas;
    if(!reduce.matches)active.animate([{opacity:.1,transform:'scale(.95)'},{opacity:1,transform:'scale(1)'}],{duration:400,easing:'ease-out'});
    schedule();
  },reduce.matches?0:280);
}
function toggleTownCard(){
  if(!townView)return;
  townView.full=!townView.full;
  $('#detail').hidden=townView.full;
  atlas.classList.toggle('town-full',townView.full);
  $('#town-title').focus({preventScroll:true});schedule();
}
function townMove(dx,dy,rotate){
  if(rotate){
    townView.angle+=dx*.007;
    if(mode3D&&townEngine)pitch.town=townView.tilt=clamp(townView.tilt+dy*.006,8*degrees,75*degrees);
  }else{
    townView.focusHeight=null;
    const c=localCamera(),dv=dy/Math.max(.3,Math.cos(c.tilt)),limit=townView.model.rad+90;
    townView.x=clamp(c.x-(dx*Math.cos(c.angle)+dv*Math.sin(c.angle))/c.scale,-limit,limit);
    townView.y=clamp(c.y-(dv*Math.cos(c.angle)-dx*Math.sin(c.angle))/c.scale,-limit,limit);
  }
  schedule();
}
function townZoom(factor,x,y){
  if(townView.zoom<=.49&&factor<1){closeDetail();return}
  const c=localCamera(),old=townView.zoom;
  townView.zoom=clamp(old*factor,.48,7);
  if(x!==undefined)townMove((c.cx-x)*(townView.zoom/old-1),(c.cy-y)*(townView.zoom/old-1),false);
  schedule();
}
function cityAtFocus(dest,x,y){
  if(dest.scale<5.4||selected&&isSettlement(selected)||!view)return false;
  // On a steep hillside the same pixel can lie over multiple terrain cells.
  // Test the projected marker itself, including its elevation and the camera tilt.
  let hit=null,best=11*view.scale;
  for(const place of settlements){
    const [px,py]=screenPoint(place.x,place.y);
    const d=Math.hypot(px-x,py-y);
    if(d<best){best=d;hit=place}
  }
  if(!hit)return false;
  choose(hit);return true;
}
function shiftZoom(factor){
  if(townView)return townZoom(factor);
  const dest=zoomAt(factor);
  if(factor>1&&cityAtFocus(dest,camera.cx,camera.cy))return;
  fly(dest,230);
}
function initCityView(){
  $('#town-back').onclick=closeDetail;
  $('#town-title').onclick=toggleTownCard;
  localCanvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();townEngine=null;
    if(townView){
      const p=selected;leaveTown();noGL();showDetail(p);visitTown(p);
    }
  });
}
