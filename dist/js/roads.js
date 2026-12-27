// Roads are routed on the same relief field as the map. Each cell is a small
// survey sample, not a waypoint. Densely settled valleys can share a trunk road.
const settlements=places.filter(isSettlement);
function makeRandom(id){
  let state=1277;
  for(const c of String(id))state=(Math.imul(31,state)+c.charCodeAt(0))>>>0;
  return ()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
}
function ridgeAt(x,y){
  let value=0;
  for(const [sx,sy,ex,ey,z,r] of ridges){
    const dx=ex-sx,dy=ey-sy,t=clamp(((x-sx)*dx+(y-sy)*dy)/(dx*dx+dy*dy),0,1);
    const q=((x-sx-dx*t)**2+(y-sy-dy*t)**2)/(r*r);
    if(q<6)value=Math.max(value,z*Math.exp(-q));
  }
  return value;
}
function roadNetwork(regions,pixels){
  const step=3,cols=Math.floor(W/step),rows=Math.floor(H/step),size=cols*rows;
  const alt=new Float32Array(size),cost=new Float32Array(size),used=new Uint8Array(size);
  const px=i=>(i%cols)*step+1,py=i=>Math.floor(i/cols)*step+1;
  const cell=p=>Math.floor(p.y/step)*cols+Math.floor(p.x/step);
  for(let i=0;i<size;i++){
    const x=px(i),y=py(i),k=y*W+x;
    alt[i]=ridgeAt(x,y);
    let wet=0;
    for(const j of [-W,0,W])for(const a of [-1,0,1])if(!regions[k+j+a])wet++;
    cost[i]=wet===9?48:1+wet*.62+alt[i]*.058+Math.max(0,128-pixels[k*4+1])*.009+
      .09*Math.sin(x*.41+y*.21)+.08*Math.cos(y*.57-x*.17);
  }
  const dist=new Float32Array(size),prev=new Int32Array(size),visited=new Uint8Array(size);
  function path(a,b,minor){
    const from=cell(a),to=cell(b);
    dist.fill(Infinity);visited.fill(0);
    const heap=[];
    function push(i,d){
      let n=heap.length;
      while(n&&heap[(n-1)>>1][1]>d){heap[n]=heap[(n-1)>>1];n=(n-1)>>1}
      heap[n]=[i,d];
    }
    function pop(){
      const item=heap[0],end=heap.pop();
      if(heap.length){
        let a=0;
        while(a*2+1<heap.length){
          let b=a*2+1;if(b+1<heap.length&&heap[b+1][1]<heap[b][1])b++;
          if(end[1]<=heap[b][1])break;
          heap[a]=heap[b];a=b;
        }
        heap[a]=end;
      }
      return item[0];
    }
    push(from,0);dist[from]=0;
    while(heap.length){
      const u=pop();
      if(visited[u])continue;
      if(u===to)break;
      visited[u]=1;
      for(const delta of [1,-1,cols,-cols,cols+1,cols-1,1-cols,-cols-1]){
        const v=u+delta;
        if(visited[v]||v<0||v>=size||Math.abs(px(v)-px(u))>step)continue;
        const grade=Math.abs(alt[u]-alt[v]);
        const price=(cost[v]+grade*.75)*(used[v]?.72:1);
        const d=dist[u]+price*(Math.abs(delta)===1||Math.abs(delta)===cols?1:Math.SQRT2);
        if(d>=dist[v])continue;
        dist[v]=d;prev[v]=u;
        push(v,d+Math.hypot(px(to)-px(v),py(to)-py(v))*.65/step);
      }
    }
    const way=[[b.x,b.y]];
    let wet=0;
    for(let i=to;i!==from;i=prev[i]){
      if(cost[i]>40)wet++;
      if(i!==to)way.push([px(i),py(i)]);
    }
    if(wet>=3)return null;
    if(!minor)for(let i=to;i!==from;i=prev[i])used[i]=1;
    way.push([a.x,a.y]);way.reverse();
    // Average neighboring cells to remove staircase corners, preserving endpoints.
    const line=[way[0]];
    for(let j=2;j<way.length-2;j+=3){
      line.push([0,1].map(axis=>(way[j-2][axis]+2*way[j-1][axis]+3*way[j][axis]+2*way[j+1][axis]+way[j+2][axis])/9));
    }
    line.push(way.at(-1));
    for(const [p,q] of [[a,line[1]],[b,line.at(-2)]])p.bearings.push(Math.atan2(q[1]-p.y,q[0]-p.x));
    let d='M'+line[0].join(' ');
    for(let j=1;j<line.length-1;j++){
      d+='Q'+line[j].join(' ')+' '+(line[j][0]+line[j+1][0])*.5+' '+(line[j][1]+line[j+1][1])*.5;
    }
    return d+'L'+line.at(-1).join(' ');
  }
  const highways=[],lanes=[],connections=new Set();
  settlements.forEach(p=>p.bearings=[]);
  function join(a,b,minor){
    const key=[a.id,b.id].sort().join('/');
    if(connections.has(key))return true;
    const d=path(a,b,minor);
    if(!d)return false;
    connections.add(key);(minor?lanes:highways).push(d);return true;
  }
  for(const r of routes){
    const stops=r.split(' ').map(n=>byId(slug(n)));
    for(let i=1;i<stops.length;i++)join(stops[i-1],stops[i],false);
  }
  const connected=settlements.filter(p=>p.type!=='Village');
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const villages=settlements.filter(p=>p.type==='Village').sort((a,b)=>
    distance(a,a.realm.capital)-distance(b,b.realm.capital));
  for(const p of villages){
    const near=connected.filter(v=>v.realm===p.realm).sort((a,b)=>distance(a,p)-distance(b,p));
    for(const q of near.slice(0,3))if(join(p,q,true))break;
    connected.push(p);
  }
  return {highways,lanes};
}
