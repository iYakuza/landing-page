(() => {
  'use strict';
  const canvas=document.getElementById('fibre-canvas'),stage=document.getElementById('stage'),progress=document.getElementById('progress-fill');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const storyPoints=[[0,3.2],[2.5,5.7],[3,7],[10.5,14.5],[11.1,15.7],[18,22.6]];
  const storyTime=s=>{for(let i=0;i<storyPoints.length-1;i++){const a=storyPoints[i],b=storyPoints[i+1];if(s<=b[0])return mix(a[1],b[1],clamp((s-a[0])/(b[0]-a[0])));}return 22.6;};
  const tracks={camera:[[3.2,0],[3.6,.5],[4,2.4],[4.4,3.2],[5.4,3.5]]};
  const monotone=(points,t)=>{
    if(t<=points[0][0])return points[0][1];if(t>=points[points.length-1][0])return points[points.length-1][1];
    const n=points.length,delta=[],m=[];for(let i=0;i<n-1;i++)delta[i]=(points[i+1][1]-points[i][1])/(points[i+1][0]-points[i][0]);
    m[0]=delta[0];m[n-1]=delta[n-2];for(let i=1;i<n-1;i++)m[i]=delta[i-1]*delta[i]<=0?0:2/(1/delta[i-1]+1/delta[i]);
    let i=0;while(i<n-2&&t>points[i+1][0])i++;const [x0,y0]=points[i],[x1,y1]=points[i+1],h=x1-x0,u=(t-x0)/h;
    return (2*u**3-3*u*u+1)*y0+(u**3-2*u*u+u)*h*m[i]+(-2*u**3+3*u*u)*y1+(u**3-u*u)*h*m[i+1];
  };
  const introStart=performance.now();
  let gl=null,program=null,postProgram=null,blurProgram=null,targets=null,width=1,height=1,dpr=1,raf=0,last=performance.now(),smoothS=0,targetS=0,story=3.2,elapsed=0,platformScrambled=false,solutionScrambled=false;
  const vertexSource=`#version 300 es
  precision highp float;
  uniform vec2 uResolution;
  uniform float uTime,uStory,uReveal,uDolly;
  out float vGlow;out float vDepth;out float vSeed;out float vAlong;out float vAlpha;
  float rnd(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
  vec2 fanPoint(float t,float seed,float ang,float length,float spread,float droop,float wave){
    float bend=1.0-exp(-t*3.1),curl=sin(t*5.2+seed*8.0)*t*t*.12;
    float sway=sin(t*(1.8+rnd(seed+4.0)*1.8)+uTime*(.8+rnd(seed+2.0)*1.3)+seed*19.0)*wave*sin(t*3.14159265);
    return vec2(.96-t*length,.08+sin(ang)*spread*bend+curl+sway-droop*t*t);
  }
  vec2 positionAt(float t,float seed){
    float ang=(seed-.5)*2.1,len=2.0+rnd(seed+5.0)*.35;
    float push=smoothstep(3.2,4.6,uStory);vec2 fan=fanPoint(t,seed,ang,len,1.05,.05,mix(.12,.23,push));fan.y-=push*.25;
    vec2 brush=fanPoint(t,seed,ang,1.32,1.2,1.15,.16)+vec2(.34,-.03);
    vec2 beam=vec2(.64-t*(1.7+rnd(seed+7.0)*.5),.03+sin(ang)*(.08+.32*sin(t*3.14159265))+sin(t*4.0+seed*8.0)*.012);
    float a=seed*6.2831853,twist=mix(.6,2.75,t),radius=mix(1.0,1.35,abs(t-.5)*2.0),waist=1.0-abs(t-.5)*2.0;
    float hr=mix(.12,radius,1.0-pow(waist,.6));
    vec2 hourglass=vec2(cos(a+twist*t)*hr*.72,sin(a+twist*t)*hr*.9);
    vec2 tubeCenter=vec2(-.95+3.0*t,.28*sin(t*6.2831853*1.25)+.19*cos(t*6.2831853*2.0));
    vec2 tangent=normalize(vec2(3.0,1.5*cos(t*6.2831853*1.25)-2.4*sin(t*6.2831853*2.0))),normal=vec2(-tangent.y,tangent.x);
    vec2 tube=tubeCenter+normal*cos(a)*(.045+.008*sin(seed*22.0));
    vec2 iris=vec2(cos(a),sin(a))*(mix(.03,.94,t)*(0.86+rnd(seed+9.0)*.24));
    vec2 p=mix(brush,fan,1.0-smoothstep(4.55,5.9,uStory));
    p=mix(p,beam,smoothstep(8.95,10.4,uStory));p=mix(p,hourglass,smoothstep(12.0,14.5,uStory));
    p=mix(p,tube,smoothstep(15.7,16.4,uStory));p=mix(p,iris,smoothstep(18.55,20.2,uStory));
    if(uStory<4.6)p=fan;if(uStory>20.2)p=iris;return p;
  }
  void main(){
    float strand=float(gl_InstanceID),seed=rnd(strand+1.0);
    if(uStory>12.0&&uStory<15.7)seed=(strand+.5)/72.0;
    float t=float(gl_VertexID/2)/95.0,side=mod(float(gl_VertexID),2.0)*2.0-1.0;
    vec2 p=positionAt(t,seed),before=positionAt(max(0.0,t-.003),seed),after=positionAt(min(1.0,t+.003),seed);
    vec2 pixelTangent=normalize((after-before)*vec2(uResolution.x/uResolution.y,1.0));
    vec2 pixelNormal=vec2(-pixelTangent.y,pixelTangent.x);
    float widthPx=1.1+seed*1.7+abs(sin(seed*8.0+uTime*.3))*.6+uDolly*.0005;
    p+=pixelNormal*side*widthPx*vec2(2.0/uResolution.x,2.0/uResolution.y);
    float depth=(seed-.5)*1.4,dolly=uDolly*(1.0-smoothstep(5.4,8.0,uStory));p*=6.0/(6.0-depth-dolly*.9);
    float growth=clamp((clamp(uReveal)-t)/.055);
    vAlpha=smoothstep(0.0,1.0,growth)*smoothstep(0.0,.06,1.0-t);
    vGlow=.55+seed*1.1;vDepth=seed;vSeed=seed;vAlong=t;
    gl_Position=vec4(p,0.0,1.0);
  }`;
  const fragmentSource=`#version 300 es
  precision highp float;
  in float vGlow,vDepth,vSeed,vAlong,vAlpha;
  uniform float uTime,uStory;
  out vec4 outColor;
  void main(){
    float wave=.5+.5*sin(uTime*1.1+vSeed*17.0+vAlong*8.0);
    vec3 deep=vec3(.24,.105,.035),gold=vec3(.78,.48,.16),hot=vec3(1.0,.86,.61);
    vec3 c=mix(deep,gold,clamp(vAlong*.72+vSeed*.25,0.0,1.0));c=mix(c,hot,pow(wave,7.0)*.24);
    float core=exp(-pow((vSeed-.5)*3.1,2.0)),alpha=vAlpha*(.15+vGlow*.18)*(.45+core*.55);
    if(uStory>18.55)alpha*=1.0-smoothstep(20.0,22.6,uStory)*.25;outColor=vec4(c*alpha,alpha);
  }`;
  const quadVertex=`#version 300 es
  precision highp float;out vec2 vUv;
  void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.0-1.0,0.0,1.0);}`;
  const compositeFragment=`#version 300 es
  precision highp float;in vec2 vUv;out vec4 outColor;uniform sampler2D uSharp,uBlurQ,uBlurE;
  void main(){vec3 c=texture(uSharp,vUv).rgb+texture(uBlurQ,vUv).rgb*.26+texture(uBlurE,vUv).rgb*.34;
  c=vec3(.004,.002,.001)+(vec3(1.0)-exp(-c*.95));outColor=vec4(c,1.0);}`;
  const blurFragment=`#version 300 es
  precision highp float;in vec2 vUv;out vec4 outColor;uniform sampler2D uSource;uniform vec2 uTexel,uDirection;
  void main(){vec4 c=texture(uSource,vUv)*.227027;c+=texture(uSource,vUv+uDirection*uTexel*1.384615)*.316216;
  c+=texture(uSource,vUv-uDirection*uTexel*1.384615)*.316216;c+=texture(uSource,vUv+uDirection*uTexel*3.230769)*.070270;
  c+=texture(uSource,vUv-uDirection*uTexel*3.230769)*.070270;outColor=c;}`;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  function programFor(v,f){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
  function target(w,h,floatOK){
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,floatOK?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,floatOK?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
    const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Fibre framebuffer unavailable');return {texture,fb,w,h};
  }
  function setup(){
    gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'});if(!gl){stage.classList.add('no-webgl');return false;}
    const floatOK=Boolean(gl.getExtension('EXT_color_buffer_float')&&gl.getExtension('OES_texture_float_linear'));program=programFor(vertexSource,fragmentSource);
    postProgram=programFor(quadVertex,compositeFragment);blurProgram=programFor(quadVertex,blurFragment);
    targets={full:target(width,height,floatOK),qA:target(Math.max(1,width>>2),Math.max(1,height>>2),floatOK),qB:target(Math.max(1,width>>2),Math.max(1,height>>2),floatOK),eA:target(Math.max(1,width>>3),Math.max(1,height>>3),floatOK),eB:target(Math.max(1,width>>3),Math.max(1,height>>3),floatOK)};
    gl.bindVertexArray(gl.createVertexArray());return true;
  }
  function drawBlur(source,dest,dx,dy){
    gl.bindFramebuffer(gl.FRAMEBUFFER,dest.fb);gl.viewport(0,0,dest.w,dest.h);gl.useProgram(blurProgram);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,source.texture);
    gl.uniform1i(gl.getUniformLocation(blurProgram,'uSource'),0);gl.uniform2f(gl.getUniformLocation(blurProgram,'uTexel'),1/source.w,1/source.h);
    gl.uniform2f(gl.getUniformLocation(blurProgram,'uDirection'),dx,dy);gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function draw(){
    if(!gl||!targets)return;
    const t=story,reveal=reduce.matches?1:clamp((performance.now()-introStart)/2100);
    const count=t<4.6?300:t<9?460:t<12?250:t<15.7?72:t<18.55?180:720,dolly=monotone(tracks.camera,t),full=targets.full;
    gl.bindFramebuffer(gl.FRAMEBUFFER,full.fb);gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program,'uResolution'),width,height);gl.uniform1f(gl.getUniformLocation(program,'uTime'),elapsed);
    gl.uniform1f(gl.getUniformLocation(program,'uStory'),t);gl.uniform1f(gl.getUniformLocation(program,'uReveal'),reveal);gl.uniform1f(gl.getUniformLocation(program,'uDolly'),dolly);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,192,count);gl.disable(gl.BLEND);
    drawBlur(full,targets.qA,1,0);drawBlur(targets.qA,targets.qB,0,1);
    drawBlur(full,targets.eA,1,0);drawBlur(targets.eA,targets.eB,0,1);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,width,height);gl.useProgram(postProgram);
    [full,targets.qB,targets.eB].forEach((item,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,item.texture);gl.uniform1i(gl.getUniformLocation(postProgram,['uSharp','uBlurQ','uBlurE'][i]),i);});
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function resize(){
    dpr=Math.min(1.6,window.devicePixelRatio||1);width=Math.max(1,Math.floor(innerWidth*dpr));height=Math.max(1,Math.floor(innerHeight*dpr));canvas.width=width;canvas.height=height;
    if(gl){if(targets)Object.values(targets).forEach(item=>{gl.deleteFramebuffer(item.fb);gl.deleteTexture(item.texture);});targets=null;
      try{const ext=Boolean(gl.getExtension('EXT_color_buffer_float'));targets={full:target(width,height,ext),qA:target(Math.max(1,width>>2),Math.max(1,height>>2),ext),qB:target(Math.max(1,width>>2),Math.max(1,height>>2),ext),eA:target(Math.max(1,width>>3),Math.max(1,height>>3),ext),eB:target(Math.max(1,width>>3),Math.max(1,height>>3),ext)};}
      catch(e){console.warn('[Ambrel Grid] Bloom targets unavailable.',e);stage.classList.add('no-webgl');}
    }
  }
  function updateCopy(el,opacity,y){el.style.opacity=opacity.toFixed(3);el.style.transform='translate3d(0,'+y.toFixed(1)+'px,0)';el.style.pointerEvents=opacity>.15?'auto':'none';}
  function updateDOM(t,s){
    updateCopy(document.querySelector('.hero-copy'),1-smooth(3.6,3.98,t),(0-smooth(3.6,3.98,t)*innerHeight*.75));
    updateCopy(document.querySelector('.platform-copy'),smooth(4.72,5.15,t)*(1-smooth(7,7.9,t)),mix(24,-20,smooth(7,7.9,t)));
    updateCopy(document.querySelector('.solution-copy'),smooth(13.8,14.3,t)*(1-smooth(15.75,16.45,t)),mix(20,-25,smooth(15.75,16.45,t)));
    const dashboard=document.querySelector('.dashboard-wrap'),d=smooth(19.3,22.6,t);
    dashboard.style.opacity=d.toFixed(3);dashboard.style.transform='translate(-50%,'+mix(62,0,d)+'%)';dashboard.style.pointerEvents=d>.5?'auto':'none';
    dashboard.querySelector('.dashboard-card').style.transform='rotateX('+mix(48,0,d)+'deg)';
    document.querySelector('.scroll-hint').style.opacity=(1-smooth(18.4,19.1,t)).toFixed(3);stage.style.setProperty('--bokeh-opacity',(1-smooth(3.3,4.6,t)).toFixed(3));progress.style.width=(s/18*100).toFixed(2)+'%';
    if(t>=4.8&&!platformScrambled&&!reduce.matches){platformScrambled=true;animateScramble(document.getElementById('platform-title'));}
    if(t>=14&&!solutionScrambled&&!reduce.matches){solutionScrambled=true;animateScramble(document.getElementById('solution-title'));}
  }
  function frame(now){
    const dt=Math.min(64,now-last);last=now;smoothS+=(targetS-smoothS)*(reduce.matches?1:1-Math.exp(-dt/150));
    story=storyTime(smoothS);elapsed=(now-introStart)/1000;updateDOM(story,smoothS);draw();
    if(!reduce.matches&&!document.hidden)raf=requestAnimationFrame(frame);else raf=0;
  }
  function animateScramble(el,delay=0){
    const original=el.textContent;el.setAttribute('aria-label',original);const chars='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789',start=performance.now()+delay,duration=700;
    const tick=now=>{const p=clamp((now-start)/duration);if(now<start){requestAnimationFrame(tick);return;}const resolved=Math.floor(original.length*p);
      el.textContent=Array.from(original).map((ch,i)=>i<resolved?ch:(ch===' '?' ':chars[Math.floor(Math.random()*chars.length)])).join('');
      if(p<1)requestAnimationFrame(tick);else el.textContent=original;};requestAnimationFrame(tick);
  }
  function toStory(t){
    let i=0;while(i<storyPoints.length-2&&t>storyPoints[i+1][1])i++;
    const a=storyPoints[i],b=storyPoints[i+1],s=a[0]+(t-a[1])/(b[1]-a[1])*(b[0]-a[0]);
    window.scrollTo({top:clamp(s,0,18)*.22*innerHeight,behavior:reduce.matches?'auto':'smooth'});
  }
  document.querySelectorAll('[data-story]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();toStory(Number(link.dataset.story));}));
  window.addEventListener('scroll',()=>{targetS=clamp(scrollY/(.22*innerHeight),0,18);if(reduce.matches){smoothS=targetS;story=storyTime(smoothS);updateDOM(story,smoothS);draw();}},{passive:true});
  window.addEventListener('resize',()=>{resize();targetS=clamp(scrollY/(.22*innerHeight),0,18);if(reduce.matches){smoothS=targetS;story=storyTime(smoothS);updateDOM(story,smoothS);draw();}},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0;}else if(!document.hidden&&!reduce.matches&&!raf){last=performance.now();raf=requestAnimationFrame(frame);}});
  reduce.addEventListener?.('change',()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=performance.now();if(reduce.matches){targetS=smoothS;story=storyTime(smoothS);frame(performance.now());}else raf=requestAnimationFrame(frame);});
  try{resize();if(!setup())stage.classList.add('no-webgl');}catch(error){console.error('[Ambrel Grid] WebGL initialisation failed.',error);stage.classList.add('no-webgl');}
  if(!reduce.matches)animateScramble(document.getElementById('hero-title'),130);
  targetS=clamp(scrollY/(.22*innerHeight),0,18);frame(performance.now());
})();