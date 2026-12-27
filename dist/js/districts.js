// Streets and structures are designed in metres. Each local plan is rotated back
// to true north when the geometry is emitted. Atlas coordinates never change.
const buildingStyles=[
  {id:'groves',earth:'#667943',walls:['#ab976e','#c5b184','#8e8872'],roofs:['#244c39','#365b42','#4f6535','#714733'],trim:'#bc974e',flag:'#407857',trees:1520},
  {id:'encampment',earth:'#b69a5c',walls:['#e8d6ab','#e1c08a','#ca9768'],roofs:['#a45230','#bf8846','#e7d4a7','#557476'],trim:'#d9aa52',flag:'#ce4724',trees:80},
  {id:'campus',earth:'#b7ac7b',walls:['#fff8ee','#f5f5e9','#e9e6da'],roofs:['#255594','#266aa5','#deded7','#c69b48'],trim:'#dbac56',flag:'#315c9f',trees:425},
  {id:'escarpment',earth:'#797d70',walls:['#898581','#a79e94','#757477'],roofs:['#373c45','#51535a','#293543','#454951'],trim:'#b17044',flag:'#ad3923',trees:355},
  {id:'quays',earth:'#9c9b66',walls:['#f1d5a4','#ffebc7','#d7996b','#efb883'],roofs:['#247e81','#289693','#356951','#c65d3c'],trim:'#e1a450',flag:'#167878',trees:500},
  {id:'estates',earth:'#92a54d',walls:['#ffe3b6','#eeb17d','#fff2d0'],roofs:['#b94726','#d26b35','#cf8c33','#d4522f'],trim:'#f6c757',flag:'#d4791c',trees:760},
  {id:'citadel',earth:'#829951',walls:['#f5e6d3','#fff1cd','#eddfca','#e2c192'],roofs:['#8e2430','#ae2f26','#bd4234','#773242'],trim:'#e0b060',flag:'#902b3f',trees:810},
  {id:'shipyards',earth:'#718374',walls:['#83583c','#986542','#714a38','#958070'],roofs:['#474849','#854433','#495b64','#654737'],trim:'#c6954e',flag:'#2d758d',trees:530}
];
function urbanSite(place,rad,phase){
  const raw=localTerrain(place,rad,phase),realm=realms.indexOf(place.realm);
  const village=place.type==='Village',capital=place.type==='Capital',s=rad/160;
  const {waterway,uphill}=place.site;
  const tide=waterway?.type==='Sea',river=waterway?.type==='River',lake=waterway?.type==='Lake';
  const dockside=tide||lake;
  const yaw=waterway?raw.angle-Math.PI/2:realm===3?uphill+Math.PI/2:(place.bearings[0]??phase)+(realm===2?0:.15);
  const co=Math.cos(yaw),si=Math.sin(yaw);
  const point=(x,y)=>[x*co-y*si,x*si+y*co];
  const canals=realm===4&&!village;
  const throughRiver=realm===6&&(capital||river);
  const bend=t=>Math.sin(t/62+phase)*clamp((Math.abs(t)-rad)/200,0,1)*54;
  const cut=x=>(70+Math.sin(x/48+phase)*4)*s+bend(x);
  const canalX=y=>s*(51+Math.sin(y/70+phase)*3.5)+bend(y);
  const edge=x=>realm===7&&tide?s*(77+9*Math.sin(x/48+phase)+.00118*x*x/s/s)+Math.min(42,Math.abs(x)*.058):raw.shore(-x);
  const shore=realm===7&&tide;
  function wet(x,y){
    const [X,Y]=point(x,y);
    let d=shore?edge(x)-y:raw.waterDist(X,Y);
    if(canals){
      const quay=Math.abs(y-cut(x))-8*s;
      d=Math.min(d,quay,Math.max(Math.abs(x-canalX(y))-6*s,y-cut(x)),Math.max(Math.abs(x+67*s)-5.5*s,y-cut(x),-y-86*s));
    }
    if(throughRiver)d=Math.min(d,Math.abs(y-s*(69+Math.sin(x/(53*s)+phase)*9))-9*s);
    return d;
  }
  // Keep the city core habitable. Plateaus and the escarpment carry their own
  // relief. Mixed farmland, the steppe and the canal banks have gentler grades.
  function ground(x,y){
    const d=wet(x,y);
    if(d<=0)return Math.max(-5,d*.72);
    const [X,Y]=point(x,y),r=Math.hypot(x,y);
    const a=clamp((r-rad*.82)/185,0,1),base=raw.elevation(X,Y);
    let z=4.5+(base-5)*([.71,.24,.29,.57,.13,.38,.51,.54][realm]*(1-a)+a);
    if(realm===3){
      const shelf=(-y/s-40+8*Math.sin(x/44+phase));
      z+=clamp(shelf/64,0,1)*13+clamp((shelf-68)/49,0,1)*(32+17*Math.sin(x/31+phase));
      z+=clamp((Math.abs(x)/s-140)/65,0,1)*25;
    }
    if(realm===6)z+=clamp((-y/s-20)/35,0,1)*6.3;
    if(realm===0)z+=Math.sin(x*.038+phase)*1.7+Math.sin(y*.031)*1.25;
    if(realm===7)z+=clamp((-y/s-61)/68,0,1)*12;
    return Math.max(1.4,z)*clamp(d/(canals?3.3:throughRiver?4.3:8),0,1);
  }
  function fits(x,y,w,d,angle){
    const base=ground(x,y),c=Math.cos(angle),t=Math.sin(angle);
    for(const u of [-w*.53,w*.53])for(const v of [-d*.54,d*.54]){
      const a=x+u*c-v*t,b=y+u*t+v*c;
      if(wet(a,b)<2.5||Math.abs(ground(a,b)-base)>1.65)return false;
    }
    return true;
  }
  return {ground,wet,point,edge,yaw,fits,canals,cut,canalX,throughRiver,dockside,shore,river,tide,lake,hasWater:!!waterway||canals||throughRiver};
}

