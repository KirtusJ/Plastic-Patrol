// HeliographGL | Plastic Patrol desktop adaptation of the Sunskip 64 WebGL 2 path.
// One transform per casting, Z up, real depth, shadow camera, material captures.
const vertexHG=`#version 300 es
precision highp float;
precision highp int;
layout(location=0) in vec4 p;
layout(location=1) in vec4 n;
uniform mat3 model,view,lightBasis;
uniform vec3 pos,focus;
uniform vec4 lens;
uniform float shadowPass;
out vec3 normal,world,local,shadowPoint;
out float depth;

void main(){
 
 local=p.xyz/1024.;
 world=pos+model*local;
 normal=normalize(model*n.xyz);
 vec3 q=view*(world-focus);
 depth=q.z;
 shadowPoint=(lightBasis*world)*vec3(1./16.,1./16.,-1./34.);
 float w=1.-q.z*lens.z;
 gl_Position=shadowPass>.5 ? vec4(shadowPoint,1.) : vec4(q.xy*lens.xy,-q.z/44.,w);
}`;
const fragmentHG=`#version 300 es
precision highp float;
precision highp int;
uniform mat3 view,lightBasis;
uniform vec4 paint;
uniform vec3 focus;
uniform sampler2D capture;
uniform highp sampler2DShadow shade;
uniform sampler2D fibers,veneer;
uniform float shadowPass,highlight;
uniform bool fieldView;
in vec3 normal,world,local,shadowPoint;
in float depth;
out vec4 colour;
float noise(vec2 p){return texture(fibers,p/256.).r;}
float grain(vec2 u) {
 vec2 p=u+vec2(.15*sin(u.y*.88),.26*noise(u*.72)+.04*sin(u.x*1.37)+.054*sin(u.y*2.+u.x*.54));
 float streak=noise(p*vec2(1.5,66.));
 float lines=noise(p*vec2(.32,12.));
 float fine=noise(p*vec2(4.,348.));
 float ring=sin((p.y+.1*noise(p*.7))*63.+streak*2.);
 return .77+.165*streak+.152*lines+.115*fine+.023*ring+.055*noise(p*vec2(.65,4.3));
}
float sun(vec3 p,float nl){
 if(any(greaterThan(abs(p.xy),vec2(.997))))return 1.;
 vec3 v=p*.5+.5;
 v.z-=.00019+.00044*(1.-nl);
 // Two bilinearly filtered comparisons in the field. Wider kernel at the desk lens.
 if(fieldView){
  vec2 o=vec2(.000297,.000213);
  return .5*(texture(shade,vec3(v.xy+o,v.z))+texture(shade,vec3(v.xy-o,v.z)));
 }
 float shadow=0.;
 vec2 o=vec2(.00086,.00012);
 for(int i=0;i<12;i++){
  shadow+=texture(shade,vec3(v.xy+o*sqrt(float(i)*.18),v.z));
  o=mat2(-.73737,.67549,-.67549,-.73737)*o;
 }
 return shadow/12.;
}
void main(){
 if(shadowPass>.5){colour=vec4(1.);return;}
 vec3 N=normalize(normal);
 vec3 L=lightBasis[0].zzz; L=vec3(lightBasis[0].z,lightBasis[1].z,lightBasis[2].z);
 vec3 V=vec3(view[0].z,view[1].z,view[2].z);
 float nl=max(0.,dot(N,L));
 vec3 col=paint.rgb;
 float kind=paint.w;
 if(kind>7.5){colour=vec4(col,1.);return;}
 float light=sun(shadowPoint,nl);
 float window=.92+.08*smoothstep(-.53,.14,sin(world.x*.58+world.y*.31+world.z*.12+1.25));
 float noise1=noise(local.xy*493.+local.z*417.)-.5;
 float gloss=.054, power=18.;
 if(kind<.5){
  gloss=.46; power=60.;
  col*=.987+.031*noise(local.xz*227.+local.y*127.);
 } else if(kind<1.5){
  col*=fieldView?.625+texture(veneer,local.xy*vec2(.03125,.0625)+.5).r*.75:grain(local.xy);
  gloss=.143;power=22.;
  float seam=fract((world.y-3.03)/6.2);
  col*=.81+.19*smoothstep(.0,.005,min(seam,1.-seam));
 } else if(kind<2.5){
  col*=fieldView?.625+texture(veneer,local.xy*vec2(.0625,.125)+.5).r*.75:grain(local.xy*2.);
  gloss=.13;
 }else if(kind<3.5){
  col*=1.+noise1*.128;
  col*=.991+.013*sin(local.x*337.)*sin(local.y*323.);
 }else if(kind<4.5){gloss=.55;power=52.;}
 else if(kind<5.5){gloss=.75;power=96.;}
 else{gloss=.11;power=36.;col*=1.+noise1*.088;}
 // Screen-normal capture is the original 128^2 Heliograph studio convention.
 vec3 Nview=view*N;
 vec3 env=texture(capture,clamp(Nview.xy*.496+.5,.006,.994)).rgb;
 vec3 ambient=vec3(.484,.51,.542)+.153*N.z+env.r*.135;
 float rim=1.-clamp(dot(N,V),0.,1.);rim*=rim*rim;
 float spec=pow(max(dot(normalize(L+V),N),0.),power);
 float ledge=smoothstep(.0,.17,world.z);
 vec3 rgb=col*(ambient+light*window*nl*vec3(.535,.469,.365));
 rgb+=col*.149*max(0.,dot(N,normalize(vec3(-.4,-.82,.38))));
 rgb+=gloss*((env.g*.82+rim*env.b*.51)*vec3(.92,1.,1.06)+light*spec*vec3(1.,.955,.84));
 rgb+=vec3(.056,.041,.018)*light*rim*nl+col*max(0.,-N.z)*vec3(.14,.102,.052);
 rgb=mix(rgb,vec3(1.,.906,.532),highlight);
 colour=vec4(rgb,1.);
}`;
// Specialize the overhead and shadow paths at startup. Keep the
// original perspective lens for inspection and the display case.
const boardHG=fragmentHG.replace('uniform bool fieldView;','const bool fieldView=true;')
 .replace('uniform float shadowPass,highlight;','const float shadowPass=0.;uniform float highlight;');
