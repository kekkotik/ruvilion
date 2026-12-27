// Register the engraving to the measured coastline. Each segment supplies a
// small texture displacement which falls off inland and in the open sea.
// Never offset the picking mask, elevation samples, roads or settlement pins.
function projectCoast(ctx,art){
  ctx.drawImage(art,0,0,W,H);
  const w=ctx.canvas.width,h=ctx.canvas.height;
  const img=ctx.getImageData(0,0,w,h),src=img.data.slice(),out=img.data;
  const gridW=W+1,gridH=H+1,gridN=gridW*gridH;
  const u=new Float32Array(gridN),v=new Float32Array(gridN),weight=new Float32Array(gridN);
  for(const ring of coastSurvey)for(let i=0;i<ring.length;i++){
    const [x,y,s,t]=ring[i],[xx,yy,ss,tt]=ring[(i+1)%ring.length];
    const dx=xx-x,dy=yy-y,len2=dx*dx+dy*dy||1;
    for(let j=Math.max(0,Math.min(y,yy)-24);j<=Math.min(H,Math.max(y,yy)+24);j++){
      for(let k=Math.max(0,Math.min(x,xx)-24);k<=Math.min(W,Math.max(x,xx)+24);k++){
        const a=clamp(((k-x)*dx+(j-y)*dy)/len2,0,1);
        const d=(k-x-a*dx)**2+(j-y-a*dy)**2;
        if(d>=576)continue;
        const w=(1-d/576)**2/(d+2),idx=j*gridW+k;
        u[idx]+=w*(s+a*(ss-s));v[idx]+=w*(t+a*(tt-t));weight[idx]+=w;
      }
    }
  }
  for(let i=0;i<gridN;i++)if(weight[i]){
    u[i]/=weight[i]+.007;v[i]/=weight[i]+.007;
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y>>1)*gridW+(x>>1);
    if(!weight[i])continue;
    const j=i+(x&1),k=i+(y&1)*gridW,l=k+(x&1);
    const sx=clamp(x+.5*(u[i]+u[j]+u[k]+u[l]),0,w-2);
    const sy=clamp(y+.5*(v[i]+v[j]+v[k]+v[l]),0,h-2);
    const a=Math.floor(sx),b=Math.floor(sy),fx=sx-a,fy=sy-b;
    const offset=(a+b*w)*4,off=(y*w+x)*4;
    for(let c=0;c<3;c++){
      const m=offset+c,n=m+4*w;
      out[off+c]=(src[m]*(1-fx)+src[m+4]*fx)*(1-fy)+(src[n]*(1-fx)+src[n+4]*fx)*fy;
    }
  }
  ctx.putImageData(img,0,0);
  ctx.save();ctx.lineJoin='round';
  ctx.strokeStyle='#231e1bac';ctx.lineWidth=2.7;ctx.stroke(outline);
  ctx.strokeStyle='#eed3a4';ctx.lineWidth=1.12;ctx.stroke(outline);
  ctx.restore();
}