function districtPlan(place,rad,geo){
  const realm=realms.indexOf(place.realm),capital=place.type==='Capital',village=place.type==='Village';
  const rng=makeRandom('plan/'+place.id),s=rad/160;
  const roads=[],sites=[],walls=[],pads=[];
  const convert=pts=>pts.map(([x,y])=>[x*s,y*s]);
  const add=(w,...xy)=>roads.push({points:convert(Array.from({length:xy.length/2},(_,i)=>xy.slice(2*i,2*i+2))),width:Math.max(2.6,w*(village?.58:capital?1:.85))});
  function site(id,x,y,w,d,label,scale=1){
    const k=s*(village?1.22:1)*scale;
    sites.push({id,x:x*s,y:y*s,w:w*k,d:d*k,scale:k,label});
  }
  function wall(points,h,kind='stone'){walls.push({points:convert(points),h:h*(capital?1:.76),kind})}
  const jitter=(amp=8)=>(rng()-.5)*2*amp;
  const square=(x,y,w,d)=>pads.push([x*s,y*s,w*s,d*s]);
  // Each district has a different organising feature. Rural plans are smaller
  // branches of the road network, with working yards in place of court buildings.
  switch(realm){
    case 0:{
      const paths=[[ -170,42,-115,9,-79,16,-42,1,-8,12,28,0,72,9,110,-12,164,-7],
      [-98,123,-82,85,-90,49,-79,16,-85,-24,-64,-57,-68,-104,-39,-148],
      [-8,12,13,51,8,88,34,116,43,158],[72,9,62,-30,83,-65,71,-103,111,-149],
      [-90,49,-46,72,13,51,52,63,102,47,147,71],[-85,-24,-123,-43,-144,-88],
      [-68,-104,-23,-84,28,-98,71,-103],[102,47,110,87,91,120],[28,-98,35,-63,62,-30],
      [-46,72,-40,120,-11,140],[110,-12,131,-57,144,-62]];
      paths.slice(0,village?4:capital?11:8).forEach((p,i)=>add(i?4.6:7,...p.map((n,j)=>n+(j%2?jitter(6):jitter(9)))));
      site(village?'shrine':'grove',-7,-35,68,65,village?'Grove shrine':'Hidden cedar keep');
      if(!village)site('maze',-122,-3,45,53,'Forest labyrinth');
      if(capital)site('shrine',64,100,37,40,'Grove shrine');
      square(-7,-35,65,48);break;
    }
    case 1:{
      add(12,-196,71,-124,45,-69,28,-17,20,34,23,96,9,176,-45);
      add(7,-121,-133,-87,-65,-69,28,-46,91,14,144);
      add(7,48,-153,33,-88,44,-44,34,23,61,84,127,136);
      if(!village){add(6,-164,-48,-87,-65,-30,-87,33,-88,97,-66,150,-87);add(5,-46,91,6,75,61,84,115,76,155,42)}
      if(capital){add(4,-124,45,-151,75,-154,111);add(5,97,-66,96,9,115,76)}
      site('tent',-12,-28,78,78,village?'Felt lodge':'Hall of the Sky');
      site('horses',-102,80,62,38,'Horse pens');
      if(!village)site('stable',99,43,62,36,'Saddle yard');
      if(capital){wall([[-60,-57],[-57,-102],[-23,-119],[19,-110],[24,-70]],8);site('barracks',-17,-91,53,28,'Stone garrison')}
      square(-12,-28,85,66);break;
    }
    case 2:{
      add(9,0,-170,0,158);add(8,-163,12,167,12);
      if(!village){
        for(const a of [-116,-56,56,116])add(5,a,-125,a,118);
        for(const y of [-112,-70,62,108])add(5,-144,y,146,y);
        add(5,-116,62,-56,108,0,135,56,108,116,62);
        site('library',-84,-30,41,48,'Dome library');
        site('orrery',85,-31,43,51,'Star observatory');
        site('statues',0,64,37,91,'Avenue of the Wisest');
        if(capital)site('freedom',0,-128,117,38,'Wall of Liberation');
      }else{add(4,-85,-108,-85,94,0,94,90,94,90,-83,-85,-83)}
      site(village?'orrery':'academy',0,-31,82,65,village?'Star observatory':'Academy of Kitabba');
      square(0,-27,96,72);square(0,57,34,89);break;
    }
    case 3:{
      add(9,-181,82,-101,50,-39,42,32,12,100,6,174,-24);
      add(6,-141,-9,-76,-26,-32,-7,32,12,72,51,117,78,165,77);
      add(5,-98,50,-70,95,-4,112,66,93,117,78);
      if(!village){
        add(5,-98,50,-128,21,-141,-9,-112,-68,-57,-94,33,-95,86,-64,100,6);
        add(6,-32,-7,-39,42,-10,71,29,68,72,51,105,32);
        add(4,33,-95,64,-42,39,-23,32,12);
        if(capital)add(5,66,93,35,144,-62,141,-70,95);
        site('mine',-91,-62,61,42,'Deep galleries');
        site('smelter',88,-27,46,53,'Royal forges');
      }
      site(village?'mine':'iron',-5,-52,85,75,village?'Deep galleries':'Basalt throne');
      square(-8,-23,72,48);break;
    }
    case 4:{
      for(const y of (village?[-14,66]:[-105,-53,9,46,94,134]))add(y===9?8:5,-164+jitter(16),y,-42,y+jitter(4),15,y,157+jitter(12),y+jitter(4));
      for(const x of (village?[-53,66]:[-140,-91,-46,26,77,121]))add(5,x,-132+jitter(14),x+jitter(5),-28,x,42,x+jitter(4),140);
      if(!village){
        site('market',-13,44,78,37,'Great Port Market');
        site('bank',101,-28,33,39,'Bronze exchange');
        if(capital)site('loom',-112,-73,40,32,'Silk court');
      }
      site(village?'market':'gallery',-9,-27,61,47,village?'Caravan market':'House of the Tides');
      square(-9,-26,62,51);square(-10,41,78,42);break;
    }
    case 5:{
      add(8,-171,-61,-114,-12,-59,9,0,18,61,31,114,20,164,-20);
      add(5,-49,-149,-38,-82,-59,9,-67,74,-95,137);
      add(5,61,31,69,-28,49,-105,80,-143);
      if(!village){
        add(5,-140,97,-67,74,6,102,61,87,114,20,141,-74);
        add(5,-114,-12,-126,-85,-72,-99,-38,-82,8,-92,49,-105);
        add(4,0,18,6,102,40,156);
        site('garden',9,-92,73,53,'Great Garden');
        site('inn',-36,48,38,38,'Ferti');
      }
      site(village?'farm':'harvest',0,-20,64,57,village?'Family estate':'Temple of Harvest');
      site('mill',98,-46,37,42,'Windmill');
      if(capital)site('barn',87,83,61,39,'Granaries');
      square(0,-20,63,65);break;
    }
    case 6:{
      add(8,-162,27,-108,18,-64,23,-20,4,27,7,92,-9,154,2);
      add(9,0,-102,-2,9,13,47,9,118,29,170);
      add(5,-121,-67,-99,-25,-108,18,-79,47,-93,109,-129,137);
      if(!village){
        add(4,-64,23,-66,-15,-54,-57,-70,-106);
        add(5,27,7,59,42,110,39,159,60);
        add(5,92,-9,96,-71,53,-99,-32,-106,-70,-106);
        add(5,-120,108,-43,96,9,118,62,103,142,116);
        add(5,96,-71,133,-27,110,39,101,91,62,103);
        add(4,-79,47,-42,41,13,47,59,42);
        add(4,-43,96,-42,41,-64,23);
        site('crypt',-70,-64,39,46,'First royal tombs');
        site('cathedral',62,-47,43,66,'Cathedral of Houses');
        wall([[-144,24],[-137,-64],[-87,-109],[-33,-132],[70,-125],[124,-69],[145,-4]],10);
        wall([[-144,37],[-112,129],[-47,147],[9,147]],7);
        wall([[29,147],[116,132],[144,84],[145,10]],7);
        if(capital)wall([[-47,-59],[-47,-15],[-12,-11]],8),wall([[10,-11],[38,-19],[40,-71]],8);
      }
      site(village?'estate':'palace',-4,-53,77,74,village?'Ancestral estate':'Ancient royal palace');
      square(-4,5,61,42);break;
    }
    case 7:{
      add(8,-170,28,-100,35,-45,26,8,39,74,30,120,44,165,33);
      add(5,-100,35,-106,-16,-72,-85,-29,-127);
      add(6,8,39,24,-17,9,-67,30,-140);
      if(!village){
        add(5,-154,-48,-106,-16,-62,-26,24,-17,82,-51,159,-40);
        add(5,-72,-85,9,-67,69,-105,127,-79,120,44);
        add(5,74,30,82,-51,69,-105);
        site('arena',55,-5,45,47,'Tavern arena');
        site('giants',-65,4,26,39,'Sea ancestors');
      }
      site('hall',-16,-13,67,66,village?'Boat hall':'Hall of the Tide Lord');
      if(geo.tide){site('yard',89,61,86,32,'Great shipyards');site('light',-104,58,26,29,'Beacon of the fjord')}
      square(-13,0,63,52);break;
    }
  }
  // A regional trade centre has a smaller collection of civic buildings.
  // Named capital monuments are unique. The relief and road junctions determine
  // which outlying wards grow along the old routes.
  if(!capital){
    const alternatives={
      grove:[['shrine','Grove shrine'],['grove','Ranger post']],maze:[['maze','Hedge passages']],
      tent:[['tent','Felt lodge']],barracks:[['stable','Saddle yard']],
      academy:[['library','Dome library'],['orrery','Star observatory']],statues:[['statues','Scholars’ walk']],
      iron:[['mine','Deep galleries'],['smelter','Smelting yard']],smelter:[['smelter','Smelting yard']],
      gallery:[['bank','Exchange hall'],['gallery','Merchant gallery']],market:[['market','Caravan market']],
      garden:[['garden','Orchard']],inn:[['inn','Country kitchen']],harvest:[['farm','Family estate'],['barn','Granaries']],
      palace:[['estate','Ancestral estate'],['cathedral','House chapel']],cathedral:[['cathedral','House chapel']],crypt:[['crypt','Family vaults']],
      hall:[['hall','Boat hall']],yard:[['yard','Slipways']],arena:[['arena','Festival ground']]
    };
    for(const o of sites){
      const options=alternatives[o.id];if(!options)continue;
      const [newId,label]=options[Math.floor(rng()*options.length)];
      o.id=newId;o.label=label;
    }
    if(sites.length>2&&rng()<.64)sites.splice(1+Math.floor(rng()*(sites.length-1)),1);
    const mirror=rng()<.5&&![4,7].includes(realm)?-1:1;
    const stretch=.78+rng()*.34;
    for(const o of sites){
      o.x*=mirror*stretch;o.y+=jitter(7)*s;
      o.scale*=.86+rng()*.18;
    }
    for(const p of pads)p[0]*=mirror*stretch;
    for(const {points} of [...roads,...walls])for(const p of points)p[0]*=mirror*stretch;
    const extra=village?1+Math.floor(rng()*3):2+Math.floor(rng()*5);
    for(let j=0;j<extra;j++){
      const street=roads[Math.floor(rng()*roads.length)].points;
      const [x,y]=street[Math.floor(rng()*street.length)];
      const a=realm===2?PIover2():rng()*Math.PI*2;
      const dx=Math.cos(a)*s,dy=Math.sin(a)*s;
      roads.push({width:village?2.9:3.7,points:[[x,y],[x+38*dx,y+38*dy],[x+70*dx+jitter(10)*s,y+70*dy+jitter(10)*s]]});
    }
    function PIover2(){return Math.floor(rng()*4)*Math.PI*.5}
  }
  if(place.id==='highfell')site('flowers',-115,-35,54,32,'Blood flowers');
  if(!capital){
    const unique=new Set();
    for(let i=sites.length-1;i>=0;i--){
      if(unique.has(sites[i].id))sites.splice(i,1);
      else unique.add(sites[i].id);
    }
  }
  // Village lanes and town blocks inherit a different bend for every id.
  const flex=(realm===2?.006:realm===4?.024:village?.145:.065);
  const phase=rng()*6.28;
  for(const r of roads){
    r.points=r.points.map(([x,y])=>[x+rad*flex*Math.sin(y/rad*3.5+phase),y+rad*flex*Math.cos(x/rad*3-phase)]);
  }
  const tips=roads.flatMap(r=>[r.points[0],r.points.at(-1)]);
  for(const b of place.bearings){
    const a=b-geo.yaw,x=Math.cos(a)*rad,y=Math.sin(a)*rad;
    const tip=tips.reduce((p,q)=>Math.hypot(x-q[0],y-q[1])<Math.hypot(x-p[0],y-p[1])?q:p);
    roads.push({width:village?3.8:6.4,external:true,points:[tip,[x*1.26+jitter(),y*1.26+jitter()],[x*1.6+jitter(15),y*1.6+jitter(15)],[x*2.4,y*2.4],[x*6,y*6]]});
  }
  if(geo.ground){
    // Walk a short grid around a proposed civic plot. Protect all corners
    // from the local shoreline, and keep a dry corridor between structures.
    const assigned=[];
    for(const o of sites){
      const quay=geo.shore&&(o.id==='yard'||o.id==='light');
      if(quay)o.y=geo.edge(o.x)-o.d*.58;
      let score=Infinity,at=[o.x,o.y];
      const pitch=Math.max(4,s*8);
      for(let i=-5;i<=5;i++)for(let j=-6;j<=4;j++){
        const x=o.x+i*pitch,y=o.y+j*pitch;
        let cost=Math.hypot(i,j);
        if(cost>score||Math.abs(x)>rad*1.14||Math.abs(y)>rad*1.14)continue;
        const base=geo.ground(x,y);
        for(const dx of [-.41,0,.41])for(const dy of [-.41,0,.41]){
          const u=x+o.w*dx,v=y+o.d*dy;
          cost+=Math.max(0,Math.abs(geo.ground(u,v)-base)-3)*.11;
          if(geo.wet(u,v)<.7)cost+=25;
        }
        for(const other of assigned)if(Math.abs(x-other.x)<(o.w+other.w)*.457&&Math.abs(y-other.y)<(o.d+other.d)*.457)cost+=11;
        if(cost<score){score=cost;at=[x,y]}
      }
      o.x=at[0];o.y=at[1];assigned.push(o);
    }
  }
  return {roads,sites,walls,pads};
}