const shadowVertexHG=`#version 300 es
precision highp float;
layout(location=0) in vec4 p;
uniform mat3 model,lightBasis;
uniform vec3 pos;
void main(){
 gl_Position=vec4((lightBasis*(pos+model*(p.xyz/1024.)))*vec3(1./16.,1./16.,-1./34.),1.);
}`;
const shadowFragmentHG=`#version 300 es
precision highp float;
void main(){}`;
// A dedicated shader for the broad horizontal oak surface. Only the
// material is precomputed. Coordinates, bevels and real-time shadows stay 3D.
const oakVertexHG=`#version 300 es
precision highp float;
layout(location=0) in vec4 p;
layout(location=1) in vec4 n;
uniform mat3 view,lightBasis;
uniform vec3 focus;
uniform vec4 lens;
uniform sampler2D capture;
out vec3 shadowPoint,base;
out vec2 uv;
out float gloss,edge;
void main(){
 vec3 world=p.xyz/1024.;
 vec3 L=vec3(lightBasis[0].z,lightBasis[1].z,lightBasis[2].z);
 vec3 V=vec3(view[0].z,view[1].z,view[2].z);
 vec3 q=view*(world-focus);
 gl_Position=vec4(q.xy*lens.xy,-q.z/44.,1.);
 shadowPoint=(lightBasis*world)*vec3(1./32.,1./32.,-1./68.)+vec3(.5,.5,.49972);
 vec3 env=textureLod(capture,vec2(.5,view[2].y*.496+.5),0.).rgb;
 base=vec3(.687,.713,.745)+.135*env.r;
 gloss=.143*pow(max(0.,normalize(L+V).z),22.);
 edge=.143*env.g*.82;
 uv=world.xy;
}`;
const oakFragmentHG=`#version 300 es
precision highp float;
uniform highp sampler2DShadow shade;
uniform sampler2D veneer;
uniform vec4 paint;
in vec3 shadowPoint,base;
in vec2 uv;
in float gloss,edge;
out vec4 colour;
void main(){
 float grain=.625+texture(veneer,uv*vec2(.03125,.0625)+.5).r*.75;
 float light=1.;
 if(all(lessThan(abs(shadowPoint.xy-.5),vec2(.4985)))){
  vec3 o=vec3(.000297,.000213,0.);
  light=.5*(texture(shade,shadowPoint+o)+texture(shade,shadowPoint-o));
 }
 float window=.92+.08*smoothstep(-.53,.14,sin(dot(uv,vec2(.58,.31))+1.25));
 float seam=abs(fract((uv.y-3.03)/6.2)-.5);
 grain*=1.-.19*smoothstep(.495,.5,seam);
 colour=vec4(paint.rgb*grain*(base+light*window*vec3(.4317,.3785,.2945))+edge+light*gloss,1.);
}`;
// Night Mail uses the same full-resolution surface. Three pools of amber
// desk light meet a cool window reflection on the varnish.
const eveningHG=oakFragmentHG.replace('colour=vec4(paint.rgb*grain*(base+light*window*vec3(.4317,.3785,.2945))+edge+light*gloss,1.);',` 
 vec2 a=(uv-vec2(-10.,7.4))*vec2(.109,.104);
 vec2 b=(uv-vec2(0.,-7.4))*vec2(.105,.103);
 vec2 c=(uv-vec2(10.,7.4))*vec2(.109,.104);
 float hot=1.-smoothstep(.0,1.16,min(dot(a,a),min(dot(b,b),dot(c,c))));
 vec3 finish=mix(vec3(.211,.302,.385),vec3(.715,.414,.214),hot);
 colour=vec4(finish*grain*(base*.84+light*window*vec3(.443,.397,.34))+edge+light*gloss,1.);
`);
const postHG=`#version 300 es
precision highp float;
uniform highp sampler2D image,dist;
uniform vec2 wh;
uniform float macro,persp,ppm,fade;
uniform bool moving;
out vec4 colour;
float dep(vec2 p){float z=(texture(dist,p).r-.5)*88.;return z/(1.-z*persp);}
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){
 vec2 uv=gl_FragCoord.xy/wh,px=1./wh;
 float rnd=hash(gl_FragCoord.xy);
 if(persp==0.){
  vec3 color=texture(image,uv).rgb;
  vec2 r=px*clamp(.059*ppm,1.85,11.);
  float center=texture(dist,uv).r;
  vec4 z=vec4(texture(dist,uv+vec2(r.x,0.)).r,texture(dist,uv-vec2(r.x,0.)).r,
              texture(dist,uv+vec2(0.,r.y)).r,texture(dist,uv-vec2(0.,r.y)).r);
  vec4 delta=(center-z)*88.;
  float dark=dot(clamp((delta-.009)*9.,-1.,1.)*(1.-smoothstep(.32,1.29,abs(delta))),vec4(.11));
  color*=1.-clamp(dark,0.,.385);
  color*=1.-.3*dot(uv-.5,uv-.5);
  color=1.057*color-vec3(.021,.018,.013);
  colour=vec4(mix(color,vec3(.035,.05,.046),fade)+(rnd-.5)*.023,1.);
  return;
 }
 float d=dep(uv);
 vec3 col=texture(image,uv).rgb;
 vec2 dir=vec2(cos(rnd*6.283),sin(rnd*6.283));
 float ao=0.;
 float scale=clamp(ppm*.328,7.,62.);
 int aoCount=moving?6:14;
 for(int i=0;i<aoCount;i++){
  float f=(float(i)+.5)/float(aoCount);
  vec2 offset=dir*(1.12+scale*f*f);
  float diff=d-dep(uv+px*offset);
  float space=length(offset)/ppm;
  ao+=clamp((diff-.009)/(space+.025),-1.,1.)*(1.-smoothstep(.21,1.18,abs(diff)));
  dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
 }
 float coc=macro*min(15.,max(0.,abs(d)-.44)*2.75)*wh.y/880.;
 if(coc>.52){
  float sum=1.;
  int sampleCount=moving?8:22;
  for(int i=0;i<sampleCount;i++){
   vec2 at=uv+dir*px*coc*sqrt((float(i)+.32)/float(sampleCount));
   float wt=.15+.85*smoothstep(.25,.69,abs(dep(at)));
   col+=texture(image,at).rgb*wt; sum+=wt;
   dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
  }
  col/=sum;
 }else{
  vec3 a=texture(image,uv+px*vec2(.59,.59)).rgb;
  vec3 b=texture(image,uv+px*vec2(-.59,.59)).rgb;
  vec3 c=texture(image,uv+px*vec2(.59,-.59)).rgb;
  vec3 e=texture(image,uv+px*vec2(-.59,-.59)).rgb;
  vec3 avg=(a+b+c+e)*.25;
  col=mix(col,avg,.22+.32*smoothstep(.06,.34,length(avg-col)));
 }
 col*=1.-min(.47,max(0.,ao*(.63/float(aoCount))))/(1.+.32*coc);
 vec2 dc=uv-.5;
 col*=1.-(.30+macro*.38)*dot(dc,dc);
 col=1.057*col-vec3(.021,.018,.013);
 col=mix(col,vec3(.035,.05,.046),fade);
 col+=(rnd-.5)*.025;
 colour=vec4(col,1.);
}`;
const TAU=2*Math.PI,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),mix=(a,b,t)=>a+(b-a)*t;
const {sin,cos,sqrt,hypot,atan2,abs,PI}=Math;
function axes(a,b){return [cos(a),-sin(a)*sin(b),sin(a)*cos(b),sin(a),cos(a)*sin(b),-cos(a)*cos(b),0,cos(b),sin(b)]}
function transform(a,s=1,tilt=0,roll=0,out=[]){
 let i=cos(a),j=sin(a),c=cos(tilt),d=sin(tilt),e=cos(roll),f=sin(roll);
 out[0]=(i*e-j*d*f)*s;out[1]=(j*e+i*d*f)*s;out[2]=-c*f*s;
 out[3]=-j*c*s;out[4]=i*c*s;out[5]=d*s;out[6]=(i*f+j*d*e)*s;out[7]=(j*f-i*d*e)*s;out[8]=c*e*s;return out
}
function color3(h){return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255)}
function bakeStudio(){
 const data=new Uint8Array(128*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const a=x/63.5-1,b=y/63.5-1,c=sqrt(Math.max(0,1-a*a-b*b)),u=2*a*c,v=2*b*c;
  const soft=(x,y,rx,ry)=>Math.exp(-Math.pow((u-x)/rx,4)-Math.pow((v-y)/ry,4));
  const panel=soft(-.52,.56,.255,.45)*.66+soft(.79,.18,.11,.42)*.44+.32*soft(.06,.845,.74,.104);
  data.set([clamp(.43+.46*b+.21*a,0,1)*255,clamp(panel+.028,0,1)*255,clamp(.51+b*.42,0,1)*255,255],4*(y*128+x))
 }
 return data
}
// Procedural oak is generated once on the GPU. Store one 8-bit channel
// including its mip chain, instead of computing seven noise octaves per pixel.
function bakeOak(g,fibers){
 const oak=program(g,layersVertex,`#version 300 es
 precision highp float;
 uniform sampler2D fibers;
 out vec4 color;
 ${fragmentHG.slice(fragmentHG.indexOf('float noise('),fragmentHG.indexOf('float sun('))}
 void main(){
  vec2 p=(gl_FragCoord.xy/2048.-.5)*vec2(32.,16.);
  color=vec4((grain(p)-.625)/.75,0.,0.,1.);
 }`);
 const t=g.createTexture(),F=g.FRAMEBUFFER,T=g.TEXTURE_2D;
 g.bindTexture(T,t);g.texStorage2D(T,12,g.R8,2048,2048);
 g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
 g.texParameteri(T,g.TEXTURE_MAG_FILTER,g.LINEAR);
 const f=g.createFramebuffer();
 g.bindFramebuffer(F,f);g.framebufferTexture2D(F,g.COLOR_ATTACHMENT0,T,t,0);
 g.viewport(0,0,2048,2048);g.useProgram(oak);g.activeTexture(g.TEXTURE0);g.bindTexture(T,fibers);
 g.drawArrays(g.TRIANGLES,0,3);g.bindFramebuffer(F,null);g.bindTexture(T,t);g.generateMipmap(T);
 g.deleteFramebuffer(f);g.deleteProgram(oak);return t
}
class HeliographGL{
 constructor(canvas){
  this.canvas=canvas;
  const g=this.gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,powerPreference:'high-performance'});
  if(!g)throw Error('WebGL 2 is required. Please enable hardware acceleration.');
  this.bytes=Uint8Array.from(atob(mesh64),c=>c.charCodeAt(0));
  this.words=new DataView(this.bytes.buffer);this.buffers=new Map();this.stats={uploads:0};
  this.meshProgram=program(g,vertexHG,fragmentHG);
  this.boardProgram=program(g,vertexHG,boardHG);
  this.sunProgram=program(g,shadowVertexHG,shadowFragmentHG);
  this.layerProgram=program(g,layersVertex,postHG);
  this.f={};
  for(let key of ['image','dist','wh','macro','ppm','persp','fade','moving'])this.f[key]=g.getUniformLocation(this.layerProgram,key);
  this.list=[];this.pool=[];this.models={};this.radius={};this.low={};this.level={};
  this.runs=new Float32Array(runBytes.buffer,8192);this.codes=new Uint32Array(runBytes.buffer,8192);
  this.lastScale=1;this.macroMotion=false;
  const cached=new Map();
  const upload=(key,rec)=>rec.map(([color,m,v,t])=>{
    this.radius[key]=Math.max(this.radius[key]||0,this.words.getUint32(m+8,true)/1024+.002);
    if(cached.has(m))return cached.get(m);
    if(m+12+v*9+t*6>this.bytes.length||!helio_validate(this.words,m,12+v*9+t*6)||this.words.getUint32(m,true)!==v)throw Error('Heliograph rejected '+key);
    this.bindGeometry(m,v,t);
    const kind=['army','shadow','forest'].includes(color)?0:color==='desk'?1:color==='wood'?2:
      ['sand','paper','tan','cloth','cover','blue'].includes(color)?3:['brass','metal'].includes(color)?4:
      ['die','gold','red'].includes(color)?5:6;
    const item={color,kind,vao:this.buffers.get(m).vao,v,t};cached.set(m,item);return item
  });
  for(let [key,rec] of Object.entries(modelPack.models))this.models[key]=upload(key,rec);
  for(let [key,rec] of Object.entries(modelPack.levels))this.low[key]=upload(key,rec);
  g.bindVertexArray(null);
  this.tex=(n,data)=>{
   let t=texture(g,n,n);g.texSubImage2D(g.TEXTURE_2D,0,0,0,n,n,g.RGBA,g.UNSIGNED_BYTE,data);
   for(let p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,p,g.LINEAR);
   return t;
  };
  this.material=this.tex(128,bakeStudio());
  let seed=431;this.fibers=this.tex(256,Uint8Array.from({length:256*256*4},()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>24)));
  for(let p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,p,g.REPEAT);
  this.veneer=bakeOak(g,this.fibers);
  this.S=2048;this.shadow=this.target(this.S,this.S,true);
  this.viewLight=axes(-2.235,.939);
  const locate=p=>{
   g.useProgram(p);const u={program:p};
   for(const key of ['model','pos','paint','highlight','view','focus','lens','shadowPass','lightBasis','capture','shade','fibers','veneer'])
    u[key]=g.getUniformLocation(p,key);
   g.uniformMatrix3fv(u.lightBasis,false,this.viewLight);
   g.uniform1i(u.capture,0);g.uniform1i(u.shade,1);g.uniform1i(u.fibers,2);g.uniform1i(u.veneer,3);
   return u
  };
  this.u=locate(this.meshProgram);this.field=locate(this.boardProgram);this.sun=locate(this.sunProgram);this.wood=locate(program(g,oakVertexHG,oakFragmentHG));
  this.walnut=locate(program(g,oakVertexHG,eveningHG));
  this.wideLight=this.viewLight.map((v,i)=>i%3===2?v:v*.69);this.mail=false;
  g.useProgram(this.layerProgram);g.uniform1i(this.f.image,0);g.uniform1i(this.f.dist,1);
  this.col={};for(let [c,h] of Object.entries(modelPack.palette))this.col[c]=color3(h);
  this.resize()
 }
 // @HG_BIND
 target(w,h,light=false){
  const g=this.gl,T=g.TEXTURE_2D,F=g.FRAMEBUFFER,fbo=g.createFramebuffer();
  g.bindFramebuffer(F,fbo);
  let color=null;
  if(!light){
   color=texture(g,w,h);
   for(let p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(T,p,g.LINEAR);
   g.framebufferTexture2D(F,g.COLOR_ATTACHMENT0,T,color,0);
  }else{g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)}
  const depth=g.createTexture();g.bindTexture(T,depth);g.texStorage2D(T,1,g.DEPTH_COMPONENT24,w,h);
  for(let p of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(T,p,light?g.LINEAR:g.NEAREST);
  for(let p of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,p,g.CLAMP_TO_EDGE);
  if(light){g.texParameteri(T,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(T,g.TEXTURE_COMPARE_FUNC,g.LEQUAL)}
  g.framebufferTexture2D(F,g.DEPTH_ATTACHMENT,T,depth,0);
  if(g.checkFramebufferStatus(F)!==g.FRAMEBUFFER_COMPLETE)throw Error('Depth target failed');
  g.bindFramebuffer(F,null);return {fbo,color,depth,w,h}
 }
 resize(){
  const g=this.gl,c=this.canvas,s=Math.min(window.devicePixelRatio||1,1.6,1920/innerWidth,1200/innerHeight);
  const w=Math.round(innerWidth*s),h=Math.round(innerHeight*s);
  if(this.screen&&w===c.width&&h===c.height)return;
  const t=this.screen;if(t){g.deleteTexture(t.color);g.deleteTexture(t.depth);g.deleteFramebuffer(t.fbo)}
  c.width=w;c.height=h;this.screen=this.target(w,h);this.ratio=w/h
 }
 begin(camera){
  if(this.mail!==!!camera.mail){
   this.mail=!!camera.mail;this.shadowReady=false;
   const g=this.gl;
   for(const u of [this.field,this.sun,this.walnut]){
    g.useProgram(u.program);g.uniformMatrix3fv(u.lightBasis,false,this.mail?this.wideLight:this.viewLight)
   }
  }
  this.resize();this.cw=innerWidth;this.ch=innerHeight;
  const {a,b,x,y,z,span,persp=0}=camera;
  this.basis=axes(a,b);this.focus=[x,y,z];this.lens=[2/(this.ratio*span),2/span,persp,0];
  this.camera=camera;this.list.length=0;this.stats.draws=0;this.stats.triangles=0;this.stats.culled=0
 }
 project(x,y,z){
  const m=this.basis,l=this.lens;x-=this.focus[0];y-=this.focus[1];z-=this.focus[2];
  const depth=m[2]*x+m[5]*y+m[8]*z;
  const w=1-depth*l[2];
  return [(.5+.5*(m[0]*x+m[3]*y+m[6]*z)*l[0]/w)*this.cw,(.5-.5*(m[1]*x+m[4]*y+m[7]*z)*l[1]/w)*this.ch,depth]
 }
 submit(name,x,y,z,a=0,s=1,paint=null,tilt=0,roll=0,flash=0,noShadow=false){
  if(!this.models[name])throw Error('Unknown casting '+name);
  const i=this.list.length;
  const o=this.pool[i]??(this.pool[i]={matrix:new Float32Array(9)});
  if(o.a!==a||o.s!==s||o.tilt!==tilt||o.roll!==roll){
   transform(a,s,tilt,roll,o.matrix);o.a=a;o.s=s;o.tilt=tilt;o.roll=roll
  }
  o.name=name;o.x=x;o.y=y;o.z=z;o.paint=paint;o.flash=flash;o.noShadow=noShadow;o.code=8;
  this.list.push(o)
 }
 bind(unit,tex){const g=this.gl;g.activeTexture(g.TEXTURE0+unit);g.bindTexture(g.TEXTURE_2D,tex)}
 classify(){
  if(this.lens[2]||this.list.length*8>this.codes.length)return;
  const a=this.runs,u=this.codes,m=this.basis;
  for(let i=0,k=0;i<this.list.length;i++,k+=8){
   const o=this.list[i];
   a[k]=o.x;a[k+1]=o.y;a[k+2]=o.z;a[k+3]=this.radius[o.name]*o.s;
   a[k+4]=o.s;u[k+6]=this.level[o.name]||0
  }
  this.stats.culled=this.list.length-Bridge.classify(this.list.length,m[0],m[3],m[1],m[4],m[7],...this.focus,1/this.lens[0],1/this.lens[1],this.screen.h/this.camera.span);
  for(let i=0;i<this.list.length;i++){
   const o=this.list[i];o.code=u[i*8+7];if(this.low[o.name]&&o.code&8)this.level[o.name]=o.code&1
  }
 }
 pass(target,light){
  const g=this.gl;let u=light?this.sun:this.lens[2]?this.u:this.field;
  g.bindFramebuffer(g.FRAMEBUFFER,target.fbo);
  g.viewport(0,0,target.w,target.h);if(this.mail)g.clearColor(.069,.106,.135,1);else g.clearColor(.43,.29,.16,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
  g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
  g.disable(g.CULL_FACE);g.useProgram(u.program);
  this.bind(0,this.material);this.bind(1,light?null:this.shadow.depth);this.bind(2,this.fibers);this.bind(3,this.veneer);
  g.uniformMatrix3fv(u.view,false,this.basis);g.uniform3fv(u.focus,this.focus);
  g.uniform4fv(u.lens,this.lens);g.uniform1f(u.shadowPass,light?1:0);
  if(light){g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.2,1.4)}
  for(let idx=this.list.length-1;idx>=0;--idx){
   const {name,x,y,z,matrix,paint,flash,noShadow,code}=this.list[idx];
   if(light?noShadow:!(code&8))continue;
   // The desktop is the final opaque batch and remains at the origin.
   if(!light&&u===this.field&&(name==='oak'||name==='nightOak')&&idx===0&&x===0&&y===0&&z===0){
    u=this.mail?this.walnut:this.wood;g.useProgram(u.program);g.enable(g.CULL_FACE);
    g.uniformMatrix3fv(u.view,false,this.basis);g.uniform3fv(u.focus,this.focus);g.uniform4fv(u.lens,this.lens)
   }
   g.uniformMatrix3fv(u.model,false,matrix);g.uniform3f(u.pos,x,y,z);g.uniform1f(u.highlight,flash);
   for(let {color,vao,t,kind} of (((code&1)||light&&!this.lens[2])&&this.low[name]||this.models[name])){
    g.bindVertexArray(vao);
    if(!light){
     const c=name==='rook'&&color==='forest'?'35231b':paint?.[color]||paint?.all||color;
     const rgb=this.col[c]||(this.col[c]=color3(c));
     const k=noShadow?8:name==='rook'&&color==='forest'?6:kind;
     g.uniform4f(u.paint,rgb[0],rgb[1],rgb[2],k)
    }
    g.drawElements(g.TRIANGLES,t*3,g.UNSIGNED_SHORT,0);this.stats.draws++;this.stats.triangles+=t
   }
  }
  g.disable(g.CULL_FACE);g.disable(g.POLYGON_OFFSET_FILL);g.bindVertexArray(null)
 }
 end(macro=0,fade=0,dirty=true){
  let g=this.gl,f=this.f,full=this.screen,s=full;
  this.lastScale=s.h/full.h;this.classify();
  if(dirty||!this.shadowReady){this.pass(this.shadow,true);this.shadowReady=true}
  this.pass(s,false);g.bindFramebuffer(g.FRAMEBUFFER,null);g.disable(g.DEPTH_TEST);
  g.useProgram(this.layerProgram);this.bind(0,s.color);this.bind(1,s.depth);
  g.uniform1i(f.moving,this.lens[2]&&this.macroMotion?1:0);
  g.viewport(0,0,full.w,full.h);g.uniform2f(f.wh,full.w,full.h);g.uniform1f(f.macro,macro);g.uniform1f(f.fade,fade);g.uniform1f(f.ppm,full.h/this.camera.span);g.uniform1f(f.persp,this.lens[2]);
  g.drawArrays(g.TRIANGLES,0,3)
 }
}
