const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const mobile=matchMedia('(max-width:760px) and (orientation:portrait)');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const stage=$('#stage'),atlas=$('#atlas'),flat=$('#flat'),relief=$('#relief');
let plate,mesh,renderGL,renderFlat,selected=null,hovered=null,isCover=true,mode3D=true;
let camera,view,animation,frame,selectionTime=0;
const degrees=Math.PI/180;
const pitch={world:20*degrees,town:55*degrees};
const inclination=$('#tilt-range'),tiltButton=$('#tilt-open');
function showTilt(show){
  $('#tilt-panel').hidden=!show;
  tiltButton.setAttribute('aria-expanded',String(show));
}
function updateTilt(){
  const town=!!townView;
  tiltButton.hidden=!mode3D||town&&!townEngine;
  if(tiltButton.hidden){showTilt(false);return}
  const value=Math.round((town?townView:camera).tilt/degrees);
  inclination.max=town?75:60;
  if(inclination.value!==String(value))inclination.value=value;
  if(tiltButton.lastElementChild.textContent!==value+'°'){
    tiltButton.lastElementChild.textContent=value+'°';
    $('#tilt-panel output').textContent=value+'°';
  }
}
const layers={Capital:true,City:true,Village:null,Landmark:null};
const markerNodes=new Map();
const labelMeasure=surface(1,1);
const notices=new Set();
function notifyMap(message){
  notices.add(tr(message));
  $('#notice').textContent=[...notices].join(' ');
  $('#notice').hidden=false;
  clearTimeout(notifyMap.timer);
  notifyMap.timer=setTimeout(()=>{$('#notice').hidden=true},9000);
}
function compassAngle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function overview(cover=isCover){
  const w=stage.clientWidth,h=stage.clientHeight,small=mobile.matches;
  let cx=w*.5,cy=h*.473,scale=Math.min((w-90)/W,h*.91/H);
  if(cover&&small){
    const top=$('#explore').getBoundingClientRect().bottom-stage.getBoundingClientRect().top+12;
    const space=Math.max(150,h-top-73);
    cy=top+space/2;scale=Math.min(w*.977/W,space/(H*.91));
  }else if(cover){
    cx=w*.637;cy=h*.465;scale=Math.min(w*.647/W,h*.875/(H*.94));
  }else if(small){
    cy=h*.488;scale=w*.96/W;
  }
  return {x:W/2,y:H/2,cx,cy,scale,angle:0,tilt:mode3D?pitch.world:0,depth:mode3D?1:0};
}
function aimAt(p){
  const c=overview(false),small=mobile.matches;
  c.x=p.x;c.y=p.y;c.cx=stage.clientWidth*(small?.46:.645);c.cy=stage.clientHeight*(small?.305:.48);
  const wide=p.type==='Realm'||p.type==='Sea';
  c.scale=Math.max(c.scale*(wide?1.55:2.7),Math.min((small?.77:.54)*stage.clientWidth/(wide?340:180),stage.clientHeight*(small?.49:.74)/(wide?275:150)));
  if(wide && small)c.scale=Math.min(c.scale,1.45);
  c.scale=Math.min(c.scale,5);c.angle=camera?.angle||0;
  return c;
}
function stop(){animation=null}
function fly(target,ms=680){
  if(!camera||reduce.matches||!ms){camera=target;animation=null}
  else{
    const start={...camera};
    target.angle=start.angle+compassAngle(target.angle-start.angle);
    animation={start,target,ms,time:performance.now()};
  }
  schedule();
}
function schedule(){
  if(!frame)frame=requestAnimationFrame(draw);
}
function projectView(c){
  return {...c,w:stage.clientWidth,h:stage.clientHeight,cos:Math.cos(c.angle),sin:Math.sin(c.angle),ct:Math.cos(c.tilt),st:Math.sin(c.tilt)};
}
function screenPoint(x,y,v=view){
  const dx=x-v.x,dy=y-v.y,z=mesh.height(x,y)*v.depth;
  return [v.cx+(dx*v.cos-dy*v.sin)*v.scale,v.cy+((dx*v.sin+dy*v.cos)*v.ct-z*v.st)*v.scale];
}
function ground(sx,sy,v=view,height=false){
  const a=(sx-v.cx)/v.scale,b=(sy-v.cy)/(v.scale*v.ct);
  let x,y,z=0;
  for(let i=0;i<(height?5:1);i++){
    const yy=b+z*v.st/v.ct;
    x=v.x+a*v.cos+yy*v.sin;y=v.y-a*v.sin+yy*v.cos;
    if(height)z=mesh.height(x,y)*v.depth;
  }
  return {x,y};
}
function landAt(x,y){
  const p=ground(x,y,view,true);
  if(p.x<0||p.y<0||p.x>=W||p.y>=H)return null;
  return realms[plate.regions[Math.floor(p.y)*W+Math.floor(p.x)]-1]||null;
}
function draw(now){
  frame=null;
  if(!mesh||!camera||atlas.hidden)return;
  if(townView){updateTilt();paintTown();return}
  if(animation){
    const {time,start,target,ms}=animation;
    const u=clamp((now-time)/ms,0,1),k=1-(1-u)**3;
    for(const key of Object.keys(target))camera[key]=start[key]+(target[key]-start[key])*k;
    if(u>=1)animation=null;else schedule();
  }
  view=projectView(camera);
  updateTilt();
  const r=hovered?.type==='Realm'?hovered:selected?.type==='Realm'?selected:null;
  const active=realms.indexOf(r)+1;
  const t=(now-selectionTime)/600;
  const flash=t<1&&selected?.type==='Realm'&&!reduce.matches;
  if(flash)schedule();
  const gl=(mode3D||camera.depth>0)&&renderGL;
  flat.hidden=!!gl;relief.hidden=!gl;
  const strength=r===selected ? .65+(flash ? .35*Math.sin(t*Math.PI) : 0) : .36;
  (gl||renderFlat)(view,active,strength);
  $('#north').style.transform='rotate('+camera.angle+'rad)';
  $('#plus').disabled=camera.scale>=7.99;
  $('#minus').disabled=camera.scale<=overview(false).scale*.581;
  const km=[50,100,200,500,1000,2000,5000].find(n=>n*camera.scale/plate.kmPerUnit>=57)||5000;
  $('.distance span').textContent=format(km)+' '+tr('km');
  $('.distance b').style.width=km*camera.scale/plate.kmPerUnit+'px';
  drawMarkers();
}
function makeMarkers(){
  for(const p of places){
    const b=document.createElement('button');
    b.type='button';b.dataset.id=p.id;b.hidden=true;
    b.setAttribute('aria-label',displayName(p)+', '+tr(p.type));
    const realm=p.type==='Realm',water=p.type==='Sea';
    b.className='marker '+(realm?'realm-label':water?'sea':isSettlement(p)?p.type.toLowerCase():'feature');
    if(p.symbol)b.classList.add('sight');
    if(realm||water)b.textContent=displayName(p);
    else b.innerHTML=(isSettlement(p)?(p.type==='Village'?'':icon('city',15)):icon(featureIcon(p),15))+'<span hidden>'+displayName(p)+'</span>';
    b.addEventListener('click',e=>{if(!e.detail)choose(p)});
    markerNodes.set(p,b);$('#labels').appendChild(b);
  }
}
function drawMarkers(){
  const s=view.scale,zoom=s/overview(false).scale;
  const small=mobile.matches,close=zoom>1.45||s>1.2;
  const showVillages=layers.Village??(close||s>.65);
  $('[data-layer="Village"]').checked=showVillages;
  $('[data-layer="Landmark"]').checked=layers.Landmark??close;
  atlas.classList.toggle('overview',!close);
  atlas.classList.toggle('local-view',s>2.25);
  const labelSize=clamp(s*19,small?10:12,24);
  $('#labels').style.setProperty('--label-size',labelSize+'px');
  const boxes=[];
  // Keep settlements on their measured coordinates. Search for space for
  // the lettering instead of dropping a town whenever a title overlaps it.
  const pins=[];
  if(s<2.15)for(const p of settlements){
    if(p.type==='Village'?!showVillages:!layers[p.type])continue;
    pins.push([...screenPoint(p.x,p.y),p.type==='Capital'?11:p.type==='City'?6:4]);
  }
  labelMeasure.font='700 '+(labelSize*(small?1:1.11))+'px Book,Georgia,serif';
  function seatTitle(p,x,y){
    const name=displayName(p),w=labelMeasure.measureText(name.toUpperCase()).width+name.length*labelSize*.08+7,h=labelSize*1.1;
    const nearby=pins.filter(([a,b])=>Math.abs(a-x)<w/2+55*s+12&&Math.abs(b-y)<h/2+46*s+12);
    let best=Infinity,result=[x,y];
    for(const dy of [0,-11,11,-22,22,-33,33,-44,44])for(const dx of [0,-14,14,-28,28,-42,42]){
      const u=x+dx*s,v=y+dy*s;
      let score=Math.hypot(dx,dy)*.23;
      if(u-w/2<6||u+w/2>view.w-6||v<14||v>view.h-14)score+=90;
      for(const [a,b,r] of nearby){
        const gapX=Math.abs(u-a)-w/2,gapY=Math.abs(v-b)-h/2;
        if(gapX<r&&gapY<r)score+=r*r+5;
      }
      if(boxes.some(([a,b,c,d])=>Math.abs(u-a)<(w+c)*.5&&Math.abs(v-b)<(h+d)*.5))score+=240;
      if(score<best){best=score;result=[u,v]}
    }
    return result;
  }
  const collide=(x,y,w,h)=>boxes.some(b=>Math.abs(x-b[0])<(w+b[2])*.5 && Math.abs(y-b[1])<(h+b[3])*.5);
  const pending=[];
  const sorted=new Set([selected,...realms.map(r=>r.capital),...realms,...seas,...places.filter(p=>!['Realm','Capital','Sea'].includes(p.type))]);
  for(const p of sorted){
    if(!p)continue;
    const b=markerNodes.get(p);
    let [x,y]=screenPoint(p.x,p.y);
    const realm=p.type==='Realm',sea=p.type==='Sea',city=p.type==='City',village=p.type==='Village',capital=p.type==='Capital';
    let show=realm?s<2.15:sea?s>.53:capital?layers.Capital:city?layers.City&&s>.29:village?showVillages:(layers.Landmark??close);
    if(p===selected)show=true;
    if(show&&realm&&p!==selected)[x,y]=seatTitle(p,x,y);
    if(x< -85||y< -25||x>view.w+85||y>view.h+25)show=false;
    if(isCover&&!small&&x<view.w*.326)show=false;
    b.classList.toggle('selected',p===selected);
    if(!show){b.hidden=true;continue}
    b.hidden=false;
    b.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) translate(-50%,-50%)';
    if(realm||sea){
      boxes.push([x,y,displayName(p).length*(realm?labelSize*.79:9),realm?labelSize*1.2:18]);
    }else{
      const d=capital?22:city?12:village?8:19;
      if(p!==selected&&!isSettlement(p)&&collide(x,y,d*.55,d*.6)&&!layers.Landmark){b.hidden=true;continue}
      boxes.push([x,y,d,d]);pending.push([p,b,x,y]);
    }
  }
  for(const [p,b,x,y] of pending){
    const text=b.querySelector('span');
    const cy=y+(p.type==='Capital'?24:21),width=displayName(p).length*8.3+12;
    const show=p===selected||((p.type==='Capital'?close:p.type==='Village'?s>3.9:s>2.1)&&!collide(x,cy,width,22));
    text.hidden=!show;
    if(show)boxes.push([x,cy,width,22]);
  }
}
function resize(){
  if(atlas.hidden)return;
  if(townView){paintTown();return}
  const pixelRatio=Math.min(window.devicePixelRatio||1,2);
  for(const c of [flat,relief]){
    c.width=Math.round(stage.clientWidth*pixelRatio);
    c.height=Math.round(stage.clientHeight*pixelRatio);
  }
  fly(selected?aimAt(selected):overview(),0);
}
function setMode(enabled){
  if(!camera)return;
  if(mode3D){
    pitch.world=clamp(camera.tilt,8*degrees,60*degrees);
    if(townView&&townEngine){pitch.town=townView.tilt;townView.orbit=townView.angle}
  }
  stop();showTilt(false);
  mode3D=enabled&&!!renderGL;
  const el=$('#mode');
  el.setAttribute('aria-pressed',mode3D);
  el.querySelector('span').textContent=mode3D?'3D':'2D';
  el.title=tr(mode3D?'Switch to flat map':'Switch to 3D relief');
  camera.tilt=mode3D?pitch.world:0;camera.depth=mode3D?1:0;
  if(townView){
    townView.tilt=mode3D?pitch.town:0;
    townView.angle=mode3D?townView.orbit:0;
    framePortrait();
  }
  schedule();
}
function noGL(){
  renderGL=null;mode3D=false;
  $('#mode').hidden=true;
  notifyMap('3D is unavailable. The interactive 2D map is ready.');
  resize();
}
function initPlate(art){
  try{plate=createPlate(art)}
  catch(error){
    if(error.name!=='SecurityError')throw error;
    art=null;plate=createPlate(null);
  }
  mesh=makeMesh(plate);
  surveySites(plate,mesh);
  if(selected?.realm)showDetail(selected);
  renderFlat=flatRenderer(flat,plate);
  try{renderGL=reliefRenderer(relief,plate,mesh)}catch(e){noGL()}
  if(location.hash==='#atlas/2d')setMode(false);
  relief.addEventListener('webglcontextlost',e=>{e.preventDefault();noGL()});
  if(!art)notifyMap('The illustrated layer is unavailable. Showing the drawn atlas.');
  resize();
  if(selected&&isSettlement(selected))visitTown(selected);
}
function zoomAt(factor,x=camera.cx,y=camera.cy){
  const v=projectView(camera),before=ground(x,y,v);
  const dest={...camera,scale:clamp(camera.scale*factor,overview(false).scale*.58,8)};
  const after=ground(x,y,projectView(dest));
  dest.x+=before.x-after.x;dest.y+=before.y-after.y;
  return dest;
}
function limit(){
  camera.x=clamp(camera.x,0,W);camera.y=clamp(camera.y,0,H);
  camera.tilt=mode3D?clamp(camera.tilt,8*degrees,60*degrees):0;
  if(mode3D)pitch.world=camera.tilt;
  camera.depth=mode3D?1:0;
}
function pan(dx,dy){
  const s=camera.scale,angle=camera.angle;
  const r=dy/Math.cos(camera.tilt);
  camera.x-=(dx*Math.cos(angle)+r*Math.sin(angle))/s;
  camera.y-=(r*Math.cos(angle)-dx*Math.sin(angle))/s;
  limit();schedule();
}
function hideTip(){hovered=null;$('#tip').hidden=true;stage.style.cursor='';schedule()}
function local(e){const r=stage.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
const fingers=new Map();
let moved=false,start,downObject;
function pair(){
  const [a,b]=fingers.values();
  return {distance:Math.hypot(a.x-b.x,a.y-b.y),angle:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2};
}
function markAt(e,p){
  if(townView)return null;
  return byId(e.target.closest('.marker')?.dataset.id)||landAt(p.x,p.y);
}
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('pointerdown',e=>{
  if(!view||e.button===1)return;
  const p=local(e);hideTip();stop();
  if(!fingers.size){start=p;moved=false;downObject=markAt(e,p)}
  else moved=true;
  fingers.set(e.pointerId,p);
  (e.target.closest('.marker')||stage).setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{
  if(!view)return;
  const p=local(e),prev=fingers.get(e.pointerId);
  if(!prev){
    if(townView)return;
    if(e.pointerType==='touch'||fingers.size)return;
    const obj=markAt(e,p);
    if(!obj){if(hovered)hideTip();return}
    if(hovered!==obj){
      hovered=obj;schedule();
      $('#tip').innerHTML=displayName(obj)+'<small>'+tr(obj.type)+'</small>';$('#tip').hidden=false;
      stage.style.cursor='pointer';
    }
    $('#tip').style.left=clamp(p.x,110,view.w-110)+'px';$('#tip').style.top=(p.y<65?p.y+68:p.y-20)+'px';
    return;
  }
  if(Math.hypot(p.x-start.x,p.y-start.y)>5)moved=true;
  if(!moved)return;
  stage.classList.add('dragging');
  const before=fingers.size===2?pair():null;
  fingers.set(e.pointerId,p);
  if(before){
    const after=pair();
    const factor=after.distance/Math.max(before.distance,1);
    if(townView){
      townView.angle+=compassAngle(after.angle-before.angle);
      townMove(0,after.y-before.y,true);townZoom(factor,after.x,after.y);return;
    }
    camera=zoomAt(factor,after.x,after.y);
    if(factor>1&&cityAtFocus(camera,after.x,after.y))return;
    camera.angle+=compassAngle(after.angle-before.angle);
    camera.tilt+=(after.y-before.y)*.006;
    limit();schedule();
  }else if(townView){
    townMove(p.x-prev.x,p.y-prev.y,e.buttons===2||e.shiftKey);
  }else if(e.buttons===2||e.shiftKey){
    camera.angle+=(p.x-prev.x)*.007;camera.tilt+=(p.y-prev.y)*.006;limit();schedule();
  }else pan(p.x-prev.x,p.y-prev.y);
});
function endPointer(e){
  if(!fingers.delete(e.pointerId))return;
  if(!fingers.size){
    stage.classList.remove('dragging');
    if(townView){
      if(!moved&&e.type==='pointerup'&&e.button===2)townMove(35,0,true);
      return;
    }
    if(!moved&&e.type==='pointerup'&&e.button===0){
      if(downObject)choose(downObject);
      else if(selected)closeDetail();
    }else if(!moved&&e.button===2)fly({...camera,angle:camera.angle+Math.PI/12},270);
  }
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,endPointer);
stage.addEventListener('pointerleave',hideTip);
stage.addEventListener('wheel',e=>{
  if(!view)return;
  e.preventDefault();hideTip();stop();
  const p=local(e);
  const factor=Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1),-220,220)*.0018);
  if(townView){townZoom(factor,p.x,p.y);return}
  const dest=zoomAt(factor,p.x,p.y);
  if(factor>1&&cityAtFocus(dest,p.x,p.y))return;
  camera=dest;
  limit();schedule();
},{passive:false});
function toggleLegend(force){
  const open=force??$('#legend').hidden;
  $('#legend').hidden=!open;$('#legend-toggle').setAttribute('aria-expanded',String(open));
}
function setupMap(){
  makeMarkers();
  makePaper();
  $('#north').innerHTML=compassRose();
  $('#north').onclick=()=>{if(townView){townView.angle=0;schedule()}else fly({...camera,angle:0},400)};
  $('#plus').onclick=()=>shiftZoom(1.4);
  $('#minus').onclick=()=>shiftZoom(1/1.4);
  $('#reset').onclick=()=>{
    if(townView){
      pitch.town=55*degrees;
      const orbit=townView.model.orbit;
      Object.assign(townView,{focusHeight:null,zoom:1,angle:mode3D?orbit:0,orbit,x:0,y:0,tilt:mode3D&&townEngine?pitch.town:0});schedule();
    }else{
      pitch.world=20*degrees;
      if(selected)closeDetail();else fly(overview());
    }
  };
  tiltButton.onclick=()=>showTilt($('#tilt-panel').hidden);
  inclination.oninput=()=>{
    stop();
    const value=Number(inclination.value)*degrees;
    if(townView)pitch.town=townView.tilt=value;
    else pitch.world=camera.tilt=value;
    schedule();
  };
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('#tilt-open,#tilt-panel'))showTilt(false)});
  $('#mode').onclick=()=>setMode(!mode3D);
  $('#legend-toggle').onclick=()=>toggleLegend();
  $$('[data-layer]').forEach(input=>input.onchange=()=>{layers[input.dataset.layer]=input.checked;schedule()});
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.legend-block'))toggleLegend(false)});
  if(!document.fullscreenEnabled)$('#fullscreen').hidden=true;
  $('#fullscreen').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{$('#fullscreen').hidden=true;notifyMap('Full screen is unavailable in this browser.')}
  };
  document.addEventListener('fullscreenchange',()=>{
    const el=$('#fullscreen'),full=document.fullscreenElement;
    el.innerHTML=icon(full?'collapse':'expand');el.title=tr(full?'Exit full screen':'Full screen');
    el.setAttribute('aria-label',el.title);
  });
  const img=new Image();
  img.onload=()=>initPlate(img);
  img.onerror=()=>initPlate(null);
  img.src='assets/ruvilion.png';
  window.addEventListener('resize',resize);
  document.fonts.ready.then(resize);
}
