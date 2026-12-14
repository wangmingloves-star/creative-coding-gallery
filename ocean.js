// The sea is a shallow height field. The camera looks down over a level,
// horizontally moving deck. Only this lower strip of the scene needs a canvas.
globalThis.makeCoast = function makeCoast(canvas,photo) {
  const timber = makeDeckTexture();
  const gl = canvas.getContext("webgl", {antialias:false, alpha:false, depth:false, powerPreference:"low-power"});
  if(!gl) return coast2D(canvas,photo,timber);
  const vertex = `
    precision highp float;
    attribute vec2 point;
    uniform float time;
    varying vec2 surface;
    varying float gleam;
    void main(){
      float x=point.x, z=point.y;
      float reach = smoothstep(19.,122.,z);
      float a = z*.056+x*.006+sin(x*.008-time*.62)*.67-time*1.74;
      float b = z*.094-x*.008-time*1.32;
      float c = z*.29+x*.046-time*3.02;
      float h = reach*(3.8*sin(a)+2.0*sin(b)+.56*sin(c));
      gleam = reach*(.07*cos(a)+.053*cos(b)+.033*cos(c));
      if(z>299.){h=0.;gleam=0.;}
      surface=point;
      gl_Position = vec4((x/800.)-1.,1.-(z+h)/228.,0.,1.);
    }
  `;
  const fragment = `
    precision highp float;
    uniform sampler2D sea;
    uniform sampler2D deck;
    uniform float time,scroll,pan;
    varying vec2 surface;
    varying float gleam;

    float hash(vec2 p){
      vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      v+=dot(v,v.yzx+33.33);
      return fract((v.x+v.y)*v.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    vec3 seaAt(vec2 p){
      return texture2D(sea,(p+vec2(16.+pan,444.))/vec2(1632.,760.06)).rgb;
    }
    vec3 water(vec2 p){
      float z=p.y;
      float depth=smoothstep(16.,190.,z);
      float dx = p.x - 1423.+pan;
      float sun = exp(-dx*dx/(13700.+z*200.));
      float t=time;
      vec3 base = seaAt(p);
      if(z<12.) return base;
      // A spectrum of small travelling capillary ripples and wind-scattered glints.
      vec2 u = vec2((p.x+scroll*.009)*.089,z*.49);
      float a = noise(u+vec2(t,-2.7*t)), b=noise(u*1.86-vec2(3.3*t,4.1*t));
      float crest = a*.62+b*.38;
      float froth = smoothstep(.40,.76,base.r)*smoothstep(68.,173.,z);
      vec3 col = base*(1.+gleam+(crest-.5)*(.19+depth*.17));
      col += froth*(a-.4)*.17;
      float bright=smoothstep(.68,.91,crest)*sun;
      col += vec3(1.,.76,.39)*(bright*.72+sun*(b-.54)*.21);
      col += smoothstep(.86,.98,a)*smoothstep(.63,.92,b)*vec3(.20,.21,.19);
      return mix(base,col,smoothstep(12.,34.,z));
    }
    vec3 boards(vec2 p){
      // Similar triangles about a vanishing point on the horizon. At the
      // tyre contact line (y=820) one texture unit is one unit of travel.
      float z=p.y-376.;
      float scale=1.+z/372.;
      float x=(p.x-800.)/scale + scroll;
      float y=(1.-.734/scale)*.0129*193.;
      float sun=exp(-pow(abs(p.x-1450.-z*.62)/412.,2.));
      vec3 wood=vec3(0.);
      // Integrate a short exposure across the tracking direction.
      for(int i=0;i<9;++i){
        float d=float(i)-4.;
        wood+=texture2D(deck,vec2(fract((x+d*1.23)/2400.),clamp(y,.001,.998))).rgb;
      }
      wood*=.111111;
      vec3 light = mix(vec3(.86,.84,.87),vec3(1.25,1.08,.90),p.x/1600.);
      float rim = 1.-smoothstep(0.,2.,z+99.);
      float gold = .84+.17*noise(vec2(x*.036,p.y*.22));
      vec3 col = wood*light*(.96-.0011*z);
      col += vec3(.26,.17,.071)*sun*gold;
      col += vec3(.07,.046,.018)*exp(-abs(z+99.)*.084);
      col += rim*vec3(.27,.19,.095);
      return col;
    }
    void main(){
      vec2 p=vec2(gl_FragCoord.x,456.-gl_FragCoord.y);
      gl_FragColor=vec4(p.y<277.?water(surface):boards(p),1.);
    }
  `;
  const program=gl.createProgram();
  for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const grid=[];
  for(let y=0;y<456;y+=4){
    if(y>0)grid.push(0,y);
    for(let x=0;x<=1600;x+=10)grid.push(x,y,x,y+4);
    if(y<452)grid.push(1600,y+4);
  }
  const vertices=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(grid),gl.STATIC_DRAW);
  const point=gl.getAttribLocation(program,"point");
  gl.enableVertexAttribArray(point);
  gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
  const loc = key=>gl.getUniformLocation(program,key);
  for (const [i,name,img] of [[0,'sea',photo],[1,'deck',timber]]){
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    gl.uniform1i(loc(name),i);
  }
  const seconds=loc("time"), travel=loc("scroll"), panLoc=loc("pan");
  return (t,dist,pan)=>{
    gl.uniform1f(seconds,t);
    gl.uniform1f(travel,dist);
    gl.uniform1f(panLoc,pan);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,grid.length/2);
  };
};

// Embedded viewers and some browsers disable WebGL. Retain the perspective
// and contact speed on a 2D canvas, with glints over the water.
function coast2D(canvas,photo,wood){
  const ctx=canvas.getContext('2d');
  const cached=document.createElementNS('http://www.w3.org/1999/xhtml','canvas');
  cached.width=wood.width;cached.height=wood.height;
  const c=cached.getContext('2d');
  for(let i=0;i<10;i++){
    c.globalAlpha=1/(i+1);
    const x=i-5;
    c.drawImage(wood,x,0);c.drawImage(wood,x+(x<0?2400:-2400),0);
  }
  const sun=ctx.createLinearGradient(0,0,1600,0);
  sun.addColorStop(0,'#100d2124');sun.addColorStop(.5,'#f198330f');
  sun.addColorStop(.91,'#ffbd6277');sun.addColorStop(1,'#ffc06338');
  return (t,dist,pan)=>{
    ctx.drawImage(photo,-16-pan,-444,1632,760.06);
    ctx.fillStyle='#fff9cc';
    for(let i=0;i<730;i++){
      const opacity=Math.sin(i*16+t*(4+i%7));
      if(opacity<.48)continue;
      ctx.globalAlpha=(opacity-.48)*1.6;
      const depth=(i*13.57)%244;
      ctx.fillRect(1423-pan+Math.sin(i*349.1)*(70+depth*.54)*Math.cos(.37*i),12+depth+Math.sin(i+t*3)*2,3+(i%7),1.3);
    }
    ctx.globalAlpha=1;
    for(let y=277;y<456;y++){
      const s=1+(y-376)/372, offset=800-(dist%2400)*s;
      const v=Math.max(0,(1-.734/s)*635);
      for(let x=offset-2400*s;x<1600;x+=2400*s)
        ctx.drawImage(cached,0,v,2400,1,Math.round(x),y,Math.ceil(2400*s),1);
    }
    ctx.fillStyle=sun;ctx.fillRect(0,277,1600,179);
    ctx.fillStyle='#fada9999';ctx.fillRect(0,277,1600,2);
  };
}
