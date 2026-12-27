// Small, tileable material atlas. Roof courses, beams, openings and mortar
// have their own UV coordinates on the geometry, independent of the camera.
function makeMaterials(){
  const g=surface(2048,1024),rnd=makeRandom('stone-1277'),tile=256;
  function rect(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h)}
  function path(d,c,w=4){g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))}
  function bricks(w,h,roof=false){
    rect(0,0,256,256,roof?'#66574c':'#796f60');
    for(let y=0;y<256;y+=h){
      for(let x=(y/h)%2?-w/2:0;x<256;x+=w){
        const c=155+rnd()*68;
        rect(x+1,y+1,w-1,h-(roof?3:1),'rgb('+c+','+(c-4)+','+(c-11)+')');
        rect(x+1,y+1,w-2,2,'#ffffff40');
        if(roof)rect(x+2,y+1,3,h-3,'#ffffff32');
      }
    }
  }
  function window(x,y,w,h,arch=false){
    rect(x-3,y-4,w+6,h+8,'#9a8265');
    rect(x-1,y-2,w+2,h+4,'#37251e');
    const glow=rnd()<.18;
    rect(x+3,y+3,w-6,h-5,glow?'#ffcc7a':'#343330');
    rect(x+4,y+4,w*.36,h*.41,glow?'#fff1ac':'#859495');
    rect(x+w/2-1.5,y,3,h,'#4a3023');
    rect(x,y+h*.46,w,3,'#4a3023');
    rect(x-5,y+h,w+10,5,'#513725');
    if(arch)path('M'+x+' '+y+'q'+(w*.5)+' -22 '+w+' 0','#46372d',6);
  }
  for(let i=0;i<32;i++){
    g.save();g.translate((i%8)*tile,Math.floor(i/8)*tile);
    g.beginPath();g.rect(0,0,256,256);g.clip();
    rect(0,0,256,256,'#ffffff');
    if([1,2,3].includes(i)){
      rect(0,0,256,256,i===1?'#f5e5c3':i===2?'#fff3d7':'#dfd2b9');
      for(let j=0;j<130;j++)rect(rnd()*256,rnd()*256,4+rnd()*35,1+rnd()*6,'#8560310d');
      rect(0,0,256,12,'#503520');rect(0,120,256,11,'#553c2e');rect(0,236,256,20,'#887861');
      for(const x of [0,85,171,252])rect(x-4,0,8,236,'#624632');
      if(i!==2)path('M3 12L32 47M82 12L55 44M175 12L202 45M252 12L224 46M4 229L79 139M175 139L253 230','#634530',7);
      for(const x of [23,108,193])window(x,38,38,53);
      window(24,156,34,48);window(195,156,34,48);
      rect(102,148,52,108,'#473024');rect(107,153,42,101,'#93623a');
      for(let x=111;x<=147;x+=7)rect(x,154,2,100,'#5c422f');
      rect(108,180,40,5,'#4c3b2e');rect(108,227,40,5,'#4c3b2e');rect(139,203,5,5,'#f1bd68');
      if(i===3){rect(0,0,256,256,'#603d2940');rect(0,90,256,3,'#5b3925')}
    }
    if(i===4||i===5)bricks(i===4?32:16,i===4?16:12,true);
    if(i===6||i===7){
      bricks(32,16);
      if(i===7)for(const x of [26,105,184]){window(x,48,27,58,true);window(x,161,27,58,true)}
    }
    if(i===8)for(let x=0;x<256;x+=64)rect(x,0,32,256,'#faead0');
    if(i===9)for(let y=0;y<256;y+=32){
      rect(0,y,256,31,'hsl(29,32%,'+(45+10*rnd())+'%)');rect(0,y+31,256,1,'#382c22');
      for(let j=0;j<35;j++)rect(rnd()*256,y+rnd()*31,5+rnd()*90,1,'#593e2945');
    }
    if(i===10||i===11){
      for(let j=0;j<5100;j++)rect(rnd()*256,rnd()*256,1+rnd()*5,1+rnd()*3,i===10?'#3826131b':'#38522828');
    }
    if(i===12){
      rect(0,0,256,256,'#7b6850');
      for(let y=0;y<256;y+=16)for(let x=rnd()*16-24;x<256;){
        const w=12+rnd()*14;
        rect(x,y,w-1,15,'hsl(33 17% '+(65+rnd()*22)+'%)');x+=w;
      }
    }
    if(i===13){
      rect(0,0,256,256,'#f1d8ad');path('M2 250L128 0L254 250M0 246H256M128 0V256M72 130V246M184 130V246','#634632',10);
      window(106,137,44,65,true);
    }
    if(i===14){
      rect(0,0,256,256,'#d7e8e4');
      for(let j=0;j<380;j++)rect(rnd()*256,rnd()*256,3+rnd()*70,1+rnd()*3,rnd()<.5?'#40707c70':'#fff9dc83');
    }
    if(i>=16&&i<24){
      const style=i-16,wood=[0,7].includes(style),cut=[2,3,4,6].includes(style);
      if(cut)bricks(style===3?55:42,style===3?29:18);
      if(wood)for(let j=0;j<256;j+=16){
        rect(0,j,256,16,'hsl(35 25% '+(70+rnd()*23)+'%)');rect(0,j,256,2,'#403834');
        for(let n=0;n<20;n++)rect(rnd()*256,j+3+rnd()*10,rnd()*66,1,'#30291d55');
      }
      if(!wood&&style!==3)rect(0,0,256,256,'#fffce6a5');
      const trim=['#41311c','#91392c','#956023','#423e41','#9c5c36','#863c25','#92603b','#e5ba68'][style];
      for(const y of [4,123,240])rect(0,y,256,9,trim);
      if(style===1){
        for(let j=0;j<256;j+=32)path('M'+j+' 28l16 22 16-22-16-19Z',trim,6);
        for(let x=0;x<256;x+=26)path('M'+x+' 132l26 74m0-74-26 74','#714c3659',3);
      }else{
        for(const x of [4,84,170,251])rect(x-4,0,8,251,trim);
        for(const x of [24,108,192]){
          const w=style===3?23:38;
          window(x,41,w,62,!wood);
          if(style===3)rect(x+6,51,11,39,'#ff8639');
          if(x!==108)window(x,157,w,51,!wood);
        }
        if(style===5||style===0)for(let j=0;j<76;j++)rect(rnd()*256,99+rnd()*26,8,7,j%5?'#607b32':'#e7a737');
        if(wood)for(let x=0;x<251;x+=85)path('M'+x+' 12l24 29m56-29-24 29',trim,9);
      }
      rect(102,153,53,103,'#3c291f');rect(108,159,41,97,'#976241');
      for(let j=110;j<150;j+=8)rect(j,160,2,96,'#52372a');
      rect(106,174,44,4,trim);rect(106,237,44,4,trim);rect(137,202,6,7,'#ffd46c');
    }
    if(i>=24){
      const style=i-24;
      if(style===1){
        rect(0,0,256,256,'#f3eee2');
        for(let x=0;x<256;x+=32)rect(x,0,3,256,'#967054');
        for(const y of [12,218]){rect(0,y,256,15,'#a34634');for(let x=0;x<256;x+=16)path('M'+x+' '+y+'l8 13 8-13','#eed496',4)}
      }else if(style===2||style===4){
        rect(0,0,256,256,'#eaedf3');
        for(let x=0;x<256;x+=32)rect(x,0,3,256,'#8d9397');
        for(let y=0;y<256;y+=64)rect(0,y,256,2,'#a1a1a1');
      }else{
        bricks(style===3?16:32,style===5?16:24,true);
        if(style===0||style===7)for(let y=0;y<256;y+=24)for(let x=0;x<256;x+=32)
          path('M'+x+' '+y+'l16 13 16-13','#48433980',3);
      }
    }
    g.restore();
  }
  const image=g.getImageData(0,0,2048,1024);
  for(let i=0;i<image.data.length;i+=4){
    const n=(rnd()-.5)*21;
    for(let j=0;j<3;j++)image.data[i+j]+=n;
  }
  g.putImageData(image,0,0);return g.canvas;
}
