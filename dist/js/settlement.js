// Local geometry is measured in metres. North is -Y and Z is altitude.
// A settlement's id is its seed. The viewport, overhead plan and portrait
// reuse the same vertex buffer and road survey, including all roof pitches.
function buildSettlement(place){
  const rand=makeRandom(place.id),choose=a=>a[Math.floor(rand()*a.length)];
  const {cos,sin,abs,hypot,PI,floor,max,min,sqrt}=Math,TAU=PI*2;
  const capital=place.type==='Capital',village=place.type==='Village',realm=realms.indexOf(place.realm);
  const rad=capital?160:village?60+rand()*20:108+rand()*24;
  const profile=buildingStyles[realm],banner=profile.flag,style=profile.id;
  const alpine=place.site.alpine||realm===3,geo=urbanSite(place,rad,rand()*TAU);
  const {ground:elevation,wet:waterDist,point,lake:lakeside,edge}=geo;
  const coastal=geo.tide,span=420;
  const {roads,walls,sites,pads}=districtPlan(place,rad,geo);
  let data=new Float32Array(9*(village?685000:875000)),pos=0,homes=0,trees=0;
  const colors=new Map();
  function col(color){
    if(Array.isArray(color))return color;
    if(!colors.has(color)){
      const n=parseInt(color.slice(1),16);colors.set(color,[(n>>16)/255,((n>>8)&255)/255,(n&255)/255]);
    }
    return colors.get(color);
  }
  function vertex(a,c,l,u,v,id){
    if(pos+9>data.length){const larger=new Float32Array(data.length*2);larger.set(data);data=larger}
    data[pos++]=a[0];data[pos++]=a[1];data[pos++]=a[2];data[pos++]=u;data[pos++]=v;
    data[pos++]=c[0]*l;data[pos++]=c[1]*l;data[pos++]=c[2]*l;data[pos++]=id;
  }
  // Faces are supplied in outward winding order. A fourth vertex makes a quad.
  function face(a,b,c,d,tint,id=0,u=1,v=1,triUV=false){
    const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],ac=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    const x=ab[1]*ac[2]-ab[2]*ac[1],y=ab[2]*ac[0]-ab[0]*ac[2],z=ab[0]*ac[1]-ab[1]*ac[0];
    const l=.72+.43*max(0,(-x*.7+y*.32+z)/max(.0001,hypot(x,y,z)));
    const rgb=col(tint);
    vertex(a,rgb,l,0,v,id);vertex(b,rgb,l,u,v,id);vertex(c,rgb,l,triUV?u*.5:u,0,id);
    if(d){vertex(a,rgb,l,0,v,id);vertex(c,rgb,l,u,0,id);vertex(d,rgb,l,0,0,id)}
  }
  function anchor(x,y,z,angle=0){
    const cs=cos(angle),sn=sin(angle);
    return (u,v,h)=>[x+u*cs-v*sn,y+u*sn+v*cs,z+h];
  }
  function box(x,y,z,w,d,h,color,id=0,angle=0,repeat=0){
    const f=anchor(x,y,z,angle);
    const a=f(-w/2,-d/2,0),b=f(w/2,-d/2,0),c=f(w/2,d/2,0),e=f(-w/2,d/2,0);
    const t=[a,b,c,e].map(([x,y])=>[x,y,z+h]),base=[a,b,c,e];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(base[i],base[j],t[j],t[i],color,id,repeat?(i%2?d:w)/repeat:1,repeat?h/repeat:1);
    }
    face(...t,color,id===1||id===2||id===3||id===7?6:id);
  }
  function round(x,y,z,r1,r2,h,c,id=0,n=10,noise=0){
    const points=[];
    for(let i=0;i<n;i++){
      const a=TAU*i/n,rr=1+(noise?(rand()-.5)*noise:0);
      points.push([[x+r1*rr*cos(a),y+r1*rr*sin(a),z],[x+r2*rr*cos(a),y+r2*rr*sin(a),z+h]]);
    }
    for(let i=0;i<n;i++){
      const [a,d]=points[i],[b,e]=points[(i+1)%n];
      face(a,b,e,r2?d:null,c,id,id===7?.5:1,id===6?max(1,h/6):1,!r2);
      if(r2)face(d,e,[x,y,z+h],null,c,id===7?6:id);
    }
  }
  function roof(x,y,z,w,d,h,angle,color,hip=.04){
    const f=anchor(x,y,z,angle),u=w*.5+.46,v=d*.5+.51;
    const a=f(-u,-v,0),b=f(u,-v,0),c=f(u,v,0),e=f(-u,v,0),l=f(-u*(1-hip),0,h),r=f(u*(1-hip),0,h);
    const id=24+realm;
    face(a,b,r,l,color,id,w/8,h/4.8);face(c,e,l,r,color,id,w/8,h/4.8);
    for(const [aa,bb,cc] of [[b,c,r],[e,a,l]])face(aa,bb,cc,null,hip>.15?color:profile.walls[0],hip>.15?id:13,1,1,true);
    box(x,y,z+h-.09,2*u*(1-hip)+.34,.34,.32,color,0,angle);
  }
  function flag(x,y,z,size=1){
    box(x,y,z,.17,.17,6*size,'#4d3023');
    const f=anchor(x,y,z,.35),a=f(0,0,5.93*size),b=f(3.1*size,.32,5.65*size),c=f(2.9*size,.39,3.9*size),d=f(0,0,4*size);
    face(d,c,b,a,banner);face(c,f(5.3*size,-.2,4.1*size),b,null,banner);
    face(f(.46,0,3.98*size),f(.83,.02,3.98*size),f(.83,.02,5.86*size),f(.46,0,5.89*size),'#ffe097');
  }
  function pine(x,y,h){
    const z=elevation(x,y)-.3;
    const c=choose(['#264737','#3c592f','#365538','#4b6432','#597038','#47633d']);
    box(x,y,z,.49,.5,h*.52,'#58371d');
    if(rand()<(realm===0?.56:realm===3||realm===7?.86:realm===5?.06:.26)){
      round(x,y,z+h*.19,h*.24,0,h*.52,c,11,6,.43);
      round(x,y,z+h*.42,h*.19,0,h*.6,c,11,6,.37);
    }else{
      const crown=choose([c,'#8b8d3c','#596e2d','#738737','#a29443','#7e913d']);
      round(x,y,z+h*.3,h*.18,h*.34,h*.27,c,11,6,.48);
      round(x,y,z+h*.54,h*.34,h*.16,h*.34,crown,11,6,.47);
      round(x,y,z+h*.86,h*.18,0,h*.13,crown,11,6,.39);
    }
    trees++;
  }
  // A continuous uneven ridgeline and fractured shoulders. Adjacent faces share
  // the snow boundary even when the summit leans to one side.
  function crag(x,y,z,r,h,tint,snow=false){
    const lean=(rand()-.5)*r*.98,turn=rand()*3.5,n=7+floor(rand()*3);
    const top=[x+lean,y-r*.18,z+h],rim=[],shoulder=[],frost=[];
    for(let i=0;i<n;i++){
      const a=turn+TAU*i/n,b=r*(.81+rand()*.43),u=cos(a)*b,v=sin(a)*b*.79;
      rim.push([x+u*1.21,y+v*1.2,z-h*.49-4]);
      const t=.25+rand()*.44,shrink=.98-t*.63;
      const e=[x+u*shrink+lean*t,y+v*shrink,z+h*t];
      shoulder.push(e);
      const cut=clamp((.72+rand()*.18-t)/(1-t),.03,.91);
      frost.push(e.map((v,j)=>v+(top[j]-v)*cut));
    }
    for(let i=0;i<n;i++){
      const j=(i+1)%n,A=shoulder[i],B=shoulder[j];
      face(rim[i],rim[j],B,null,tint,6,2,3,true);
      face(rim[i],B,A,null,tint,6,2,3,true);
      if(snow){
        face(A,B,frost[j],frost[i],tint,6,2,3);
        face(frost[i],frost[j],top,null,'#e8eef3',0);
      }else face(A,B,top,null,tint,6,2,3,true);
    }
  }
  const builders=localBuilders({place,realm,style:profile,rand,choose,box,round,roof,face,flag,anchor,pine,crag,ground:elevation,wet:waterDist});
  const {frame,home,landmark,ship,bridge}=builders;
  const ctx=surface(2048,2048),factor=1024/span;
  ctx.translate(1024,1024);ctx.scale(factor,factor);
  ctx.fillStyle=profile.earth;ctx.fillRect(-span,-span,span*2,span*2);
  ctx.rotate(geo.yaw);
  const groundTints=[
    ['#173b36','#408243','#c4be52'],['#9f622e','#d5c573','#6d8849'],
    ['#d8bb80','#998f5b','#a9ac68'],['#484954','#bcbdc0','#586a67'],
    ['#ceaa5d','#6f8e43','#daca8c'],['#ba8e31','#447831','#c3bc4c'],
    ['#94b451','#5d803b','#c6b653'],['#516357','#8e955e','#827455']
  ][realm];
  for(let i=0;i<1250;i++){
    const x=(rand()*2-1)*520,y=(rand()*2-1)*520,r=7+rand()*68;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,choose(groundTints)+'80');g.addColorStop(1,'transparent');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function patch(x,y,w,d,a,color,edge){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=color;
    ctx.fillRect(-w/2,-d/2,w,d);
    if(edge){ctx.lineWidth=.89;ctx.strokeStyle=edge;ctx.strokeRect(-w/2,-d/2,w,d)}
    ctx.restore();
  }
  function trace(points,width,main=false){
    if(points.length<2)return;
    const line=new Path2D();line.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)line.lineTo(...points[i]);
    ctx.lineCap=ctx.lineJoin='round';
    const paving=['#a88d59','#cfa663','#e4d6b9','#998c7b','#d6b17f','#cda564','#d5bd96','#a38f72'][realm];
    const strata=[[width+3,'#553a242d'],[width+.96,'#59462e72'],[width,paving],[width*.44,'#7d5d3e29']];
    for(const [w,tint] of strata){ctx.lineWidth=w;ctx.strokeStyle=tint;ctx.stroke(line)}
  }
  // An occupancy index for the road ribbons, gardens, cliff faces and embankments.
  const parts=[],crossings=[],plots=[],fields=[],gates=[];
  function segment(a,b,width){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy)||.01;
    return {x:a[0],y:a[1],dx,dy,len,w:width,a:Math.atan2(dy,dx)};
  }
  function distance(x,y,t){
    const u=clamp(((x-t.x)*t.dx+(y-t.y)*t.dy)/(t.len*t.len),0,1);
    const dx=x-t.x-t.dx*u,dy=y-t.y-t.dy*u;return dx*dx+dy*dy;
  }
  const nearRoad=(x,y,gap)=>parts.some(t=>distance(x,y,t)<(t.w*.5+gap)**2);
  const inSite=(x,y,gap)=>sites.some(o=>abs(o.x-x)<o.w*.5+gap&&abs(o.y-y)<o.d*.5+gap);
  function ribbon(points,width,external=false){
    const path=[];let bank=null;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],t=segment(a,b,width);
      if(t.len<1)continue;
      const count=Math.ceil(t.len/2.5);
      let end=a;
      for(let j=0;j<=count;j++){
        const x=a[0]+t.dx*j/count,y=a[1]+t.dy*j/count,d=waterDist(x,y);
        if(d<=.6&&(geo.shore||geo.dockside&&y>rad*.92))break;
        if(d<3.6&&!bank)bank=[x,y];
        if(d>=3.6&&bank){
          const span=segment(bank,[x,y],width);
          if(span.len>6&&span.len<96&&waterDist(span.x+span.dx/2,span.y+span.dy/2)<0)crossings.push(span);
          bank=null;
        }
        end=[x,y];
        if(j===0||j===count||d<6)path.push(end);
      }
      const piece=segment(a,end,width);
      if(piece.len>2)parts.push({...piece,external});
      if(end[0]!==b[0]&&hypot(end[0]-b[0],end[1]-b[1])>.1||abs(end[1]-b[1])>.1)break;
    }
    trace(path,width);
  }
  for(const r of roads)ribbon(r.points,r.width,!!r.external);
  const wallParts=walls.flatMap(({points,h})=>points.slice(1).map((b,i)=>({...segment(points[i],b,3.4),h})));
  const reserved=(x,y,r)=>inSite(x,y,r)||wallParts.some(t=>distance(x,y,t)<(r+3)**2);
  for(const [x,y,w,d] of pads)patch(x,y,w,d,0,realm===0?'#7c804d':realm===3?'#928679':'#cbaf81','#93704c88');
  // Fields align to terraces and property lines rather than a circle.
  if([5,6,4,1].includes(realm)){
    const n=realm===5?165:realm===6?92:realm===1?22:39;
    for(let j=0;j<n;j++){
      const x=rand()*710-355,y=rand()*710-355;
      const w=28+rand()*49,d=21+rand()*36,angle=.25*sin(y*.015)+.2*cos(x*.02);
      if((abs(x)<rad*.91&&abs(y)<rad*.88)||waterDist(x,y)<44||nearRoad(x,y,27)||reserved(x,y,26)||
        fields.some(q=>abs(q.x-x)<(q.w+w)*.51&&abs(q.y-y)<(q.d+d)*.52)||
        abs(elevation(x+18,y)-elevation(x-18,y))+abs(elevation(x,y+16)-elevation(x,y-16))>8)continue;
      fields.push({x,y,w,d,angle});
      const grapes=realm===5&&rand()<.54;
      patch(x,y,w,d,angle,grapes?'#75913f':choose(['#d6ae51','#adc16b','#cb9145','#ccb35b','#8da450']),'#645f32');
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      for(let t=1;t<w;t+=grapes?3.25:1.9){
        ctx.fillStyle=grapes?'#31532abc':'#6a411b50';ctx.fillRect(t-w*.5,-d*.5,grapes?1:.62,d);
      }
      ctx.restore();
      if(grapes)for(let j=-2;j<=2;j++){
        const f=anchor(x,y,0,angle),[u,v]=f(j*w*.17,0,0);
        box(u,v,elevation(u,v)-.5,1.65,d*.94,1.96,'#527b38',11,angle);
      }
    }
  }
  // Place houses on street frontages. Test oriented footprints on all four
  // axes plus every corner's height before a plot is accepted.
  function parcel(x,y,w,d,a){
    const c=cos(a),s=sin(a);
    return {x,y,w,d,a,axes:[[c,s],[-s,c]],half:[w*.5+.71,d*.5+.74]};
  }
  function touches(p,q){
    const x=q.x-p.x,y=q.y-p.y;
    if(x*x+y*y>Math.pow(p.w+p.d+q.w+q.d,2)*.48)return false;
    for(const t of [p,q])for(const [u,v] of t.axes){
      const range=o=>o.half[0]*abs(o.axes[0][0]*u+o.axes[0][1]*v)+o.half[1]*abs(o.axes[1][0]*u+o.axes[1][1]*v);
      if(abs(x*u+y*v)>range(p)+range(q))return false;
    }
    return true;
  }
  function plant(x,y,w,d,a){
    const r=max(w,d)*.50;
    if(reserved(x,y,r)||nearRoad(x,y,min(w,d)*.40)||!geo.fits(x,y,w,d,a))return;
    if(fields.some(q=>abs(q.x-x)<q.w*.56+r&&abs(q.y-y)<q.d*.56+r))return;
    const lot=parcel(x,y,w,d,a);
    if(plots.some(p=>touches(lot,p)))return;
    plots.push(lot);
    patch(x,y,w+3.2,d+3.2,a,realm===3?'#4e403781':'#76503455');
    patch(x,y,w+.86,d+.83,a,'#46342255');
    home(x,y,w,d,a,rand()<.14);homes++;
  }
  const clearance=[2.8,6,1.65,1.21,1.15,3.6,1.1,2.35][realm];
  for(const t of parts){
    const vx=t.dx/t.len,vy=t.dy/t.len;
    for(const side of [-1,1]){
      let offset=rand()*(village?5:3);
      while(offset<t.len){
        const w=(realm===7?12:realm===1?9:6.7)+rand()*(realm===5?7.3:4.45),d=realm===1?w:5.8+rand()*3.4;
        const gap=clearance*(.8+rand()*.78);
        const u=offset+w*.5;
        offset+=w+gap+.54;
        if(u>t.len+1||rand()<(t.external?.58:village?.18:.045))continue;
        const reach=(d/2+t.w*.5+1.75+rand()*gap*.7)*side;
        const x=t.x+u*vx-reach*vy,y=t.y+u*vy+reach*vx;
        if(abs(x)>rad*1.18||abs(y)>rad*1.11||t.external&&hypot(x,y)>rad*1.31)continue;
        const r=realm===2?.008:.063;
        plant(x,y,w,d,t.a+(side===1?PI:0)+(rand()-.5)*r);
      }
    }
  }
  if(!homes)for(let j=0;j<90&&homes<5;j++)plant((rand()-.5)*rad*2,(rand()-.5)*rad*2,7,6,0);
  // Earth, meadow and gravel are lit by the same sun as the roofs.
  const land=ctx.getImageData(0,0,2048,2048);
  for(let i=0;i<land.data.length;i+=4){
    const n=rand()*23-11;
    land.data[i]+=n;land.data[i+1]+=n;land.data[i+2]+=n;
  }
  ctx.putImageData(land,0,0);
  // A fine inner elevation grid, with progressively wider strips towards
  // the distant watershed. The river is a distinct, nearly level surface.
  const axis=[0];
  for(let k=0;k<1500;){k+=k<212?(geo.canals?2.25:3):k<422?7:k<690?15:27;axis.push(k)}
  axis.unshift(...axis.slice(1).reverse().map(t=>-t));
  let row;
  for(const y of axis){
    const next=axis.map(x=>[x,y,elevation(x,y)]);
    if(row)for(let i=1;i<axis.length;i++){
      const a=row[i-1],b=row[i],c=next[i],d=next[i-1];
      const high=(a[2]+b[2]+c[2]+d[2])*.25;
      const snow=clamp((high-(realm===3?34:alpine?87:105))/33,0,1);
      const rocky=clamp((high-26)/41,0,1)*(1-snow);
      const color=[.643-.15*rocky+.29*snow,.667-.18*rocky+.26*snow,.408-.034*rocky+.5*snow];
      face(a,b,c,null,color,-1);face(a,c,d,null,color,-1);
    }
    row=next;
  }
  const terrainEnd=pos;
  // The triangulated banks cut the water plane. Inland sites stay entirely dry.
  if(geo.hasWater){
    const tint=coastal?'#236673':lakeside?'#357d7e':'#538e94';
    for(let v=-1500;v<1500;v+=60)for(let u=-1500;u<1500;u+=60){
      if(waterDist(u+30,v+30)>62)continue;
      face([u,v,.54],[u+60,v,.54],[u+60,v+60,.54],[u,v+60,.54],tint,14,2,2);
    }
  }
  for(const c of crossings){
    const {x,y,dx,dy,w,len,a}=c;
    const z=max(3.3,(elevation(x,y)+elevation(x+dx,y+dy))*.5+.43);
    bridge(x+dx/2,y+dy/2,a,len+4,w+1,z);
  }
  // Harbour quays are measured from the actual water edge at each pile.
  if(geo.dockside){
    const amount=village?1:realm===7?5:capital?3:2;
    const step=village?21:realm===7?rad*.166:24;
    for(let j=-amount;j<=amount;j++){
      const x=j*step;
      let y=geo.shore?edge(x):rad*.62;
      if(!geo.shore){while(y<rad+152&&waterDist(x,y)>0)y+=1}
      if(waterDist(x,y+6)>0)continue;
      const l=(realm===7?42:24)+rand()*19;
      if(geo.shore&&!village){
        const {B,beam}=frame(x,y,0);
        B(0,-10,-.9,7,11,4.1,'#7a6853',6,0,4);
        if(j%2===0){
          B(1,2,2.44,1.02,1.02,10.1,'#5c4029',9);
          beam([1,2,11.7],[10,2,15.1],.59,'#986845');
          beam([1,2,6],[8.4,2,14.45],.48,'#80592f');
          beam([10,2,15],[10,2,7.3],.1,'#392a1e');
          B(10,2,5.7,2,2,1.74,'#bc8740',9);
          for(let n=0;n<3;n++)B(-1,5+n*2.1,2.6,1.85,1.85,1.64,'#a97a46',9);
        }
      }
      box(x,y+l*.5-8,1.72,6,l,.98,'#c08b58',9,0,5);
      for(let d=-7;d<l-7;d+=6)for(const m of [-2.58,2.58])box(x+m,y+d,-2,.76,.76,5.5,'#69472c');
      if(j%2===0||realm===7){
        ship(x+7.8,y+l-20+rand()*8,PI*.5+(rand()-.5)*.16,realm===7?.83+rand()*.43:.8);
        if(realm===7&&abs(j)<4&&abs(j)%2===1)ship(x-9,y+l+27+rand()*21,1.14+rand()*.7,1.29+rand()*.35);
      }
    }
  }
  if(geo.canals){
    const s=rad/160;
    // Follow both sides of the actual three water channels, leaving the
    // junctions open to boats and the crossings clear for the bridge spans.
    function embankment(centre,start,end){
      const n=Math.ceil((end-start)/5.1);
      for(let i=0;i<n;i++){
        const A=centre(start+(end-start)*i/n),B=centre(start+(end-start)*(i+1)/n);
        const x=(A[0]+B[0])/2,y=(A[1]+B[1])/2,t=segment(A,B,1);
        if(waterDist(x,y)<-.4||waterDist(...A)<-1||waterDist(...B)<-1||nearRoad(x,y,.7))continue;
        const level=clamp(elevation(x,y)+.73,2.7,4.55);
        box(x,y,-1,t.len+.2,1.18,level+1,'#d4ae80',6,t.a,4.1);
        box(x,y,level,t.len+.27,1.48,.36,'#efd2a2',6,t.a);
        if(i%3===0)box(x,y,level+.22,.71,.75,.84,'#634836',9,t.a);
      }
    }
    for(const side of [-1,1]){
      embankment(x=>[x,geo.cut(x)+side*(8*s+1.68)],-rad*1.24,rad*1.24);
      embankment(y=>[geo.canalX(y)+side*(6*s+1.68),y],-rad*1.17,geo.cut(51*s)-s*8);
      embankment(y=>[-67*s+side*(5.5*s+1.68),y],-86*s,geo.cut(-67*s)-s*8);
    }
    for(let j=-4;j<=4;j++){
      const x=(j*36+4)*s,y=geo.cut(x);
      if(!nearRoad(x,y,5))ship(x,y,0,(.39+rand()*.08)*s);
    }
  }
  for(const t of wallParts){
    const n=Math.ceil(t.len/6);
    for(let i=0;i<n;i++){
      const u=(i+.5)/n,x=t.x+u*t.dx,y=t.y+u*t.dy,z=elevation(x,y);
      if(waterDist(x,y)<1)continue;
      if(nearRoad(x,y,1.75)){
        if(realm===6&&!gates.some(([u,v])=>hypot(x-u,y-v)<15)){
          const {B,arc,F}=frame(x,y,z,1,t.a);
          gates.push([x,y]);
          for(const side of [-1,1]){
            B(side*6,0,-4,3.6,5.6,t.h+8,'#f0e3c5',6,0,5);
            F(side*6,0,t.h+4,.86);
          }
          arc(0,0,3,4.8,1.1,'#e9d3b3');
          B(0,0,7.5,12.6,4.4,max(2,t.h-5),'#f3dfbe',6);
        }
        continue;
      }
      const stone=realm===6?'#eddfc0':'#a99177';
      box(x,y,z-4,t.len/n+.4,3.5,t.h+4,stone,6,t.a,6);
      box(x,y,z+t.h-.51,t.len/n+.45,4.13,.99,stone,6,t.a);
      for(const dx of [-1.7,1.7])box(x+cos(t.a)*dx,y+sin(t.a)*dx,z+t.h+.27,1.55,3.23,1.39,stone,6,t.a);
    }
    if(waterDist(t.x,t.y)>5&&!nearRoad(t.x,t.y,3)){
      const f=frame(t.x,t.y,elevation(t.x,t.y));f.spire(0,0,0,4.44,t.h+7);
      f.F(0,0,t.h+23,.86);
    }
  }
  for(const o of sites)landmark(o);
  if(realm===3||realm===7||realm===2){
    const snow=realm===3;
    for(let j=0;j<(snow?190:65);j++){
      const x=rand()*530-265,y=-rad*.81-rand()*151;
      if(nearRoad(x,y,8)||reserved(x,y,10)||waterDist(x,y)<13||plots.some(q=>hypot(x-q.x,y-q.y)<17))continue;
      const z=elevation(x,y),r=5+rand()*16,h=(snow?20:9)+rand()*(snow?55:20);
      const tint=choose(snow?['#595860','#666571','#828080']:['#807863','#928d74']);
      const height=min(h,r*2.46)*(snow?1.24:.92);
      crag(x,y,z,r*1.26,height,tint,snow&&z+height>62);
      crag(x+r*.78,y+3,z-3,r*.92,height*.66,tint);
    }
  }
  for(let i=0;i<profile.trees*1.45;i++){
    const x=(rand()-.5)*780,y=(rand()-.5)*780,r=hypot(x,y);
    if(waterDist(x,y)<3||reserved(x,y,2.3)||nearRoad(x,y,2.4)||fields.some(q=>abs(x-q.x)<q.w*.55&&abs(y-q.y)<q.d*.55))continue;
    if(r<rad*1.14&&rand()>(realm===0?.94:realm===5?.46:.19))continue;
    if(plots.some(q=>abs(q.x-x)<q.w*.56+2&&abs(q.y-y)<q.d*.6+2))continue;
    const h=(realm===0?8:realm===1?2.5:4.2)+rand()*(realm===0?10:realm===1?3.6:7.7);
    pine(x,y,h);
  }
  // Project the completed mesh into the continental frame once, not per frame.
  const c=cos(geo.yaw),u=sin(geo.yaw);
  for(let i=0;i<pos;i+=9){
    const x=data[i],y=data[i+1];data[i]=x*c-y*u;data[i+1]=x*u+y*c;
  }
  const anchors=sites.map(o=>{
    const [x,y]=point(o.x,o.y);return {...o,x,y,z:elevation(o.x,o.y)};
  });
  return {place,rad,style,vertices:data.subarray(0,pos),terrainEnd,texture:ctx.canvas,span,homes,trees,
    elevation:(x,y)=>elevation(c*x+u*y,c*y-u*x),coastal,alpine,anchors,
    orbit:-geo.yaw-.23,bridges:crossings.length,streetCount:roads.length};
}
