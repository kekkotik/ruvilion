const icons={
  arch:'<path d="M2 21h20M4 21V9a8 8 0 0 1 16 0v12M8 21V10a4 4 0 0 1 8 0v11M3 11h6m6 0h6M11 2l.5 4h1l.5-4"/>',
  stars:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5ZM5 3v4M3 5h4m11 12v4m-2-2h4"/>',
  beacon:'<path d="M4 22h16M7 22l2-12h6l2 12M7 10h10M8 10V5l4-3 4 3v5M7 5h10M3 5l2 1M2 9l3-1m14 0 3 1m-3-3 2-1M11 16h2"/>',
  bridge:'<path d="M2 11h20M3 11V6h3v5m12 0V6h3v5M3 17a4.5 4.5 0 0 1 9 0 4.5 4.5 0 0 1 9 0M2 20q2-2 5 0t5 0 5 0 5 0"/>',
  mill:'<path d="M6 22l2-9m8 0 2 9M4 22h16M5 3l14 14M5 17L19 3M4 4l3-2 4 5m6-5 3 3-5 4M8 11l-5 4 2 3m8-5 4 5 3-2"/><circle cx="12" cy="10" r="2"/>',
  atlas:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/>',
  realms:'<path d="M4 4l8-2 8 2v7q0 6-8 11-8-5-8-11z"/><path d="M12 5v13M7 8l5 3 5-3"/>',
  chronicle:'<path d="M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 5v15M5 8q2-.6 4 .4M5 12q2-.6 4 .4M15 8.4q2-1 4-.4m-4 4.4q2-1 4-.4"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.83c-.7.3-1 .8-1 1.7V14M12 17h.01"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>',
  reset:'<path d="M3 11a9 9 0 1 1 3 8M3 4v7h7"/><path d="M12 9l2 3-2 3-2-3z"/>',
  compass:'<circle cx="12" cy="12" r="9"/><path d="M16.5 7.5l-3 6-6 3 3-6zM10.5 10.5l3 3M12 1v2m0 18v2M1 12h2m18 0h2"/>',
  layers:'<path d="M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  chevron:'<path d="M6 9l6 6 6-6"/>',
  mountain:'<path d="M1 19L9 5l5 9 3-5 6 10zM6 11l3 1 2-2M13 12l4 7"/>',
  city:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M2 21V7h2v2h2V7h2v5h1V5H7l5-4 5 4h-2v7h1V7h2v2h2V7h2v14H14v-4a2 2 0 0 0-4 0v4ZM11 7v3h2V7z"/>',
  tree:'<path d="M12 2L5 12h3l-5 6h18l-5-6h3zM12 18v4"/>',
  river:'<path d="M2 8q2-3 5 0t5 0 5 0 5 0M2 13q2-3 5 0t5 0 5 0M2 18q2-3 5 0t5 0 5 0"/>',
  pin:'<path d="M19 10c0 5-7 12-7 12s-7-7-7-12a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2.5"/>',
  gem:'<path d="M12 2L21 12 12 22 3 12Z"/><path fill="currentColor" d="M12 9l3 3-3 3-3-3z"/>',
  close:'<path d="M5 5l14 14M5 19L19 5"/>',
  mouse:'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
  turn:'<path d="M4 10a9 5 0 1 0 4-3m0-4v5H3M12 4v6m0 4v6"/>',
  cube:'<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  collapse:'<path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6"/>',
  feather:'<path d="M3 21L15 9M5 19l2-8 7-7q4-4 8-2 1 5-3 9l-3 3-5 1 2 2-8 2Z"/>',
  sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  book:'<path d="M6 2h14v16H6a2 2 0 0 0 0 4h14M4 20V4q0-2 2-2M8 2v16m4-12h5"/>',
  scroll:'<path d="M4 6a3 3 0 0 1 3-3h12a3 3 0 0 0-3 3v12a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3h10q0 3 2 3M4 6v12M19 3q3 0 3 4h-6M8 8h4m-4 4h5"/>',
  pine:'<path d="M12 2v20M12 3L6 10l6-2 6 2zM9 10l-5 6 8-3 8 3-5-6M8 15l-5 5 9-3 9 3-5-5"/>',
  peaks:'<path d="M1 18L9 5l7 13M12 11l4-6 7 13M5 13l4-2 3 1m2-2 2 1 3-1M3 21h18"/>',
  leaf:'<path d="M4 21L15 9M7 18Q1 4 21 3q0 18-14 15Zm2-3V9m3 3h5"/>',
  star:'<path d="M12 1l2 8 8-4-5 7 5 6-8-3-2 8-2-8-8 3 5-6-5-7 8 4z"/><circle cx="12" cy="12" r="1"/>',
  wheat:'<path d="M12 22V6m0 2q-4-3 0-7 4 4 0 7ZM12 13Q6 13 5 6q6 1 7 7Zm0 0q6 0 7-7-6 1-7 7Zm0 6q-6 0-7-6 6 1 7 6Zm0 0q6 0 7-6-6 1-7 6Z"/>',
  wave:'<path d="M3 15q4 4 9 0t9 0M3 20q4 4 9 0t9 0M12 2v11M5 11l5-7v7zm9-7 5 7h-5z"/>'
};
function icon(name,size=20){
  return '<svg width="'+size+'" height="'+size+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
}
function heraldry(realm){
  return '<span class="shield" style="--field:'+realm.color+'">'+icon(realm.crest,30)+'</span>';
}
const featureIcon=p=>p.symbol||({'Realm':'realms','Capital':'city','Port':'city','Town':'city','Forest':'tree','Mountain range':'mountain','Pass':'mountain','Sea':'river','River':'river','Strait':'river','Waterfall':'river'}[p.type]||'gem');
function compassRose(){
  let s='<svg viewBox="-64 -64 128 128" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".8">';
  for(const r of [29,34,37])s+='<circle r="'+r+'"/>';
  for(let i=0;i<72;i++)s+='<path transform="rotate('+i*5+')" d="M0 -34V-'+(i%3?31:29)+'"/>';
  for(let i=0;i<8;i++){
    const len=i%2?33:48;
    s+='<g transform="rotate('+45*i+')"><path fill="#e8cc91" d="M-5 0L0 -'+len+' 5 0Z"/><path fill="currentColor" d="M0 0V-'+len+'L5 0Z"/></g>';
  }
  const letters=language==='kk'?['С','О','Б','Ш']:language==='ru'?['С','Ю','З','В']:['N','S','W','E'];
  return s+'<circle r="7" fill="#142f32"/><circle r="3.5" fill="currentColor"/><g font-family="Cinzel,serif" font-size="13" text-anchor="middle" fill="currentColor" stroke="none"><text y="-51">'+letters[0]+'</text><text y="61">'+letters[1]+'</text><text x="-56" y="5">'+letters[2]+'</text><text x="56" y="5">'+letters[3]+'</text></g></svg>';
}
function engraving(){
  let lines='',woods='';
  for(let i=-29;i<=29;i++){
    const length=i%6===0?69:i%2===0?57:48;
    lines+='<path transform="rotate('+i*3.3+' 160 80)" d="M160 48V'+(80-length)+'" opacity="'+(i%3?.62:1)+'"/>';
  }
  for(let i=0;i<52;i++){
    const x=i<26?10+i*4.3:310-(i-26)*4.3;
    const h=6+(i*37%13)+10*Math.sin(i%26*.146);
    woods+='<use href="#fir" x="'+x+'" y="'+(106-h-(i%5))+'" width="'+h*.52+'" height="'+h+'"/>';
  }
  return '<svg aria-hidden="true" viewBox="0 0 320 120" stroke="currentColor" stroke-width=".9" fill="none" stroke-linejoin="round">'+
  '<defs><symbol id="fir" viewBox="0 0 10 20"><path fill="#ecd6a6" d="M5 0L2 8l2-1-4 6 3-1-3 6 5-2 5 2-3-6 3 1-4-6 2 1Z"/><path d="M5 3v17"/></symbol></defs>'+
  lines+'<circle cx="160" cy="80" r="28"/><circle cx="160" cy="80" r="25" stroke-width="1.5"/>'+
  '<path fill="#ecd6a6" d="M17 96l33-6 22-14 12 3 18-20 6 7 8-2 14 14 13-12 6 2 15-27 13 16 6-1 19 22 12-9 4 1 9-13 28 29 24 2 24 12-85 8-52-6-68 6Z"/>'+
  '<path d="M32 97l50-12 20-26-5 18 9-7-4 14 8-11 13 8m-47 13 26-10-8 9 14-5-4 7 26-17 13-12-9 15 13-9-3 10 20-41-3 22 6-6-2 12 9 14-9-7 1 8-9-10-6 13 1-9-28 18 18-4-9 7 27-9 21 9-14-11 19 5-10-10 15 6-10-16 21 13-8 3 18-12 15-20-6 22 7-5-7 14 10-10 12 12-7-4 7 10 19-5 18 8M105 105l30-2 18-5 18 3 26-1 23 6M69 109h66m52 0h62m-132 4h40m15 0h31m-66 4h40"/>'+
  '<path d="M159 53l-13 29m19-30 10 11 4-2 16 19m-21-16 5 8m-12-11 9 14m-69-4 8 6m114-11 15 21m-33-6 3-6m-85 10-13 8m34-6-13 8m13-4-7 4m11-11-5 6m-44-8-11 5m120-6-10 10 21 8-16-3 5 5-18-6m-12-6 7 5m-18-17 11 10"/>'+
  woods+'<g fill="currentColor" stroke="none"><path id="spark" d="M64 28l1.6 6.4L72 36l-6.4 1.6L64 44l-1.6-6.4L56 36l6.4-1.6Z"/><use href="#spark" x="192" y="5"/><use href="#spark" x="138" y="-18" transform="translate(43 8) scale(.85)"/><circle cx="38" cy="65" r="1.2"/><circle cx="91" cy="23" r="1.2"/><circle cx="240" cy="23" r="1.2"/><circle cx="277" cy="67" r="1.2"/></g></svg>';
}


