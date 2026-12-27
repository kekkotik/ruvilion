// One context and one uploaded mesh serve the main view and the city's portrait.
// The sun pass stores light-space height in two channels for soft contact shadows.
function localRenderer(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});
  if(!gl)throw Error('No WebGL');
  function program(vertex,fragment){
    const p=gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    for(const [i,name] of ['world','uv','paint'].entries())gl.bindAttribLocation(p,i,name);
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  const sun=program(
    'attribute vec3 world;varying highp float altitude;void main(){altitude=(world.z+20.)/256.;gl_Position=vec4((world.xy+vec2(.70,-.32)*world.z)/306.,1.-2.*altitude,1.);}',
    'precision highp float;varying highp float altitude;void main(){float h=altitude*255.;gl_FragColor=vec4(floor(h)/255.,fract(h),0.,1.);}');
  const scene=program([
    'attribute vec3 world;attribute vec2 uv;attribute vec4 paint;',
    'uniform vec4 camera,spin,frame;uniform vec2 lens;',
    'varying highp vec3 xyz;varying vec2 coords;varying vec4 color;varying float fog;',
    'void main(){',
    ' vec3 d=world-camera.xyz;',
    ' float u=d.x*spin.x-d.y*spin.y,b=d.x*spin.y+d.y*spin.x;',
    ' float depth=b*spin.w+d.z*spin.z;',
    ' float q=1.-depth*lens.x;',
    ' vec2 xy=vec2(u,d.z*spin.w-b*spin.z)*camera.w;',
    ' gl_Position=vec4(2.*xy/frame.xy+frame.zw*q,-depth/2000.,q);',
    ' xyz=world;coords=uv;color=paint;fog=smoothstep(100.,840.,-depth)*lens.y;',
    '}'
  ].join('\n'),[
    'precision highp float;varying highp vec3 xyz;varying vec2 coords;varying vec4 color;varying float fog;',
    'uniform sampler2D materials,ground,sunMap;uniform float texel;',
    'vec3 surfaceColor(float id,vec2 uv){',
    ' vec2 cell=vec2(mod(id,8.),floor(id*.125));',
    ' return texture2D(materials,(cell+.008+fract(uv)*.984)/vec2(8.,4.)).rgb;',
    '}',
    'float shadow(){',
    ' vec2 t=(xyz.xy+vec2(.70,-.32)*xyz.z)/612.+.5;',
    ' if(any(lessThan(t,vec2(.003)))||any(greaterThan(t,vec2(.997))))return 1.;',
    ' float light=0.;float z=xyz.z+.38;',
    ' for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){',
    ' vec2 s=texture2D(sunMap,t+vec2(float(x),float(y))*texel).rg;',
    ' float h=(s.x+s.y/255.)*256.-20.;light+=smoothstep(h-.32,h+.12,z);}',
    ' return .57+.43*light/9.;',
    '}',
    'void main(){',
    ' vec3 c=color.rgb;float id=floor(color.a+.5);',
    ' if(id<0.){',
    '  vec2 p=xyz.xy/840.+.5;float border=max(abs(p.x-.5),abs(p.y-.5));',
    '  vec3 g=texture2D(ground,p).rgb;',
    '  vec3 stone=surfaceColor(12.,xyz.xy/5.2);',
    '  if(g.r>g.g*1.10)g*=mix(vec3(1.),stone*1.26,.64);',
    '  c=mix(g*clamp(color.r/.643,.67,1.20),c,smoothstep(.43,.50,border));',
    '  c*=mix(vec3(1.),surfaceColor(11.,xyz.xy/18.)*1.05,.48);',
    ' }else if(id==14.){',
    '  float wave=sin(xyz.x*1.31+xyz.y*4.)*.023+sin(xyz.y*2.7-xyz.x*.44)*.014;',
    '  c*=vec3(.86,.96,.99)+wave+surfaceColor(id,xyz.xy/32.)*.085;',
    ' }else if(id>0.){c*=surfaceColor(id,coords);}',
    ' float l=shadow();c*=mix(vec3(.86,.96,1.14),vec3(1.02,.99,.945),l)*l;',
    ' c=mix(c,vec3(.92,.846,.665),fog*.9);',
    ' gl_FragColor=vec4(c,1.);',
    '}'
  ].join('\n'));
  function texture(unit,source){
    gl.activeTexture(gl.TEXTURE0+unit);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,source?gl.LINEAR:gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,source?gl.LINEAR:gl.NEAREST);
    if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    return tex;
  }
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [i,size,offset] of [[0,3,0],[1,2,12],[2,4,20]]){
    gl.vertexAttribPointer(i,size,gl.FLOAT,false,36,offset);gl.enableVertexAttribArray(i);
  }
  gl.enable(gl.DEPTH_TEST);
  texture(0,makeMaterials());
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const groundTexture=texture(1,null),sunTexture=texture(2,null);
  const extent=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,extent,extent,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  const depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,extent,extent);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,sunTexture,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Light map unavailable');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.useProgram(scene);
  const loc=key=>gl.getUniformLocation(scene,key);
  ['materials','ground','sunMap'].forEach((n,i)=>gl.uniform1i(loc(n),i));
  gl.uniform1f(loc('texel'),1/extent);
  const cam=loc('camera'),spin=loc('spin'),frame=loc('frame'),lens=loc('lens');
  let model;
  function load(next){
    if(next===model)return;
    model=next;
    gl.bufferData(gl.ARRAY_BUFFER,model.vertices,gl.STATIC_DRAW);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,groundTexture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,model.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(sun);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,extent,extent);
    gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,model.vertices.length/9);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(scene);
  }
  function render(c,w,h,dpr=1){
    const width=Math.ceil(w*dpr),height=Math.ceil(h*dpr);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    gl.viewport(0,0,width,height);gl.clearColor(.91,.843,.70,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(cam,c.x,c.y,c.z,c.scale);
    gl.uniform4f(spin,Math.cos(c.angle),Math.sin(c.angle),Math.cos(c.tilt),Math.sin(c.tilt));
    gl.uniform4f(frame,w,h,c.cx/w*2-1,1-c.cy/h*2);
    gl.uniform2f(lens,Math.sin(c.tilt)/(h*1.17/c.scale+84),Math.sin(c.tilt));
    gl.drawArrays(gl.TRIANGLES,0,model.vertices.length/9);
  }
  return {load,render};
}

