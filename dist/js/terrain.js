// A relief mesh, the flat map and hit testing share a single atlas coordinate system.
const W=1094, H=824;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function surface(w=W,h=H){
  const c=document.createElement('canvas');
  c.width=w; c.height=h;
  return c.getContext('2d',{willReadFrequently:true});
}

const outline=new Path2D(coastSurvey.map(ring=>'M'+ring.map(([x,y])=>x+' '+y).join('L')+'Z').join(' '));
const lakePaths=['M120 302Q118 287 128 272L149 263 159 269 153 291 153 304 143 312 125 311Z',
  'M967 292L977 285 989 289 1002 309 1000 323 983 328 971 323 966 311Z'];
const borders=[
 'M434 28L445 62 470 76 477 105 501 129 496 152 486 171 452 157 427 158 412 179 417 198 440 218 434 242 421 261 398 276',
 'M182 384L179 351 173 329 181 296 197 277 218 268 244 278 268 275 300 276 318 268 351 271 384 276 398 276',
 'M398 276L417 283 436 296 445 311 443 335 459 349 464 401',
 'M398 276L423 288 446 305 465 301 480 289 486 260 498 250 526 246 548 261 570 263 594 260',
 'M594 260L611 244 635 229 653 205 663 185 665 154 668 128 654 106 642 91 646 54',
 'M594 260L597 290 609 309 626 335 648 341 675 334 692 326 710 337 725 342',
 'M725 342L747 337 773 315 791 288 806 259 796 234 786 214 786 181 792 154 782 122',
 'M725 342L719 366 729 393 726 424',
 'M450 436L516 451 567 449 620 448 675 443 726 424 752 430 783 427 812 440 845 440 874 456'
];
const ridges=[
 [430,64,484,47,33,18],[466,57,494,136,26,14],[487,144,420,169,24,10],
 [425,187,434,221,24,11],[434,221,397,264,30,15],[556,65,613,54,26,16],
 [624,65,707,124,45,19],[659,130,653,211,25,12],[653,210,599,258,34,12],
 [605,263,654,320,34,14],[651,318,747,324,29,11],[752,327,798,267,33,13],
 [800,140,861,175,20,13],[989,211,1009,266,25,13],[1008,279,1042,305,35,13],
 [963,318,1006,350,34,12],[999,336,926,418,29,15],[503,252,456,300,20,15],
 [269,186,338,253,13,13],[426,487,456,550,18,15],[605,473,590,524,17,13],
 [650,575,675,675,17,15],[839,471,797,567,21,14],[157,520,128,566,28,16],[129,571,184,638,15,14]
];
const rivers=[
 'M426 214Q388 181 351 193L308 171 260 168Q193 225 272 273L413 278 437 305 413 332 460 354 473 405',
 'M119 304L132 266 177 246 230 259 264 274 277 313 264 337 285 411 277 429',
 'M513 189L520 220 445 252 419 273 428 304 415 327Q344 348 276 331L186 368',
 'M781 154L769 208 707 240 662 264 623 292 610 307',
 'M550 294Q572 336 612 350L615 385 597 444',
 'M711 334L723 385 720 428M720 390L771 355 809 326 862 343 925 278',
 'M528 449L515 501 531 543 515 561 520 629M727 442L720 512 774 558 757 664',
 'M215 545L206 605 226 666 261 694 285 696'
];
// Routes are drawn between the actual settlement coordinates, with ferries across straits.
const routes=[
 'Westmere Pinegate Oakwatch Viridia Mossford Leafturn Fenwick Hartwood',
 'Pinegate Hartwood Fenwick Viridia Wrenwick Arkon','Mossford Wrenwick Waystone','Mossford Barleyhill',
 'Arkon Highfell Northmeet Goldford Esperia Fairharbor','Northmeet Tarnhall Quillmere Asterfell Archilon Vesper Inkford Asterfell',
 'Archilon Eastbridge Esperia Waystone Goldford Reedhaven Avenport Lockmere Southgate Eastbridge',
 'Quillmere Emberden Ornhold Redwatch Thornmill Dunmere Seawick Ironholt Bellwater Ornhold',
 'Bellwater Eastbridge','Barleyhill Lowbridge Westfield Eastmill Mirtan Vineyard Roseford Barleyhill','Mirtan Lowbridge','Eastmill Waystone',
 'Greyfell Valdenburg Stonecross Ridgeway Cloudrest Kingsfold Meadowhall Whitebay Southwind Saltwick Valdenburg',
 'Stonecross Brackenford Willowbend Whitebay','Brackenford Southwind','Gullwatch Tidemark Helgard Capehaven','Tidemark Capehaven'
];
const ferries=['M536 417Q541 463 561 494','M897 430Q890 454 835 471','M269 406Q236 440 202 507','M302 483Q314 551 269 618','M136 405Q155 457 202 507','M269 618Q312 635 357 652'];
function drawLines(ctx,paths,color,width,dash=[]){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);
  for (const p of paths) ctx.stroke(new Path2D(p));
  ctx.setLineDash([]);
}
function atlasWithoutArt(ctx){
  let seed=1277;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  ctx.lineJoin='round';
  for(const [size,color] of [[30,'#84a7a440'],[18,'#42777b'],[10,'#172d30'],[6,'#edd394']]){
    ctx.strokeStyle=color;ctx.lineWidth=size;ctx.stroke(outline);
  }
  ctx.save();ctx.clip(outline);
  ctx.fillStyle='#d9bf84';ctx.fillRect(0,0,W,H);
  for(let i=0;i<1200;i++){
    const x=rand()*W,y=rand()*H,r=18+rand()*130, grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,rand()<.55?'#5465344c':'#ffdda344');grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  for (const [x,y,xx,yy,h] of ridges) {
    for(let i=0;i<22;i++){
      const t=rand(),cx=x+t*(xx-x)+rand()*28-14, cy=y+t*(yy-y)+rand()*16;
      const r=h*(.18+rand()*.53);
      ctx.save();ctx.translate(cx,cy);ctx.scale(r,r);
      for(const [d,c] of [['M-1 .5L0 -1 1 .5 0 .2Z','#e5c794'],['M0 -1L1 .5 0 .2 -.2 -.3Z','#716044'],['M-.38 -.43L0 -1 .38 -.43 0 -.58Z','#fff2cf']]){
        ctx.fillStyle=c;ctx.fill(new Path2D(d));
      }
      ctx.restore();
    }
  }
  for(let i=0;i<185;i++){
    const x=rand()*W,y=rand()*H;
    for(let j=0;j<55;j++){
      ctx.save();ctx.translate(x+(rand()+rand()-1)*70,y+(rand()+rand()-1)*42);
      ctx.scale(.36,.36);ctx.fillStyle=rand()>.5?'#4a5d35':'#36492e';
      ctx.fill(new Path2D('M-4 4L0 -6 4 4Z'));ctx.restore();
    }
  }
  drawLines(ctx,rivers,'#e8d4a0',7); drawLines(ctx,rivers,'#286778',4);
  ctx.restore();
}