function makePaper(){
  const seed=makeRandom('Antique vellum');
  const g=surface(640,640);
  g.fillStyle='#edd6a9';g.fillRect(0,0,640,640);
  for(const size of [8,24,76,240,640]){
    const c=surface(size,size),d=c.createImageData(size,size);
    for(let i=0;i<d.data.length;i+=4){
      const n=seed()*235;
      d.data.set([n+20,n,n*.75,255],i);
    }
    c.putImageData(d,0,0);
    g.globalAlpha=size===640?.14:.055;
    g.globalCompositeOperation='overlay';g.drawImage(c.canvas,0,0,640,640);
  }
  g.globalCompositeOperation='source-over';
  for(let i=0;i<9900;i++){
    const x=seed()*640,y=seed()*640;
    g.globalAlpha=seed()*.095;
    g.strokeStyle=i%3?'#6a4520':'#fffdea';g.lineWidth=seed()*.75+.22;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+seed()*7-3,y+seed()*3-1.5);g.stroke();
  }
  document.documentElement.style.setProperty('--vellum','url('+g.canvas.toDataURL()+')');
  const grain=surface(256,256),pixels=grain.createImageData(256,256);
  for(let i=0;i<pixels.data.length;i+=4){
    const v=seed()*205+24;
    pixels.data.set([v,v,v,255],i);
  }
  grain.putImageData(pixels,0,0);
  document.documentElement.style.setProperty('--grain','url('+grain.canvas.toDataURL()+')');
}
