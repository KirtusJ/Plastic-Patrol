// Live contact sounds vary with the surface, distance and type of order.
const fieldSound={
 ctx:null,enabled:true,score:null,music:true,active:false,
 init(){
  if(this.ctx||!this.enabled)return;
  try{
   this.ctx=new AudioContext();
   this.bus=this.ctx.createGain();this.bus.gain.value=.35;this.bus.connect(this.ctx.destination);
   const ctx=this.ctx,b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),a=b.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;this.white=b;
   this.score=new Audio('data:audio/mpeg;base64,@@SCORE@@');this.score.loop=true;this.score.volume=.48
  }catch(e){}
 },
 sync(){
  if(!this.ctx)return;
  this.bus.gain.value=this.enabled?.35:0;
  if(this.music&&this.active&&this.enabled&&!document.hidden)this.score?.play().catch(()=>{});
  else this.score?.pause();
 },
 tone(hz,end,len,amount,type='sine',wait=0){
  if(!this.ctx||!this.enabled)return;
  const c=this.ctx,t=c.currentTime+wait,node=c.createOscillator(),g=c.createGain();
  node.type=type;node.frequency.setValueAtTime(hz,t);node.frequency.exponentialRampToValueAtTime(end,t+len);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(amount,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+len);
  node.connect(g);g.connect(this.bus);node.start(t);node.stop(t+len+.02)
 },
 noise(hz,end,len,amount,wait=0,Q=.88){
  if(!this.ctx||!this.enabled)return;
  const c=this.ctx,t=c.currentTime+wait,source=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();
  source.buffer=this.white;f.type='bandpass';f.Q.value=Q;f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+len);
  g.gain.setValueAtTime(amount,t);g.gain.exponentialRampToValueAtTime(.001,t+len);
  source.connect(f);f.connect(g);g.connect(this.bus);source.start(t,Math.random()*.16);source.stop(t+len+.02)
 },
 fx(what,surface=0){
  if(!this.enabled)return;
  let n=1+Math.random()*.19;
  if(what==='step'||what==='click'){
   let freq=(surface>.2?515:763)*n;
   this.noise(3980*n,890,.06,.23);this.tone(freq,freq*.57,.053,.11,'triangle');
   this.tone(freq*2.1,freq*1.85,.033,.054,'sine',.005);
   if(what==='step')this.noise(1280,141,.088,.17,.023)
  }else if(what==='fire'){
   for(let t of [0,.084]){this.noise(4650,160,.146,.58,t);this.tone(289,62,.104,.33,'triangle',t)}
   this.noise(1044,211,.31,.095,.142)
  }else if(what==='whistle'){
   this.noise(2460,699,.43,.14);
   for(let hz of [725,886]){this.tone(hz*.94,hz,.38,.069,'sine');this.tone(hz,hz*.98,.163,.054,'sine',.387)}
  }else if(what==='rail'){
   this.noise(1634,179,.068,.136);this.tone(264,104,.081,.08,'triangle');this.noise(3011,388,.067,.084,.048)
  }else if(what==='lock'){
   for(let d of [0,.21,.42]){this.noise(3620,420,.055,.19,d);this.tone(1179,1360,.125,.103,'triangle',d)}
  }else if(what==='launch'){
   this.tone(186,52,.195,.39);this.noise(322,2590,.53,.67);this.noise(4670,411,.39,.39,.14)
  }else if(what==='heavy'){
   this.noise(5360,122,.43,.72);this.tone(206,32,.41,.54);this.noise(473,52,.6,.45,.044)
  }else if(what==='fall'){
   this.noise(2040,391,.127,.42);this.tone(335,94,.11,.15,'triangle');this.noise(3188,1211,.06,.25,.082)
  }else if(what==='radio'){
   this.noise(2500,1350,.275,.136);
   this.tone(1158,1160,.085,.092,'sine',.045);this.tone(960,972,.12,.072,'sine',.158)
  }else if(what==='heal'){
   this.tone(795,1092,.23,.117);this.tone(1210,1384,.21,.092,'sine',.106)
  }
 }
};