function provinceMask(){
  const g=surface();
  const parts=borders.map(b=>b.slice(1).replace('L',' ').split(' ').map(Number));
  const rev=line=>Array.from({length:line.length/2},(_,i)=>line.slice(i*2,i*2+2)).reverse().flat();
  const [a,b,c,d,e,f,h,j,k]=parts;
  const polygons=[
    [0,0,434,0,...a,...rev(b),182,384,0,384],
    [434,0,...a,...d,...e,646,0],
    [646,0,...rev(e),...f,...h,782,0],
    [782,0,...rev(h),...j,...k.slice(10),W,498,W,0],
    [...c,451,432,...k.slice(0,12),...rev(j),...rev(f),...rev(d)],
    [...b,...c,445,432,190,445,182,384],
    [330,485,...k,W,495,W,H,390,H,390,577,329,535],
    [0,384,172,384,196,426,325,430,332,555,390,596,385,H,0,H]
  ];
  g.fillStyle='rgb(8,0,0)';g.fillRect(0,0,W,H);
  polygons.forEach((points,i)=>{
    g.fillStyle='rgb('+ (i+1) +',0,0)';
    g.fill(new Path2D('M'+points.join(' ')+'Z'));
  });
  const raw=g.getImageData(0,0,W,H).data;
  const mask=new Uint8Array(W*H);
  for(let i=0;i<mask.length;i++)mask[i]=raw[4*i];
  return mask;
}
function createPlate(art) {
  const ctx=surface(),clip=surface(), regions=provinceMask(), outlinePixels=clip.createImageData(W,H);
  if (art)ctx.drawImage(art,0,0,W,H);
  else atlasWithoutArt(ctx);
  const pic=ctx.getImageData(0,0,W,H), p=pic.data;
  // The traced shore is authoritative for picking, roads and terrain, independent
  // of the illustration's colours, strokes, painted shadows or availability.
  clip.fill(outline);
  clip.globalCompositeOperation='destination-out';
  for(const path of lakePaths)clip.fill(new Path2D(path));
  const coverage=clip.getImageData(0,0,W,H).data;
  clip.globalCompositeOperation='source-over';
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
    const k=4*i;
    const land=coverage[k+3]>=128;
    if(!land){
      regions[i]=0;
      const edge=Math.min(x,W-1-x,y,H-1-y);
      p[k+3]*=Math.min(1,edge/23)*Math.min(1,edge/118);
    } else {
      outlinePixels.data[k+3]=255;
    }
  }
  // Fade only the straight outer edges of the source plate. The open sea
  // and the etched currents between islands remain fully opaque.
  ctx.putImageData(pic,0,0);clip.putImageData(outlinePixels,0,0);
  // Keep the illustration at its native resolution, even though the index
  // used for picking is smaller. Only the mask uses the atlas grid.
  const print=surface(W*2,H*2);
  print.scale(2,2);
  if(art){
    projectCoast(print,art);
    print.globalCompositeOperation='destination-in';
    print.drawImage(ctx.canvas,0,0);
    print.globalCompositeOperation='source-over';
  }else print.drawImage(ctx.canvas,0,0);
  const ink=surface(print.canvas.width,print.canvas.height);
  ink.scale(print.canvas.width/W,print.canvas.height/H);
  const network=roadNetwork(regions,p);
  ink.lineJoin=ink.lineCap='round';
  drawLines(ink,network.lanes,'#5b391c6e',1.05);
  drawLines(ink,network.lanes,'#ecc689ca',.68,[1.5,1.05]);
  drawLines(ink,network.highways,'#4c301c93',2.25);
  drawLines(ink,network.highways,'#ffda94e8',1.38);
  drawLines(ink,network.highways,'#ac6a36b0',.42);
  drawLines(ink,borders,'#fff0b3b0',2.5,[4,3]);
  drawLines(ink,borders,'#492616',1.55,[4,3]);
  ink.globalCompositeOperation='destination-in';ink.drawImage(clip.canvas,0,0);
  print.drawImage(ink.canvas,0,0,W,H);
  drawLines(print,ferries,'#4d351fa8',2.15,[1.3,4.5]);
  drawLines(print,ferries,'#ffedbaa6',1.1,[1.3,4.5]);
  const mask=surface();
  for(let i=0;i<regions.length;i++)outlinePixels.data[4*i]=regions[i]*30;
  mask.putImageData(outlinePixels,0,0);
  const kmPerUnit=Math.sqrt(realms.reduce((sum,r)=>sum+r.area,0)/regions.reduce((sum,id)=>sum+(id?1:0),0));
  return {texture:print.canvas, mask:mask.canvas, regions, art,kmPerUnit,network};
}
function makeMesh(plate) {
  const step=2, cols=W/step+1, rows=H/step+1, count=cols*rows;
  const bands=[],stride=Math.floor(65535/cols)-1;
  for(let j=0;j<rows-1;j+=stride)bands.push({vertex:j*cols,index:j*(cols-1)*6,count:Math.min(stride,rows-j-1)*(cols-1)*6});
  const vertices=new Float32Array(count*4), heights=new Float32Array(count);
  const triangles=new Uint16Array((cols-1)*(rows-1)*6);
  for(let j=0,n=0,t=0;j<rows;j++)for(let i=0;i<cols;i++,n++){
    const x=i*step,y=j*step;
    if(i&&j){
      const a=n-Math.floor((j-1)/stride)*stride*cols;
      triangles.set([a-cols-1,a-1,a,a-cols-1,a,a-cols],t);t+=6;
    }
    if(!plate.regions[y*W+x]||x>=W||y>=H)continue;
    const peak=ridgeAt(x,y);
    const rough=Math.sin(x*.137+y*.098)*Math.cos(y*.19)+.65*Math.sin(x*.34-y*.15);
    heights[n]=3.5+1.7*Math.sin(x*.036)*Math.sin(y*.034)+peak*(.86+.14*rough);
  }
  // A soft coastal slope keeps coves and small islets distinct at low angles.
  for(let j=0,n=0;j<rows;j++)for(let i=0;i<cols;i++,n++){
    const h=heights[n], dx=(heights[n+1]||0)-(heights[n-1]||0),dy=(heights[n+cols]||0)-(heights[n-cols]||0);
    const smoothed=h*.5+((heights[n-1]||0)+(heights[n+1]||0)+(heights[n-cols]||0)+(heights[n+cols]||0))*.125;
    vertices.set([i*step,j*step,smoothed,clamp((dx+dy)*.009,-.16,.12)],n*4);
  }
  function height(x,y){
    const col=clamp(x/step,0,cols-1.01),row=clamp(y/step,0,rows-1.01);
    const a=Math.floor(col),b=Math.floor(row),u=col-a,v=row-b,k=(b*cols+a)*4+2;
    return (vertices[k]*(1-u)+vertices[k+4]*u)*(1-v)+(vertices[k+cols*4]*(1-u)+vertices[k+cols*4+4]*u)*v;
  }
  return {vertices,triangles,cols,height,bands};
}
