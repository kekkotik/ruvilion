function reliefRenderer(canvas,plate,mesh) {
  const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL unavailable');
  const program=gl.createProgram();
  function shader(type,code) {
    const s=gl.createShader(type);
    gl.shaderSource(s,code);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,
    'attribute vec4 point;\n'+
    'uniform vec4 view, spin; uniform vec2 screen, offset; varying vec2 uv; varying float slope;\n'+
    'void main(){\n'+
    ' vec2 d=point.xy-view.xy;\n'+
    ' float a=d.x*spin.x-d.y*spin.y, b=d.x*spin.y+d.y*spin.x;\n'+
    ' float h=point.z*view.w;\n'+
    ' vec2 pos=offset+vec2(a,b*spin.z-h*spin.w)*view.z;\n'+
    ' gl_Position=vec4(pos.x/screen.x*2.-1.,1.-pos.y/screen.y*2.,-(b*spin.w+h*spin.z)/4096.,1.);\n'+
    ' uv=point.xy/vec2('+W+'.0,'+H+'.0); slope=point.w*view.w;\n'+
    '}');
  shader(gl.FRAGMENT_SHADER,
    'precision mediump float; varying vec2 uv; varying float slope;\n'+
    'uniform sampler2D plate, mask; uniform float active, strength;\n'+
    'void main(){\n'+
    ' vec4 c=texture2D(plate,uv); vec4 id=texture2D(mask,uv);\n'+
    ' float glow=(1.-step(0.035,abs(id.r-active)))*id.a*strength;\n'+
    ' c.rgb*=1.+slope;\n'+
    ' c.rgb=mix(c.rgb,vec3(1.,.79,.31),glow*.28);\n'+
    ' c.rgb+=glow*vec3(.12,.09,.03);\n'+
    ' gl_FragColor=c;\n'+
    '}');
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const uniform=key=>gl.getUniformLocation(program,key);
  function texture(canvas,name,index,filter){
    gl.activeTexture(gl.TEXTURE0+index);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
    gl.uniform1i(uniform(name),index);
  }
  texture(plate.texture,'plate',0,gl.LINEAR);
  texture(plate.mask,'mask',1,gl.NEAREST);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.triangles,gl.STATIC_DRAW);
  const point=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(point);gl.enable(gl.DEPTH_TEST);
  const loc=Object.fromEntries(['view','spin','screen','offset','active','strength'].map(k=>[k,uniform(k)]));
  return (v,highlight,power)=>{
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(loc.view,v.x,v.y,v.scale,v.depth);
    gl.uniform4f(loc.spin,v.cos,v.sin,v.ct,v.st);
    gl.uniform2f(loc.screen,v.w,v.h);gl.uniform2f(loc.offset,v.cx,v.cy);
    gl.uniform1f(loc.active,highlight*30/255);gl.uniform1f(loc.strength,power);
    for(const band of mesh.bands){
      gl.vertexAttribPointer(point,4,gl.FLOAT,false,0,band.vertex*16);
      gl.drawElements(gl.TRIANGLES,band.count,gl.UNSIGNED_SHORT,band.index*2);
    }
  };
}
function flatRenderer(canvas,plate){
  const ctx=canvas.getContext('2d'), overlay=surface();
  let previous=-1;
  return (v,highlight,power)=>{
    if(highlight&&highlight!==previous){
      const pixels=overlay.createImageData(W,H);
      for(let i=0;i<plate.regions.length;i++)if(plate.regions[i]===highlight){
        pixels.data.set([255,211,97,95],4*i);
      }
      overlay.putImageData(pixels,0,0);previous=highlight;
    }
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.scale(canvas.width/v.w,canvas.height/v.h);
    ctx.translate(v.cx,v.cy);ctx.scale(v.scale,v.scale);ctx.rotate(v.angle);ctx.translate(-v.x,-v.y);
    ctx.drawImage(plate.texture,0,0,W,H);
    if(highlight){
      ctx.globalAlpha=power;ctx.drawImage(overlay.canvas,0,0);ctx.globalAlpha=1;
    }
  };
}
