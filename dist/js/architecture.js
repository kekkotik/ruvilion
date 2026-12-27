// All roofs, ornaments, animals, bridges and buildings share the settlement's
// depth and shadow passes. Distances in this module are local metres.
function localBuilders({place,realm,style,rand,choose,box,round,roof,face,flag,anchor,pine,crag,ground,wet}){
  const {cos,sin,PI,hypot,max,min,abs}=Math,TAU=2*PI;
  const village=place.type==='Village',capital=place.type==='Capital';
  const stone=['#847f6f','#b79771','#fff4db','#787479','#f3d1a1','#efe0bd','#fff2df','#a09a8c'][realm];
  const gold=style.trim,primary=style.roofs[0],dark='#473126',wood='#966341',slate='#41414a',ivory='#fff2d1';
  const wallId=16+realm,tile=24+realm;
  // Transform one building at a time so a village shrine and a capital temple
  // can use the same joinery without sharing the same plan.
  function frame(x,y,z,k=1,rot=0){
    const p=anchor(x,y,z,rot);
    const at=(u,v,h)=>p(u*k,v*k,h*k);
    const B=(u,v,h,w,d,t,c,id=0,a=0,repeat=0)=>box(...at(u,v,h),w*k,d*k,t*k,c,id,a+rot,repeat*k);
    const R=(u,v,h,r,q,t,c,id=0,n=10,noise=0)=>round(...at(u,v,h),r*k,q*k,t*k,c,id,n,noise);
    const G=(u,v,h,w,d,r,c=primary,a=0,hip=.1)=>roof(...at(u,v,h),w*k,d*k,r*k,a+rot,c,hip);
    const F=(u,v,h,t=1)=>flag(...at(u,v,h),t*k);
    function beam(A,D,r,c,n=4){
      const a=at(...A),d=at(...D),dx=d[0]-a[0],dy=d[1]-a[1],dz=d[2]-a[2],L=hypot(dx,dy,dz)||1,t=hypot(dx,dy);
      const ux=t?dy/t:1,uy=t?-dx/t:0,vx=-dz*uy/L,vy=dz*ux/L,vz=(dx*uy-dy*ux)/L;
      const offset=(i,v)=>{const q=(i+.5)*TAU/n,j=r*k*cos(q),h=r*k*sin(q);return [v[0]+ux*j+vx*h,v[1]+uy*j+vy*h,v[2]+vz*h]};
      for(let i=0;i<n;i++)face(offset(i,a),offset(i+1,a),offset(i+1,d),offset(i,d),c);
    }
    function arc(u,v,h,r,thick,c,angle=0){
      const a=i=>[u+cos(angle)*r*cos(PI*i/10),v+sin(angle)*r*cos(PI*i/10),h+r*sin(PI*i/10)];
      for(let i=0;i<10;i++)beam(a(i),a(i+1),thick,c);
    }
    function hoop(u,v,h,r,thick,c,angle=0,tilt=0){
      const a=i=>{const t=i*TAU/24,m=cos(t)*r,l=sin(t)*r*sin(tilt);return [u+m*cos(angle)-l*sin(angle),v+m*sin(angle)+l*cos(angle),h+sin(t)*r*cos(tilt)]};
      for(let i=0;i<24;i++)beam(a(i),a(i+1),thick,c);
    }
    function gem(u,v,h,r,t,c){
      R(u,v,h,0,r,t*.42,c,0,6);R(u,v,h+t*.42,r,0,t*.58,c,0,6);
    }
    function dome(u,v,h,r,c,spire=true){
      R(u,v,h-.88,r*1.06,r*1.06,1.05,gold,0,16);
      let pr=r,pz=h;
      for(let j=1;j<=5;j++){
        const a=j*PI/10,nr=r*cos(a),nz=h+r*sin(a)*.94;
        R(u,v,pz,pr,nr,nz-pz,c,tile,16);pr=nr;pz=nz;
      }
      for(let j=0;j<8;j++){
        const q=TAU*j/8,loc=i=>[u+cos(q)*r*cos(i*PI/8),v+sin(q)*r*cos(i*PI/8),h+r*.96*sin(i*PI/8)];
        for(let i=0;i<4;i++)beam(loc(i),loc(i+1),r*.029,gold);
      }
      if(spire){R(u,v,pz-.3,r*.13,0,r*.55,gold,0,8);gem(u,v,pz+r*.26,r*.105,r*.29,'#ffdd8b')}
    }
    function pennant(u,v,z,d,banner=style.flag){
      B(u,v,z-d*.65,d*.36,.22,d*.65,banner);
      face(at(u-d*.18,v+.16,z-d*.65),at(u,v+.16,z-d),at(u+d*.18,v+.16,z-d*.65),null,banner);
      B(u,v,z-.21,d*.44,.3,.31,gold);gem(u,v+.2,z-d*.56,d*.09,d*.38,'#ffde83');
    }
    function door(u,v,h,w,t){
      B(u,v,h,w,.8,t,'#342626');B(u,v+.42,h,w*.81,.34,t*.93,'#96613a',9);
      for(let i of [-1,1])B(u+i*w*.54,v+.1,h,.6,1.4,t+.6,stone,6);
      for(let i of [.25,.72])B(u,v+.68,h+t*i,w*.85,.15,.35,'#422f25');
      B(u,v,h+t,w*1.28,1.5,.8,gold);
    }
    function spire(u,v,h,r,t,c=primary){
      R(u,v,h-3,r*1.2,r,t+3,stone,6,8);
      R(u,v,h+t*.57,r*1.04,r*1.04,t*.4,'#fff8d9',7,8);
      R(u,v,h+t-.4,r,r*1.28,1.7,stone,6,8);
      R(u,v,h+t+1,r*1.33,r*.65,r*1.04,c,tile,8);
      R(u,v,h+t+1+r*1.04,r*.7,0,r*2.63,c,tile,8);
      gem(u,v,h+t+r*3.5,.73,3.8,gold);
    }
    function court(u,v,h,num,space,ht,c){
      const left=u-num*space*.5;
      for(let j=0;j<=num;j++){
        const x=left+j*space;
        B(x,v,h,1.2,1.5,ht,c,6);B(x,v,h+ht-.4,1.65,1.9,.66,gold);
        if(j<num)arc(x+space/2,v,h+ht,space*.5,.67,c);
      }
      B(u,v,h+ht+space/2,num*space+1.65,2.25,1.25,c,6);
    }
    function hall(u,v,z,w,d,t,c=primary,g=6,hip=.2){
      B(u,v,z-3,w+1,d+1,4.3,stone,6,0,5);
      B(u,v,z+.7,w,d,t,choose(style.walls),wallId,0,Math.max(9,w/3));
      B(u,v,z+t,w+.86,d+.86,1.05,gold);
      G(u,v,z+t+1,w,d,g,c,0,hip);
    }
    function statue(x,y,z,k=1){
      B(x,y,z-2,4.6*k,4.6*k,3.2*k+2,stone,6);B(x,y,z+3.1*k,5*k,5*k,.6*k,gold);
      const c=realm===2?'#6f9b8b':'#81766a';
      R(x,y,z+3.7*k,1.8*k,1.15*k,4.7*k,c,0,7);
      R(x,y,z+8.4*k,1.1*k,1.68*k,2*k,c,0,7);
      R(x,y,z+10.4*k,1.02*k,.91*k,2.35*k,c,0,7);
      for(const i of [-1,1])beam([x+i*k,y,z+9.7*k],[x+i*2.2*k,y+1.9*k,z+(i>0?10.9:8)*k],.56*k,c,6);
      beam([x+2.2*k,y+1.9*k,z+3.7*k],[x+2.2*k,y+1.9*k,z+13.8*k],.21*k,gold);
      gem(x+2.2*k,y+1.9*k,z+13.7*k,.7*k,1.65*k,'#efd184');
    }
    function yurt(u,v,z,r,c,royal=false){
      const h=r*(royal?.79:.68),peak=z+h+r*(royal?.84:.68);
      R(u,v,z-1,r*1.02,r,h+1,'#fff0ce',17,16);
      for(const n of [.09,.82])R(u,v,z+h*n,r*1.025,r*1.025,r*.065,'#823c26',0,16);
      R(u,v,z+h,r*1.14,r*.54,(peak-z-h)*.74,c,25,16);
      R(u,v,z+h+(peak-z-h)*.74,r*.54,r*.20,(peak-z-h)*.26,c,25,16);
      R(u,v,peak,r*.22,r*.21,.65,gold,0,12);
      B(u,v+r,z,r*.39,.36,h*.82,'#472d20',9);
      if(royal){
        for(let i=0;i<12;i++){const a=i*PI/6;beam([u+r*1.14*cos(a),v+r*1.14*sin(a),z+h],[u+r*.18*cos(a),v+r*.18*sin(a),peak],.23,gold)}
        gem(u,v,peak+.6,2.5,6,gold);F(u,v,peak+4,2.2);
      }
    }
    function tentRoof(u,v,z,w,d,h,c,ox=false){
      // Raised hollow ridges and split gables give the roofs their local silhouette.
      const lengths=[-.59,-.44,0,.44,.59],rise=[1.52,1.12,.93,1.12,1.52];
      for(let i=0;i<4;i++){
        const pt=(j,s)=>at(u+w*lengths[j],v+s*d*(j===0||j===4?.45:.62),z+h*(s?(j===0||j===4?.24:0):rise[j]));
        for(let j of [-1,1])face(pt(i,j),pt(i+1,j),pt(i+1,0),pt(i,0),c,tile,w/12,1);
        beam([u+w*lengths[i],v,z+h*rise[i]],[u+w*lengths[i+1],v,z+h*rise[i+1]],.32,ox?'#db9a51':gold);
      }
      for(const j of [-1,1]){
        const a=u+j*w*.5;
        face(at(a,v-d*.49,z),at(a,v+d*.49,z),at(a,v,z+h*1.32),null,'#b0885b',9,1,1,true);
        if(ox){
          beam([u+j*w*.49,v,z+h*1.22],[u+j*w*.68,v,z+h*1.82],.56,wood);
          gem(u+j*w*.68,v,z+h*1.72,.73,1.85,gold);
        }
      }
    }
    function stall(x,y,z,c){
      B(x,y,z-.6,5.8,3.4,1.6,wood,9);
      for(let a of [-2.55,2.55])for(let b of [-1.5,1.5])B(x+a,y+b,z,.19,.19,3.5,dark);
      for(let n=-3;n<3;n++)for(let t of [-1,1]){
        face(at(x+n*1.1,y+t*2.2,z+3.1),at(x+(n+1)*1.1,y+t*2.2,z+3.1),at(x+(n+1)*1.1,y,z+4.2),at(x+n*1.1,y,z+4.2),n%2?ivory:c);
      }
      for(let j=-1;j<=1;j++)B(x+1.57*j,y+.72,z+.96,1.31,1.05,.6,['#be4626','#e0a43c','#819443'][j+1]);
      R(x+3.43,y,z-.4,.68,.7,1.83,'#aa6a3f',9,8);
    }
    return {at,B,R,G,F,beam,arc,hoop,gem,dome,pennant,door,spire,court,hall,statue,yurt,tentRoof,stall};
  }
  // The local guild sets a shared profile for one settlement, then builders
  // vary ridge heights, trim, bays and entrances one parcel at a time.
  const guild=makeRandom('guild/'+place.id),ridge=.83+guild()*.44,
    eaves=.83+guild()*.32,signature=style.roofs[Math.floor(guild()*4)],
    facade=style.walls[Math.floor(guild()*style.walls.length)],courts=guild();
  function home(x,y,w,d,a,special){
    const z=ground(x,y),{at,B,R,G,F,beam,gem,dome,door,yurt,tentRoof}=frame(x,y,z,1,a);
    const wall=rand()<.46?facade:choose(style.walls),roofColor=rand()<.52?signature:choose(style.roofs);
    const h=((village?4.1:capital?7.4:5.9)+rand()*2.7+(special?3.2:0))*eaves;
    const tall=realm===3||realm===7;
    const accents=makeRandom('porch/'+place.id+'/'+x.toFixed(1)+'/'+y.toFixed(1));
    const variation=accents();
    if(realm===1&&!special){
      const r=min(w,d)*.53;
      yurt(0,0,0,r,roofColor);
      if(variation<.37){
        const g=frame(x,y,z,1,a);
        for(const side of [-1,1])g.beam([side*r*.61,r*.82,r*.69],[side*r*.61,r*1.26,-.24],.17,wood);
        face(at(-r*.6,r*.85,r*.69),at(r*.6,r*.85,r*.69),at(r*.6,r*1.25,r*.41),at(-r*.6,r*1.25,r*.41),signature,25);
      }else if(variation>.69)F(-r*.85,r*.7,-.32,1.26);
      return;
    }
    const stilt=realm===0&&rand()<.43;
    if(stilt){
      for(const i of [-1,1])for(const j of [-1,1])B(i*w*.4,j*d*.4,-2,.71,.71,5.4,dark);
      B(0,0,2.53,w+1,d+.9,.75,wood,9);
      for(let j=0;j<6;j++)B(0,d/2+.23+j*.41,2.41-j*.51,2.15,.56,.67,wood);
    }else B(0,0,-2,w+.35,d+.35,2.9,stone,6,0,5);
    const b=stilt?3.08:.76;
    B(0,0,b,w,d,h,wall,wallId);
    B(0,0,b+h-.2,w+.52,d+.66,.55,realm===2||realm===4?gold:dark);
    const top=b+h,peak=d*(tall?.75:realm===2||realm===4?.34:.52)*ridge;
    if(realm===0||realm===7)tentRoof(0,0,top,w,d,peak,roofColor,realm===7);
    else if(realm===2&&rand()<.42){
      B(0,0,top,w+.7,d+.7,.72,ivory,6);
      R(0,0,top+.52,d*.405,d*.405,1.2,stone,7);
      dome(0,0,top+1.5,d*.407,roofColor,false);
    }else if(realm===4&&rand()<.46){
      B(0,0,top,w+.41,d+.38,.61,'#eaca96',6);
      for(let i of [-1,1])B(0,i*d*.48,top+.5,w,.47,.84,stone);
      B(-w*.1,-d*.1,top+.58,w*.59,d*.62,2.68,ivory,20);
      G(-w*.1,-d*.1,top+3.2,w*.63,d*.65,2.34,roofColor,0,.73);
    }else G(0,0,top,w,d,peak,roofColor,0,realm===3?.12:realm===4?.8:rand()<.5?.44:.05);
    if(!stilt)for(let i=0;i<2;i++)B(0,d/2+.28+i*.46,-.67,2.54+i*.3,.62,1.45-i*.39,stone,6);
    if(realm===3||realm===6||realm===5){
      const cx=w*.3;
      B(cx,-d*.18,top+.5,1.15,1.18,peak+.96,realm===3?'#433f40':'#d1a185',6);
      B(cx,-d*.18,top+peak+1.2,1.59,1.65,.5,dark);
      if(realm===3)for(const i of [-1,1])B(i*w*.48,0,-1,.98,d+1.2,h+2.1,'#666369',6);
    }
    if(realm===4||realm===5||special){
      const u=d*.5,z=b+h*.59;
      B(0,u+.6,z-.33,w*.75,1.73,.38,wood,9);
      for(const i of [-1,1])B(i*w*.33,u+1.1,0,.33,.33,z+.6,dark);
      B(0,u+1.3,z+.45,w*.72,.16,.27,gold);
      if(realm===5)for(let i=-2;i<=2;i++)R(i*1.03,u+1.45,z,.63,.44,.9,i%2?'#658336':'#d88439',11,5);
      if(realm===4)face(at(-w*.4,u,z+2),at(w*.4,u,z+2),at(w*.4,u+2.25,z+1.43),at(-w*.4,u+2.25,z+1.43),choose(style.roofs),8);
    }
    if(realm===7){
      for(const side of [-1,1]){
        const end=side*(w*.49);
        for(const j of [-1,1])beam([end,j*d*.54,top],[end,-j*d*.11,top+peak+1.25],.23,gold);
        gem(end,0,top+peak-.51,.41,1.85,gold);
      }
      if(special||rand()<courts*.7){
        B(0,d*.49,b,3.7,2,h*.61,wood,9);G(0,d*.5,b+h*.6,3.3,3.3,2.9,roofColor,PI/2);
        door(0,d*.5+1,b,1.7,3.4);
      }
    }else if(realm===0){
      if(stilt||special){
        for(const side of [-1,1]){
          B(side*w*.34,d*.5+.61,b-.28,w*.29,1.84,.3,wood);
          for(let i=0;i<4;i++)B(side*(w*.23+i*.55),d*.5+1.36,b,.12,.12,1.1,wood);
          B(side*w*.34,d*.5+1.36,b+1.07,w*.31,.19,.17,wood);
        }
      }
      if(rand()<.5+courts*.36)for(let i=0;i<4;i++)R(-w*.36+i*.54,d/2+.33,top-(i%3)*.63-1.74,.23,.66,2.2,'#52783e',11,5);
    }else if(realm===6&&(special||rand()<courts*.54)){
      for(const side of [-1,1]){
        B(side*w*.24,d*.29,top+.14,2.03,2.7,1.92,ivory,6);
        B(side*w*.24,d*.29+1.36,top+.65,.72,.12,1.21,dark);
        G(side*w*.24,d*.29,top+1.95,2.3,2.1,1.68,roofColor,PI*.5,.05);
      }
    }else if(realm===2&&special){
      for(let j=-1;j<=1;j++)B(j*w*.34,d/2+.66,-1,.57,.57,h+1.5,ivory);
      B(0,d/2+.46,top-.34,w+.17,1.77,.58,gold);
    }
    // Small workshops and household fittings are attached to the same plot
    // as the entrance, so they face the lane even on steep switchbacks.
    const front=d*.5,outer=w*.36;
    if(realm===3&&variation<.54){
      const t=top+peak;
      B(-outer,front+.41,-.6,2.1,1.24,h*.75+1.5,slate,6);
      R(-outer,front+.4,h*.75,.86,.51,t-h*.75+.58,'#6b5246',6,7);
      R(-outer,front+.4,t+.5,.71,.69,.41,'#ea883c',0,7);
      B(-outer,front+1.07,1.19,1.16,.15,1.25,'#f47d25');
      B(-outer,front+1.18,1.18,.72,.13,.56,'#ffd761');
    }else if(realm===4){
      if(variation<.33){
        const u=-w*.32;
        B(u,0,top-1,w*.33,d*.64,peak+2.2,wall,20);
        R(u,0,top+peak+1,w*.21,w*.22,.71,gold,0,8);
        dome(u,0,top+peak+1.63,w*.199,variation<.15?gold:signature,false);
      }else if(variation>.69)for(let i=-1;i<=1;i++){
        B(i*w*.237,front+1.43,b+h*.53,w*.17,.17,1.4,choose(['#ad4d34','#178880','#bd8831']));
        B(i*w*.237,front+1.45,b+h*.53+.18,w*.17,.18,.15,ivory);
      }
      if(special||variation>.78)for(let i=0;i<3;i++)R(outer-i*.61,front+.7,b-.85,.48,.32,1.51,wood,9,7);
    }else if(realm===5&&variation>.37){
      R(-outer,front+.89,-.26,.61,.64,1.63,'#a56932',9,9);
      for(let j=0;j<2;j++)R(-outer,front+.89,.17+j*.82,.68,.68,.14,dark,0,9);
      if(variation>.78){R(outer,0,-1,1.62,1.39,top+1.38,'#edbc82',6,9);R(outer,0,top+.35,1.83,0,3.56,signature,tile,9)}
    }else if(realm===6&&variation<.31){
      const g=frame(x,y,z,1,a);
      g.spire(-outer,front-.72,0,1.49,top+1.12,signature);
      g.pennant(outer,front+.27,top-.38,3.32);
    }else if(realm===0&&variation<.51){
      const u=w*.25;
      for(let j=0;j<3;j++)R(u-.48*j,-front*.8,top+(2-j*.95),.53,.72,1.45,'#3b6936',11,6);
    }else if(realm===2&&variation<.25){
      const g=frame(x,y,z,1,a);
      g.hoop(0,0,top+peak+2,1.53,.136,gold,variation*6,.3);
      g.gem(0,0,top+peak+.48,.64,2.2,'#79d6ed');
    }
    if(special&&realm!==0&&realm!==2)F(w*.32,d*.22,top+peak-.7,.73);
  }
  function landmark(o){
    const {x,y,id,scale:k}=o;
    const base=ground(x,y);
    const {at,B,R,G,F,beam,arc,hoop,gem,dome,pennant,door,spire,court,hall,statue,yurt,tentRoof,stall}=frame(x,y,base,k);
    // Forest citadels lie between giant trunks and high timber walkways.
    if(id==='flowers'){
      for(let i=0;i<154;i++){
        const u=(rand()-.5)*41,v=sin(u*.18)*5+(rand()-.5)*14,h=1.4+rand()*2.1;
        const z=(ground(x+u*k,y+v*k)-base)/k;
        B(u,v,z-.43,.135,.135,h+.45,'#374028');
        for(let j=0;j<4;j++){
          const a=j*PI*.5+u,leaf=at(u+cos(a)*.76,v+sin(a)*.76,z+h+.72);
          face(at(u,v,z+h-.66),at(u-sin(a)*.39,v+cos(a)*.39,z+h),leaf,at(u+sin(a)*.39,v-cos(a)*.39,z+h),j%2?'#be1726':'#881222');
        }
        gem(u,v,z+h-.32,.27,.88,'#ff8234');
      }
    }else if(id==='grove'||id==='shrine'){
      const big=id==='grove';
      const n=big?5:3;
      for(let i=0;i<n;i++){
        const a=i*TAU/n-.28,u=cos(a)*(big?24:13),v=sin(a)*(big?20:10),t=big?17+5*sin(a):11;
        R(u,v,-4,3.8,1.65,t+14,'#60422c',9,8);
        for(let j=0;j<4;j++)beam([u+6*cos(j*1.57),v+6*sin(j*1.57),-2],[u,v,8],1.55,wood);
        R(u,v,t+4,7,10,5,'#426538',11,9,.46);
        R(u,v,t+9,10,0,12,'#315a3b',11,9,.4);
        if(big){
          B(u,v,t-4,13,12,1.4,wood,9);
          B(u,v,t-3,11,9,6,'#c8a270',16);
          tentRoof(u,v,t+3,12,10,4.5,primary);
          const len=hypot(u,v),q=Math.atan2(v,u);
          B(u/2,v/2,t-4,len,3.6,.65,'#b18758',9,q);
          for(const side of [-1,1])beam([-sin(q)*side*1.7,cos(q)*side*1.7,t-2.3],[u-sin(q)*side*1.7,v+cos(q)*side*1.7,t-2.3],.29,dark);
        }
      }
      if(big){
        R(0,0,-4,12,9,18,stone,6,8);
        for(let j=0;j<3;j++){
          const z=11+j*8,w=25-j*5;
          B(0,0,z,w-4,w*.62,7.6,'#c7ad7b',16);tentRoof(0,0,z+7,w,w*.72,5,choose(style.roofs));
        }
        gem(0,0,34,2.9,11,'#92e1a4');hoop(0,0,40,6,.44,gold);
        door(0,10,0,5,8);
      }else{
        R(0,0,-2,6.5,5.8,4,stone,6);gem(0,0,2,3,11,'#9ee1b4');hoop(0,0,9,7,.55,gold);
      }
    }else if(id==='maze'){
      B(0,0,-3,42,48,3.14,'#ae9869',12);
      for(let j=0;j<4;j++){
        const w=40-j*10,d=47-j*10;
        for(const i of [-1,1]){
          B(i*w/2,0,-1,2.4,d,4.3,'#36542a',11);
          const gap=j%2===0?i*4:-i*4;
          B(gap,i*d/2,-1,Math.max(2,w-7),2.45,4.3,'#466232',11);
        }
      }
      gem(0,0,1,1.3,6,'#e6d586');
    }else if(id==='tent'){
      yurt(0,0,0,22,'#c66b39',true);
      for(const side of [-1,1]){
        yurt(side*22,12,0,9,'#eac59b');
        for(let j=0;j<3;j++){
          const u=side*(11+j*5),v=23+j*3;
          B(u,v,-1,.56,.56,14,dark);pennant(u,v,12,7,j%2?'#31617a':'#a74225');
          gem(u,v,13,.72,2.65,gold);
        }
        for(let j=0;j<5;j++){
          const f=t=>[side*(23+8*sin(t*.31)),.5,t*5];
          beam(f(j),f(j+1),1.95-j*.31,ivory,6);
        }
      }
    }else if(id==='horses'){
      for(let j=0;j<=12;j++)for(const dir of [-1,1])B(j*4.5-27,dir*15,-2,.48,.48,4,wood);
      for(const dir of [-1,1])for(const h of [.5,1.55]){
        B(0,dir*15,h,55,.3,.28,wood);B(dir*27,0,h,.3,30,.28,wood);
      }
      for(let i=0;i<15;i++){
        const u=-22+(i%5)*10+rand()*4,v=-10+Math.floor(i/5)*8+rand()*3;
        const c=choose(['#633a26','#3e2a20','#c69a60','#e5dabd']),t=rand()<.5?1:-1;
        B(u,v,1.18,2.78,1.04,1.3,c);
        for(const j of [-1,1])for(const a of [-1,1])B(u+j*1.01,v+a*.37,-.6,.27,.28,2.1,dark);
        beam([u+t,v,2],[u+t*1.45,v,3.29],.52,c);
        B(u+t*1.85,v,2.92,1.21,.72,.68,c);
        beam([u-t*1.27,v,2.19],[u-t*2.05,v,.89],.32,dark);
      }
    }else if(id==='stable'||id==='barracks'){
      hall(0,0,0,49,15,8,id==='stable'?'#9b5e32':'#716357',6);
      for(let u=-21;u<=21;u+=7){B(u,8,.2,5.14,1,5.8,dark);B(u,8.6,2.2,5.17,.46,2,wood,9)}
      F(-20,1,14,1.4);F(20,1,14,1.4);
    }else if(id==='academy'||id==='library'||id==='orrery'){
      const main=id==='academy',r=main?18:11,h=main?24:14;
      if(main)for(let i of [-1,1]){
        hall(i*25,0,0,26,30,13,'#305eaa',5,.66);
        R(i*31,9,-3,7,6.4,25,ivory,7,12);dome(i*31,9,22,7,'#c99237');
        court(i*25,17,0,4,5.3,8.5,ivory);
      }
      R(0,0,-3,r*1.4,r*1.32,6,ivory,6,16);
      R(0,0,3,r*1.12,r*1.12,h-3,'#f6f1dd',7,16);
      for(let i=0;i<16;i++){
        const a=i*PI/8;
        R(r*1.12*cos(a),r*1.12*sin(a),2,1.03,.83,h-2,ivory,0,7);
      }
      R(0,0,h-.6,r*1.21,r*1.21,1.5,gold,0,16);
      if(id==='orrery'){
        for(let j=0;j<3;j++)hoop(0,0,h+12,11.8+j*1.8,.55,j===2?gold:'#966435',j*.9,j*.47);
        gem(0,0,h+6,5,12,'#75d4ef');
        beam([-12,0,h],[12,0,h+24],.52,ivory);
      }else{
        dome(0,0,h+1,r*1.06,primary);
        if(main){hoop(0,0,h+20,11,.52,gold,.25,.55);gem(0,0,h+17,2.5,14,'#75d9fb')}
        door(0,r*1.12,2,5.8,9);
      }
    }else if(id==='statues'){
      for(let i=-3;i<=3;i++)for(const side of [-1,1])statue(side*11,i*12,0,.88);
      B(0,0,-1.2,9,84,1.36,'#f7ead5',12);
    }else if(id==='freedom'){
      for(const side of [-1,1])for(let i=0;i<10;i++){
        const a=i*2.4;crag(...at(side*48+cos(a)*9,sin(a)*7,-2),12*k,(22+rand()*23)*k,'#aa8c67');
      }
      for(const side of [-1,1]){
        B(side*27,0,-5,38,8,22,ivory,6,0,6);
        B(side*27,0,16,38,9,2,gold);
        spire(side*10,0,0,5,23,'#2e6095');
      }
      arc(0,0,8,8,1.7,ivory);gem(0,0,17,1.72,7,gold);
    }else if(id==='iron'||id==='mine'||id==='smelter'){
      const big=id==='iron',t=big?2:1;
      for(let j=0;j<(big?19:10);j++){
        const u=(rand()-.5)*43*t,v=-13*t+rand()*6;
        const h=(rand()*17+16)*t;
        crag(...at(u,v,-3),10*t*k,h*k,choose(['#635f5c','#655f58','#8d8984']),h>26*t);
      }
      for(let i=-1;i<=1;i++){
        const u=i*13*t,h=(i?14:22)*t;
        B(u,0,-6,13*t,20*t,h+6,'#77757a',19,0,9);
        B(u,t*10.2,-2,8*t,1,h*.84,'#282626');
        for(const side of [-1,1]){
          B(u+side*4.45*t,11*t,-4,1.5*t,3*t,h+5,slate,6);
          B(u+side*3.4*t,10.98*t,1,.49*t,.78,h*.74,'#ff8832');
        }
        B(u,0,h,14*t,21*t,1.3,slate,6);
        if(big)R(u,0,h,7,4,12,'#38383b',6,8);
        if(id!=='mine'){
          R(u,0,h+(big?12:1),3.45,2.4,12,'#573b32',6,8);
          R(u,0,h+(big?24:13),2.57,2.57,.72,'#ff9f36',0,8);
          gem(u,0,h+(big?24:13),1.85,5+rand()*5,'#ffc14a');
        }
      }
      if(id==='mine'){
        for(let i of [-1,1])B(i*1.55,16,.34,.26,19,.42,slate);
        for(let i=0;i<9;i++)B(0,9+i*2,.15,4.1,.5,.31,wood);
        B(0,15,.78,3.8,4.6,2.6,slate,6);
      }else{
        for(const j of [-1,1])beam([j*18*t,11.6*t,15*t],[0,11.6*t,4*t],1.15,gold);
        gem(0,t*11.8,10*t,2.8*t,9*t,'#ff9b37');
      }
    }else if(id==='gallery'||id==='bank'){
      const w=id==='gallery'?49:27;
      hall(0,-4,0,w,22,16,primary,6,.72);
      court(0,12,0,id==='gallery'?8:4,5.8,6,ivory);
      B(0,13,10,w,6,1.24,'#f2bf7c',6);
      for(const i of [-1,1]){
        R(i*(w/2-3),-2,-3,5,4.6,26,ivory,7);dome(i*(w/2-3),-2,23,5,choose(style.roofs));
        pennant(i*(w/2-7),8.7,15.4,6.5);
      }
      R(0,-3,18,9,8,6,'#f3dfbf',7);dome(0,-3,24,8.7,'#259999');
      hoop(0,-3,35,4.3,.4,gold);gem(0,-3,32,1.7,6,'#eaca68');
    }else if(id==='market'||id==='loom'){
      const n=id==='loom'?1:village?2:3;
      for(let i=-n;i<=n;i++)for(const j of [-10,0,10]){
        if(i===0){
          if(j===0){
            R(0,0,-1.7,4.2,4.2,2.6,stone,6,10);
            R(0,0,.94,3.66,3.66,.15,'#6dc9d3',14,10);
            R(0,0,1.1,.61,.45,5.7,gold,0,8);
            gem(0,0,6.7,1.55,4.1,'#31a9af');
          }
          continue;
        }
        const u=i*9+rand()*1.35-.67,v=j+rand()*2.2-1.1;
        const shade=choose(['#b04a2c','#388d86','#d29422','#3a649d','#9b4360']);
        if(id==='loom'){
          for(const a of [-1,1])B(u+3*a,v,-1,.35,.4,6,wood);
          B(u,v,4.83,6.4,.5,.36,dark);
          for(let j=-1;j<=1;j++)pennant(u+j*1.94,v+.24,4.7,4.57,j?shade:gold);
        }else if((i+Math.abs(j))%3===0){
          for(let t=0;t<3;t++)B(u-1+t*1.8,v,0,1.73,1.78,1.6+rand()*2,wood,9);
          for(let t=-1;t<=1;t++)R(u+t*1.6,v+2,-.4,.74,.76,2,'#b68148',9,9);
        }else stall(u,v,0,shade);
      }
      for(let i of [-1,1]){
        B(i*(9*n+5),0,-2,.42,.44,13,dark);
        F(i*(9*n+5),0,10,1.27);
      }
    }else if(id==='garden'){
      for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++){
        if(!i||!j)continue;
        const u=i*7,v=j*7;
        B(u,v,-1.6,5.85,5.85,2.11,'#46652f',11);
        R(u,v,.21,.48,.38,2.7,wood,0,6);
        R(u,v,2.3,1.95,2.46,2.12,i%2?'#82a644':'#608535',11,8);
        R(u,v,4.3,2.55,.76,1.62,j%2?'#f6a879':'#f4e6b4',11,8);
      }
      R(0,0,-2,5,5,3,stone,6);R(0,0,1,4,4,.1,'#6bc6cd',14);
      gem(0,0,1,2,9,gold);
    }else if(id==='mill'){
      R(0,0,-4,8,4.82,21,ivory,21,12);R(0,0,17,6.6,0,8,'#b44b29',29,12);
      R(0,0,10,7,7,1.25,wood,9,14);
      for(let j=0;j<7;j++){
        const a=j*TAU/7+.26,c=cos(a),s=sin(a);
        const f=(r,w)=>at(c*r-s*w,7.3,14+s*r+c*w);
        beam([0,7.2,14],[c*13,7.2,14+s*13],.29,wood);
        face(f(3,.25),f(12.8,.25),f(12.8,2.35),f(3,1.38),ivory);
      }
      B(0,6,13,2.3,5,2.2,gold);
    }else if(['farm','inn','barn','harvest','estate'].includes(id)){
      const big=id==='harvest',wide=id==='inn'?25:39;
      hall(0,0,0,wide,18,big?15:9,choose(style.roofs),8);
      if(big){
        R(0,0,19,9.5,7.6,7,ivory,21);dome(0,0,26,8.7,'#eeaf32');
        for(let j=0;j<8;j++){
          const a=j*PI/4;
          beam([cos(a)*8,sin(a)*8,26],[cos(a)*11,sin(a)*11,36],.92,'#739542');
          gem(cos(a)*11,sin(a)*11,34,1.7,5,gold);
        }
        court(0,13,0,6,5,8,ivory);
      }else if(id==='inn'){
        stall(-9,13,0,'#ba3f20');stall(9,13,0,'#658c37');door(0,9,0,4,5);
        B(0,10,7.3,8,.51,2.65,'#693520');
        for(let j=-1;j<=1;j++)gem(j*2,10.5,7.8,.75,1.5,'#ffdb65');
      }else for(const i of [-1,1]){
        R(i*21,7,-2,5,5,13,ivory,6);R(i*21,7,11,5.6,0,6,primary,tile);
      }
    }else if(id==='palace'||id==='cathedral'||id==='crypt'){
      const large=id==='palace',t=large?1:.63;
      B(0,0,-7,67*t,44*t,11,stone,6,0,6);
      hall(0,-3,4,53*t,26*t,21*t,primary,13*t,.38);
      for(const i of [-1,1]){
        for(const j of [-1,1])spire(i*26*t,j*14*t,3,5*t,(j>0?26:32)*t,choose(style.roofs));
        pennant(i*13*t,11*t,19*t+3,10*t);
      }
      if(id!=='crypt'){
        spire(0,-2,8,8*t,(large?40:49)*t,primary);
        if(!large){hall(0,11,1,17,27,16,'#912c3c',11);door(0,25,1,5,9)}
        else{court(0,17,4,5,7,8,ivory);door(0,11,4,7,10)}
      }else{statue(0,0,23,1.08);door(0,8,3,4,6)}
      for(let j=0;j<8;j++)B(0,21*t+j*.79,-4,12*t,.89,8.2-j*.56,ivory,6);
    }else if(id==='hall'||id==='yard'){
      const main=id==='hall';
      for(let i=0;i<(main?1:3);i++){
        const u=main?0:i*26-26,w=main?47:23,d=main?27:15,t=main?14:8;
        B(u,0,-4,w+1,d+1,6,stone,6,0,5);
        B(u,0,2,w,d,t,'#b57e55',23,0,12);
        tentRoof(u,0,t+1,w,d,main?13:7,choose(style.roofs),true);
        if(main){
          B(0,0,23,32,12,8,'#ac7a4b',23);
          tentRoof(0,0,31,34,14,7,primary,true);
          door(0,14,2,6,9);pennant(-10,14.4,15,8);pennant(10,14.4,15,8);
          for(let j=0;j<4;j++)B(0,15+j*.87,-3,10,.94,5-j*.59,wood,9);
        }else for(let j=-1;j<=1;j++)B(u+j*6,8,.2,4.5,.32,5.5,dark);
      }
      if(main&&capital){
        // A roofed gallery from the eastern wing into the tavern.
        B(42,-5,-1,41,7,4.1,wood,9,0,5);G(42,-5,9.1,40,8,4.8,primary);
        for(let i=24;i<63;i+=4.7)for(const s of [-1,1])B(i,-5+s*3,3,.72,.72,6.4,dark);
        B(57,-9,1,9,8,8,wood,23);G(57,-9,9,9,10,4.9,primary,PI/2);
      }
    }else if(id==='giants'){
      for(const i of [-1,1])statue(0,i*12,0,2.33);
    }else if(id==='arena'){
      for(let i=0;i<15;i++){
        const a=i*TAU/16,r=16;
        for(let j=0;j<4;j++)B((r+j)*cos(a),(r+j)*sin(a),-2,2,7.6,3+j*1.23,wood,9,a);
        if(i%3===1)F((r+2)*cos(a),(r+2)*sin(a),5,1.1);
      }
      hall(0,-17,0,25,9,8,'#793729',6);
    }else if(id==='light'){
      R(0,0,-5,6.5,3.2,28,stone,6,10);R(0,0,23,5.4,5.4,1.4,wood,9);
      R(0,0,24.4,3.6,3.4,5,'#ffbd52');R(0,0,29.4,5.4,0,7,'#a34431',tile);F(0,0,36);
    }
  }
  function ship(x,y,a,k=1){
    const {at,B,beam,F}=frame(x,y,.57,k,a);
    const sail=choose([style.flag,style.flag,'#a6462d','#94662d','#376477']);
    const hull=[[-12,0,4],[-7,-2.9,2.5],[6,-2.9,2.5],[12,0,4],[6,2.9,2.5],[-7,2.9,2.5]];
    for(let i=0;i<hull.length;i++){
      const q=hull[i],v=hull[(i+1)%hull.length];
      face(at(q[0]*.82,q[1]*.68,-.5),at(v[0]*.82,v[1]*.68,-.5),at(...v),at(...q),'#784128',9);
      face(at(...v),at(...q),at(0,0,2),null,'#b48b5f',9);
      beam(q,v,.23,'#d39854');
    }
    beam([0,0,1],[0,0,19],.26,dark);beam([0,-6,16],[0,6,16],.19,wood);
    for(let i=0;i<8;i++){
      const v=i*1.37-5.48;
      for(const [z,t,j,l] of [[16,11,0,2],[11,5,2,.65]])face(at(j,v,z),at(j,v+1.37,z),at(l,v+1.37,t),at(l,v,t),i%2?ivory:sail);
    }
    F(0,0,18,.64);
  }
  function bridge(x,y,a,length,width,height){
    const {B,beam,arc}=frame(x,y,0,1,a),timber=realm===0||realm===7||realm===1;
    B(0,0,height-1,length+2,width,1,timber?wood:stone,timber?9:6,0,4);
    const n=Math.ceil(length/10);
    for(const side of [-1,1]){
      const y=side*(width-.45)/2;
      B(0,y,height+.81,length+1,.36,.39,timber?dark:gold);
      for(let j=0;j<=n;j++){
        const x=length*(j/n-.5);
        B(x,y,-3,1.08,1.1,height+4.1,timber?wood:stone,timber?9:6);
        if(!timber&&j<n)arc(x+length/n/2,y,height-length/n/2-1,length/n/2,.68,stone);
      }
    }
  }
  return {home,landmark,bridge,ship,frame};
}