// Orthographic CPU rasterizer for browsers that cannot allocate a WebGL context.
// Use the same triangles and a z-buffer, so landmarks still line up with the plan.
function softwareView(model,cam,w,h){
  const ctx=surface(w,h),image=ctx.createImageData(w,h),out=image.data;
  const depths=new Float32Array(w*h).fill(-Infinity);
  const v=model.vertices,s=Math.sin(cam.angle),c=Math.cos(cam.angle),ct=Math.cos(cam.tilt),st=Math.sin(cam.tilt);
  const terrain=model.texture.getContext('2d').getImageData(0,0,2048,2048).data;
  const a=[0,0,0],b=[0,0,0],d=[0,0,0];
  function point(i,t){
    const x=v[i]-cam.x,y=v[i+1]-cam.y,z=v[i+2]-cam.z,far=x*s+y*c;
    t[0]=cam.cx+cam.scale*(x*c-y*s);t[1]=cam.cy+cam.scale*(far*ct-z*st);t[2]=far*st+z*ct;
  }
  for(let i=0;i<v.length;i+=27){
    point(i,a);point(i+9,b);point(i+18,d);
    const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],d[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],d[0])));
    const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],d[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],d[1])));
    if(x0>x1||y0>y1)continue;
    const dx=b[0]-a[0],dy=b[1]-a[1],ex=d[0]-a[0],ey=d[1]-a[1],den=dx*ey-dy*ex;
    if(Math.abs(den)<.0001)continue;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const u=((x-a[0])*ey-(y-a[1])*ex)/den,t=((y-a[1])*dx-(x-a[0])*dy)/den;
      if(u<0||t<0||u+t>1.0001)continue;
      const z=a[2]+u*(b[2]-a[2])+t*(d[2]-a[2]),k=y*w+x;
      if(depths[k]>=z)continue;
      depths[k]=z;
      let src=-1;
      if(v[i+8]<0){
        const xx=Math.floor(1024+(v[i]+u*(v[i+9]-v[i])+t*(v[i+18]-v[i]))*1024/model.span);
        const yy=Math.floor(1024+(v[i+1]+u*(v[i+10]-v[i+1])+t*(v[i+19]-v[i+1]))*1024/model.span);
        if(xx>=0&&xx<2048&&yy>=0&&yy<2048)src=(xx+yy*2048)*4;
      }
      for(let j=0;j<3;j++)out[k*4+j]=src>=0?terrain[src+j]:v[i+5+j]*240;
      out[k*4+3]=255;
    }
  }
  ctx.putImageData(image,0,0);return ctx.canvas;
}