// Survey the same coastline, river courses and elevation samples that are
// displayed on the atlas. Local metres and illustrated map units have different
// scales: preserve the compass direction and terrain class across the transition.
function surveySites(plate,mesh){
  const water=surface();
  drawLines(water,rivers,'#fff',1.5);
  const channels=water.getImageData(0,0,W,H).data;
  const lakes=places.filter(p=>p.type==='Lake');
  const maritime=new Set(['helgard','fairharbor','seawick','saltwick','whitebay','windholm','westmere','gullwatch','capehaven','southgate']);
  // Eroding the wet mask by a few cells distinguishes open water from narrow
  // river pixels. An enclosed lake takes priority over the marine mask.
  const sea=new Uint8Array(W*H);
  for(let i=4*W+4;i<sea.length-4*W-4;i++){
    if(plate.regions[i])continue;
    if(!plate.regions[i+4]&&!plate.regions[i-4]&&!plate.regions[i+W*4]&&!plate.regions[i-W*4])sea[i]=1;
  }
  for(const p of settlements){
    const {x,y}=p;
    const nearby={};
    function offer(type,dx,dy,distance,name){
      if(nearby[type]&&nearby[type].distance<=distance)return;
      nearby[type]={type,angle:Math.atan2(dy,dx),distance,name};
    }
    const limit=maritime.has(p.id)?48:28;
    for(let dy=-limit;dy<=limit;dy++)for(let dx=-limit;dx<=limit;dx++){
      const i=(y+dy)*W+x+dx,dist=Math.hypot(dx,dy);
      if(!dist||dist>limit)continue;
      if(channels[i*4+3]>90)offer('River',dx,dy,dist);
      if(sea[i]&&!lakes.some(l=>Math.hypot(l.x-x-dx,l.y-y-dy)<27))offer('Sea',dx,dy,Math.max(1,dist-4));
    }
    for(const l of lakes){
      const dx=l.x-x,dy=l.y-y;
      offer('Lake',dx,dy,Math.max(0,Math.hypot(dx,dy)-17),l);
    }
    let waterway=null;
    if(nearby.Lake.distance<29)waterway=nearby.Lake;
    else if(nearby.Sea&&(maritime.has(p.id)||nearby.Sea.distance<16&&nearby.Sea.distance<(nearby.River?.distance??100)+4))waterway=nearby.Sea;
    else if(nearby.River?.distance<19)waterway=nearby.River;
    else if(nearby.Sea?.distance<18)waterway=nearby.Sea;
    const height=mesh.height(x,y),rim=[];
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      rim.push(mesh.height(x+Math.cos(a)*14,y+Math.sin(a)*14));
    }
    const high=Math.max(...rim),low=Math.min(...rim),rise=high-low;
    const uphill=rim.indexOf(high)*Math.PI/12;
    const alpine=height>11||high>18;
    const landform=alpine?'Highlands':rise>5.5?'Foothills':'Lowlands';
    p.site={waterway,height,rise,uphill,alpine,landform};
  }
}
// Curves are expressed in a coordinate frame facing the nearest water.
// All meshes, road crossings, docks and the site suitability tests share it.
function localTerrain(place,rad,phase){
  const {waterway:w,uphill,rise,height,alpine}=place.site;
  const angle=w?.angle??uphill,cs=Math.cos(angle),sn=Math.sin(angle);
  const bank=rad+21+Math.min(50,(w?.distance||0)*1.65);
  const shore=v=>bank+Math.sin(v*.019+phase)*7+Math.sin(v*.043+phase*2)*4;
  const bend=v=>shore(v)+Math.sin(v*.008+phase)*11;
  const riverWidth=place.type==='Village'?11:17;
  const frame=(u,v)=>[u*cs-v*sn,u*sn+v*cs];
  const waterDist=(x,y)=>{
    if(!w)return Infinity;
    const u=x*cs+y*sn,v=y*cs-x*sn;
    if(w.type==='Lake')return Math.hypot((u-shore(v)-126),v*.72)-126;
    if(w.type==='Sea')return shore(v)-u;
    return Math.abs(u-bend(v)-riverWidth)-riverWidth;
  };
  // Retain the slope and nearby ridgelines from the continent. Finer relief
  // breaks up the slopes while leaving a gentler pad around the central court.
  function elevation(x,y){
    const r=Math.hypot(x,y),d=waterDist(x,y);
    if(d<=0)return Math.max(-4,d*.65);
    const surrounding=mesh.height(place.x+x/24,place.y+y/24);
    const gradient=clamp(surrounding-height,-14,36);
    const detail=Math.sin(x*.037+phase)*1.1+Math.cos(y*.043)*1.2+Math.sin(x*.014-y*.018+phase)*1.6;
    const apron=clamp((r-rad*.71)/180,0,1);
    const background=clamp((r-250)/510,0,1);
    const terraces=gradient*(.40+apron*1.6)+Math.max(0,gradient)*background*1.6;
    const folds=(1+Math.sin(x*.034+phase)*.48+Math.cos(y*.03)*.23+Math.sin(x*.085+y*.063)*.17);
    let value=4.9+detail*.53+terraces+apron*folds*(3+Math.min(1,rise/22)*9);
    value+=background*(alpine?35:9)*folds;
    value+=Math.max(0,1-Math.hypot(x,y+33)/56)*(place.type==='Village'?1:4.6);
    return Math.max(1.7,value)*clamp(d/9,0,1);
  }
  function suitable(x,y,w,d,angle){
    const cs=Math.cos(angle),sn=Math.sin(angle),base=elevation(x,y);
    for(const u of [-w*.53,w*.53])for(const v of [-d*.54,d*.54]){
      const p=x+cs*u-sn*v,q=y+sn*u+cs*v;
      if(waterDist(p,q)<3||Math.abs(elevation(p,q)-base)>1.68)return false;
    }
    return true;
  }
  return {elevation,suitable,angle,waterDist,frame,shore};
}
