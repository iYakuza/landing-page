(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const canvas=$("sky"),layer=$("node-layer"),accessible=$("accessible-destinations");
  const title=$("destination-title"),description=$("destination-description"),panel=$("destination"),travel=$("travel-link");
  const counter=$("page-count"),coords=$("coordinate-readout"),fallback=$("fallback");
  const patternSelect=$("constellation-select"),tourButton=$("tour-view");
  const BASE="/landing-page/",reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  tourButton.disabled=reduce.matches;
  if(reduce.matches)tourButton.title="Camera tour disabled while reduced motion is enabled.";
  const META={
    "index.html":["HOME","THE ORIGIN NODE","The point where the Green Dream universe begins."],
    "presentation":["PRESENTATION","THE EXPERIENCE","A guided passage through the Green Dream world."],
    "cv":["CV","PERSONNEL FILE","The human perspective behind the project."],
    "green-dream":["GREEN DREAM","EXPLORATION ZONE","The ideas, identity and living system."],
    "human-archive":["HUMAN ARCHIVE","PERSONAL RECORDS","Fragments, memories and records preserved."],
    "signals":["THE CIRCLE","COMMUNITY CHANNEL","A place for voices to meet."],
    "transmissions":["TRANSMISSIONS","SIGNAL ARCHIVE","Messages sent through the evolving story."],
    "transmissions/the-awakening":["THE AWAKENING","MOVEMENT 01","The first movement of the journey."],
    "transmissions/the-descent":["THE DESCENT","MOVEMENT 02","A deeper passage into the unknown."],
    "transmissions/the-reconnection":["THE RECONNECTION","MOVEMENT 03","Finding the thread that leads back."],
    "transmissions/the-transformation":["THE TRANSFORMATION","MOVEMENT 04","The moment when the old form changes."],
    "transmissions/the-return":["THE RETURN","MOVEMENT 05","The path that brings the journey home."],
    "secure-your-soul":["SECURE YOUR SOUL","RESTRICTED PROGRAM","A protected layer beneath the surface."]
  };
  const SHAPES={
    ursa:{points:[[-6,1.3],[-4.2,2.1],[-2.2,2.4],[0,1.9],[2.1,1.8],[3.8,.4],[2.8,-1.7],[-.2,-2.6]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,3]]},
    scorpius:{points:[[-5.7,3.3],[-3.9,2.4],[-2,1.5],[.1,.4],[2,-1],[3.3,-2.8],[2.3,-4.6],[.1,-5]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7]]},
    heart:{points:[[0,3.8],[-2.2,5.3],[-4.6,4.1],[-5,1.5],[-3.1,-1.1],[0,-4],[3.1,-1.1],[5,1.5]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]},
    dream:{points:[[-4.6,0],[-3.1,3.2],[0,4.6],[3.2,3.2],[4.6,0],[3.2,-3.2],[0,-4.6],[-3.2,-3.2]],edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0],[0,4],[2,6]]}
  };
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
  const norm=v=>{const l=Math.hypot(...v)||1;return v.map(n=>n/l);};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const VERT='attribute vec3 aPosition;attribute float aSize;attribute float aTint;attribute float aSelected;uniform mat4 uVP;uniform float uPixelRatio;varying float vTint;varying float vSelected;void main(){vec4 p=uVP*vec4(aPosition,1.0);gl_Position=p;gl_PointSize=clamp(aSize*uPixelRatio*(18.0/max(2.0,p.w)),2.0,30.0);vTint=aTint;vSelected=aSelected;}';
  const FRAG='precision mediump float;uniform float uTime;varying float vTint;varying float vSelected;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5)discard;float core=exp(-d*d*170.0);float halo=exp(-d*d*25.0);float pulse=.92+.08*sin(uTime*1.1+vTint*8.0);vec3 c=mix(vec3(.78,.79,.60),vec3(.94,.94,.18),step(.5,vTint));c=mix(c,vec3(.937,.941,0.0),vSelected);gl_FragColor=vec4(c*(core*1.8+halo*.7)*pulse,(core+halo*.28)*pulse);}';
  const LINEVERT='attribute vec3 aPosition;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aPosition,1.0);}';
  const LINEFRAG='precision mediump float;uniform float uAlpha;void main(){gl_FragColor=vec4(.58,.59,.12,uAlpha);}';
  const QUADVERT='attribute vec2 aPosition;varying vec2 vUv;void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}';
  const BGFRAG='precision mediump float;uniform float uTime;varying vec2 vUv;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 uv=vUv;float n=noise(uv*5.0+uTime*.012)*.55+noise(uv*11.0-uTime*.008)*.25;float cloud=smoothstep(.48,.92,n);vec3 base=vec3(.006,.007,.003);vec3 nebula=mix(vec3(.035,.038,.006),vec3(.11,.105,.012),cloud)*smoothstep(.15,.85,n);float vignette=1.0-smoothstep(.25,1.0,length((uv-.5)*vec2(1.0,.8)));gl_FragColor=vec4(base+nebula*vignette*.75,1.0);}';
  let pages=[],nodes=[],selected=-1,gl=null,starProgram=null,lineProgram=null,bgProgram=null;
  let starBuffer=null,strongBuffer=null,weakBuffer=null,journeyBuffer=null,quadBuffer=null,starCount=0,journeyCount=0,glState=null,starData=null;
  let yaw=.35,pitch=-.12,distance=19,center=[0,0,0],drag=null,raf=0,last=0,flight=null,tour=null,tourWaitUntil=0;
  let currentPattern="ursa",positionsFrom=[],positionsTo=[],patternStarted=0,patternDuration=0;

  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  function makeProgram(v,f){const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
  function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),nf=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]);}
  function multiply(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
  function cameraMatrix(){const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),eye=[center[0]+distance*cp*sy,center[1]+distance*sp,center[2]+distance*cp*cy];const z=norm([eye[0]-center[0],eye[1]-center[1],eye[2]-center[2]]),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
  function project(p,m,w,h){const x=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],q=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];if(q<=.1)return null;return{x:(x/q*.5+.5)*w,y:(1-(y/q*.5+.5))*h,z:q};}
  function routeConfig(){return Array.isArray(window.VAH_PUBLIC_ROUTE_CONFIG)?window.VAH_PUBLIC_ROUTE_CONFIG:[];}
  function renderNodes(){
    layer.replaceChildren();accessible.replaceChildren();
    let journeyStep=0;
    nodes=pages.map((p,i)=>{
      const b=document.createElement("button");b.type="button";b.className="star-node "+(p.group==="child"?"is-child":"is-main");
      const core=document.createElement("span");core.className="star-core";core.setAttribute("aria-hidden","true");
      const label=document.createElement("span");label.className="star-label";label.textContent=p.title;
      b.append(core);
      if(p.group==="main"){
        const step=document.createElement("span");step.className="star-step";step.textContent=String(++journeyStep).padStart(2,"0");b.append(step);
        b.setAttribute("aria-label","Journey stop "+journeyStep+": "+p.title+" — "+p.subtitle);
      }else b.setAttribute("aria-label",p.title+" — "+p.subtitle);
      b.append(label);b.addEventListener("click",()=>select(i));layer.appendChild(b);
      const a=document.createElement("a");a.href=p.href;a.textContent=p.title+" — "+p.subtitle;accessible.appendChild(a);return b;
    });
    counter.textContent=String(pages.length).padStart(2,"0")+" DESTINATIONS / "+String(pages.filter(p=>p.group==="main").length).padStart(2,"0")+" MAIN NODES";
  }
  function computePositions(pattern){
    const shape=SHAPES[pattern]||SHAPES.ursa,main=pages.filter(p=>p.group==="main"),hub=main.find(p=>p.key==="transmissions")||main[0],map=new Map();
    main.forEach((p,i)=>{const xy=shape.points[i%shape.points.length];map.set(p,[xy[0],xy[1],Math.sin(i*1.61)*.75]);});
    const origin=map.get(hub)||[0,0,0];
    pages.filter(p=>p.group==="child").forEach((p,i)=>{const a=-.82+i*.41,r=2.25+i*.12;map.set(p,[origin[0]+Math.cos(a)*r,origin[1]+Math.sin(a)*r,origin[2]+(i-2)*.24]);});
    return pages.map(p=>map.get(p)||[0,0,0]);
  }
  function makeLines(){
    const main=pages.filter(p=>p.group==="main"),hub=main.find(p=>p.key==="transmissions")||main[0],strong=[],weak=[];
    for(let i=0;i<main.length-1;i++)strong.push(...main[i].position,...main[i+1].position);
    pages.filter(p=>p.group==="child").forEach(p=>weak.push(...hub.position,...p.position));
    return{strong:new Float32Array(strong),weak:new Float32Array(weak)};
  }
  function syncBuffers(){
    const stars=[];pages.forEach((p,i)=>stars.push(...p.position,p.group==="child"?4.2:(i===0?8:6.4),i%3===0?1:0,i===selected?1:0));
    starData=new Float32Array(stars);gl.bindBuffer(gl.ARRAY_BUFFER,starBuffer);gl.bufferData(gl.ARRAY_BUFFER,starData,gl.DYNAMIC_DRAW);
    const lines=makeLines();gl.bindBuffer(gl.ARRAY_BUFFER,strongBuffer);gl.bufferData(gl.ARRAY_BUFFER,lines.strong,gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,weakBuffer);gl.bufferData(gl.ARRAY_BUFFER,lines.weak,gl.DYNAMIC_DRAW);starCount=pages.length;
  }
  function initGL(){
    gl=canvas.getContext("webgl",{alpha:false,antialias:true,powerPreference:"high-performance"});if(!gl)throw Error("WebGL unavailable");
    starProgram=makeProgram(VERT,FRAG);lineProgram=makeProgram(LINEVERT,LINEFRAG);bgProgram=makeProgram(QUADVERT,BGFRAG);
    starBuffer=gl.createBuffer();strongBuffer=gl.createBuffer();weakBuffer=gl.createBuffer();journeyBuffer=gl.createBuffer();quadBuffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    glState={bgPosition:gl.getAttribLocation(bgProgram,"aPosition"),linePosition:gl.getAttribLocation(lineProgram,"aPosition"),starPosition:gl.getAttribLocation(starProgram,"aPosition"),starSize:gl.getAttribLocation(starProgram,"aSize"),starTint:gl.getAttribLocation(starProgram,"aTint"),starSelected:gl.getAttribLocation(starProgram,"aSelected")};
  }
  function resize(){const dpr=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);if(gl)gl.viewport(0,0,canvas.width,canvas.height);}
  function drawBackground(t){gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(bgProgram);gl.bindBuffer(gl.ARRAY_BUFFER,quadBuffer);gl.enableVertexAttribArray(glState.bgPosition);gl.vertexAttribPointer(glState.bgPosition,2,gl.FLOAT,false,0,0);gl.uniform1f(gl.getUniformLocation(bgProgram,"uTime"),t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
  function drawLines(buffer,vertexCount,vp,alpha){gl.useProgram(lineProgram);gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,"uVP"),false,vp);gl.uniform1f(gl.getUniformLocation(lineProgram,"uAlpha"),alpha);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(glState.linePosition);gl.vertexAttribPointer(glState.linePosition,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.LINES,0,vertexCount);}
  function drawJourney(t,vp){
    const main=pages.filter(p=>p.group==="main"),segments=main.length-1;if(segments<1)return;
    const progress=(t*.32)%segments,data=[];
    for(let trail=3;trail>=0;trail--){
      const at=progress-trail*.075;if(at<0)continue;
      const edge=Math.min(Math.floor(at),segments-1),fraction=clamp(at-edge,0,1),a=main[edge].position,b=main[edge+1].position;
      const point=a.map((v,i)=>mix(v,b[i],fraction));
      data.push(...point,trail===0?12:Math.max(3.5,8-trail*1.4),0,trail===0?1:.78);
    }
    journeyCount=data.length/6;gl.bindBuffer(gl.ARRAY_BUFFER,journeyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
    if(!journeyCount)return;
    gl.useProgram(starProgram);gl.uniformMatrix4fv(gl.getUniformLocation(starProgram,"uVP"),false,vp);
    gl.uniform1f(gl.getUniformLocation(starProgram,"uPixelRatio"),Math.min(devicePixelRatio||1,2));gl.uniform1f(gl.getUniformLocation(starProgram,"uTime"),t);
    gl.bindBuffer(gl.ARRAY_BUFFER,journeyBuffer);
    gl.enableVertexAttribArray(glState.starPosition);gl.vertexAttribPointer(glState.starPosition,3,gl.FLOAT,false,24,0);
    gl.enableVertexAttribArray(glState.starSize);gl.vertexAttribPointer(glState.starSize,1,gl.FLOAT,false,24,12);
    gl.enableVertexAttribArray(glState.starTint);gl.vertexAttribPointer(glState.starTint,1,gl.FLOAT,false,24,16);
    gl.enableVertexAttribArray(glState.starSelected);gl.vertexAttribPointer(glState.starSelected,1,gl.FLOAT,false,24,20);
    gl.drawArrays(gl.POINTS,0,journeyCount);
  }
  function cameraState(){return{yaw,pitch,distance,center:center.slice()};}
  function flyCamera(to,duration=1500,onDone=null){
    const end={yaw:to.yaw,pitch:to.pitch,distance:to.distance,center:to.center.slice()};
    if(reduce.matches||duration<=0){yaw=end.yaw;pitch=end.pitch;distance=end.distance;center=end.center;flight=null;onDone?.();return;}
    flight={from:cameraState(),to:end,start:performance.now(),duration,onDone};
  }
  function updateFlight(now){
    if(!flight)return;const f=flight,t=clamp((now-f.start)/f.duration,0,1),e=smooth(t);
    yaw=mix(f.from.yaw,f.to.yaw,e);pitch=mix(f.from.pitch,f.to.pitch,e);distance=mix(f.from.distance,f.to.distance,e);center=f.from.center.map((v,i)=>mix(v,f.to.center[i],e));
    if(t>=1){flight=null;f.onDone?.();}
  }
  function updatePositions(now){
    if(!patternDuration)return;const t=clamp((now-patternStarted)/patternDuration,0,1),e=smooth(t);
    pages.forEach((p,i)=>p.position=positionsFrom[i].map((v,j)=>mix(v,positionsTo[i][j],e)));if(t>=1)patternDuration=0;
  }
  function draw(now){
    if(!gl)return;const t=now*.001,w=canvas.width,h=canvas.height;
    updateFlight(now);updatePositions(now);syncBuffers();drawBackground(t);
    gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    const vp=multiply(perspective(Math.PI/3,w/Math.max(1,h),.1,120),cameraMatrix()),lines=makeLines();
    gl.depthMask(false);drawLines(strongBuffer,lines.strong.length/3,vp,.88);drawLines(weakBuffer,lines.weak.length/3,vp,.2);gl.depthMask(true);
    gl.useProgram(starProgram);gl.uniformMatrix4fv(gl.getUniformLocation(starProgram,"uVP"),false,vp);gl.uniform1f(gl.getUniformLocation(starProgram,"uPixelRatio"),Math.min(devicePixelRatio||1,2));gl.uniform1f(gl.getUniformLocation(starProgram,"uTime"),t);
    gl.bindBuffer(gl.ARRAY_BUFFER,starBuffer);gl.enableVertexAttribArray(glState.starPosition);gl.vertexAttribPointer(glState.starPosition,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(glState.starSize);gl.vertexAttribPointer(glState.starSize,1,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(glState.starTint);gl.vertexAttribPointer(glState.starTint,1,gl.FLOAT,false,24,16);gl.enableVertexAttribArray(glState.starSelected);gl.vertexAttribPointer(glState.starSelected,1,gl.FLOAT,false,24,20);gl.drawArrays(gl.POINTS,0,starCount);drawJourney(t,vp);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    pages.forEach((p,i)=>{const pt=project(p.position,vp,w,h),b=nodes[i];if(!pt||pt.z>70){b.classList.remove("is-visible");return;}b.classList.add("is-visible");b.style.left=(pt.x/w*100)+"%";b.style.top=(pt.y/h*100)+"%";b.classList.toggle("is-distant",pt.z>28);});
    const ra=((yaw%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/(Math.PI*2)*24;coords.textContent="RA "+String(Math.floor(ra)).padStart(2,"0")+"h "+String(Math.floor((ra%1)*60)).padStart(2,"0")+"m · DEC "+(pitch<0?"−":"+")+String(Math.round(Math.abs(pitch)*57.3)).padStart(2,"0")+"°";
    updateTour(now);if(!reduce.matches)raf=requestAnimationFrame(loop);
  }
  function loop(now){if(last&&now-last<16){raf=requestAnimationFrame(loop);return;}last=now;draw(now);}
  function focusPage(p,duration=1700,onDone=null){if(p)flyCamera({yaw:yaw+.42,pitch:.16,distance:8.2,center:p.position},duration,onDone);}
  function cancelTour(){tour=null;flight=null;tourButton.setAttribute("aria-pressed","false");tourButton.innerHTML='CINEMATIC TOUR <span>▶</span>';}
  function updateTour(now){
    if(!tour||flight||now<tourWaitUntil)return;tour.index++;
    if(tour.index>=tour.order.length){tour=null;tourButton.setAttribute("aria-pressed","false");tourButton.innerHTML='CINEMATIC TOUR <span>▶</span>';flyCamera({yaw:yaw+.65,pitch:-.12,distance:19,center:[0,0,0]},2200);return;}
    focusPage(tour.order[tour.index],1750,()=>{tourWaitUntil=performance.now()+950;});
  }
  function startTour(){const order=pages.filter(p=>p.group==="main");if(!order.length)return;tour={order,index:0};tourButton.setAttribute("aria-pressed","true");tourButton.innerHTML='STOP TOUR <span>■</span>';focusPage(order[0],1900,()=>{tourWaitUntil=performance.now()+1050;});}
  function select(i){
    selected=i;const p=pages[i];title.textContent=p.title;description.textContent=p.description;travel.href=p.href;travel.setAttribute("aria-disabled","false");panel.classList.add("is-active");
    nodes.forEach((n,j)=>{n.classList.toggle("is-selected",j===i);n.setAttribute("aria-pressed",String(j===i));});cancelTour();focusPage(p);if(reduce.matches)draw(performance.now());
  }
  function applyPattern(pattern,animate=true){
    currentPattern=pattern;positionsFrom=pages.map(p=>p.position.slice());positionsTo=computePositions(pattern);patternStarted=performance.now();patternDuration=animate&&!reduce.matches?2100:0;
    if(!patternDuration)pages.forEach((p,i)=>p.position=positionsTo[i].slice());
    cancelTour();flyCamera({yaw:yaw+1.12,pitch:-.16,distance:19,center:[0,0,0]},animate?2300:0);if(reduce.matches)draw(performance.now());
  }
  function resetView(){cancelTour();flyCamera({yaw:.35,pitch:-.12,distance:19,center:[0,0,0]},1800);if(reduce.matches)draw(performance.now());}
  function pick(event){let best=-1,score=Infinity;const rect=canvas.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top,vp=multiply(perspective(Math.PI/3,canvas.width/Math.max(1,canvas.height),.1,120),cameraMatrix());pages.forEach((p,i)=>{const q=project(p.position,vp,rect.width,rect.height);if(!q)return;const d=Math.hypot(q.x-x,q.y-y);if(d<score&&d<27){score=d;best=i;}});if(best>=0)select(best);}
  const activePointers=new Map();let pinchDistance=0;
  canvas.addEventListener("pointerdown",e=>{
    if(e.pointerType==="mouse"&&e.button!==0)return;
    cancelTour();canvas.setPointerCapture(e.pointerId);activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(activePointers.size===1)drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false};
    else if(activePointers.size===2){drag=null;const points=[...activePointers.values()];pinchDistance=Math.hypot(points[1].x-points[0].x,points[1].y-points[0].y);flight=null;}
  });
  canvas.addEventListener("pointermove",e=>{
    if(!activePointers.has(e.pointerId))return;activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(activePointers.size>=2){
      const points=[...activePointers.values()],nextDistance=Math.hypot(points[1].x-points[0].x,points[1].y-points[0].y);
      if(pinchDistance>0&&nextDistance>0){distance=clamp(distance*(pinchDistance/nextDistance),6,42);flight=null;}
      pinchDistance=nextDistance;if(reduce.matches)draw(performance.now());return;
    }
    if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;
    if(drag.moved){yaw-=dx*.006;pitch=clamp(pitch+dy*.005,-1.15,1.15);flight=null;}
    drag.lastX=e.clientX;drag.lastY=e.clientY;if(reduce.matches)draw(performance.now());
  });
  function releasePointer(e,allowPick){
    if(!activePointers.has(e.pointerId))return;
    if(allowPick&&activePointers.size===1&&drag?.id===e.pointerId&&!drag.moved)pick(e);
    activePointers.delete(e.pointerId);pinchDistance=0;
    if(activePointers.size===1){const [id,p]=[...activePointers.entries()][0];drag={id,x:p.x,y:p.y,lastX:p.x,lastY:p.y,moved:true};}
    else drag=null;
  }
  canvas.addEventListener("pointerup",e=>releasePointer(e,true));
  canvas.addEventListener("pointercancel",e=>releasePointer(e,false));
  canvas.addEventListener("wheel",e=>{e.preventDefault();cancelTour();distance=clamp(distance+e.deltaY*.012,6,42);flight=null;if(reduce.matches)draw(performance.now());},{passive:false});
  function zoomBy(factor){cancelTour();flyCamera({...cameraState(),distance:clamp(distance*factor,6,42)},260);}
  $("zoom-in").addEventListener("click",()=>zoomBy(.78));
  $("zoom-out").addEventListener("click",()=>zoomBy(1/.78));
  patternSelect.addEventListener("change",()=>applyPattern(patternSelect.value,true));
  tourButton.addEventListener("click",()=>{if(tour)cancelTour();else startTour();});
  $("reset-view").addEventListener("click",resetView);
  window.addEventListener("resize",()=>{resize();if(reduce.matches)draw(performance.now());},{passive:true});
  reduce.addEventListener("change",()=>{tourButton.disabled=reduce.matches;if(reduce.matches){cancelTour();if(raf)cancelAnimationFrame(raf);draw(performance.now());}else{last=0;raf=requestAnimationFrame(loop);}});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&raf)cancelAnimationFrame(raf);else if(!document.hidden&&!reduce.matches){last=0;raf=requestAnimationFrame(loop);}});
  async function loadPages(){
    const response=await fetch(BASE+"sitemap.xml",{cache:"no-cache"});if(!response.ok)throw Error("Sitemap unavailable");
    const xml=new DOMParser().parseFromString(await response.text(),"application/xml");if(xml.querySelector("parsererror"))throw Error("Invalid sitemap");
    const base=new URL(BASE,location.href),config=routeConfig(),byPath=new Map(config.map(item=>[new URL(item.href,location.href).pathname.replace(/\/+$/,"")||"/",item]));
    return [...xml.querySelectorAll("url > loc")].map(el=>{
      const url=new URL(el.textContent.trim());if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname))return null;
      const key=url.pathname.slice(base.pathname.length).replace(/\/+$/,"")||"index.html",meta=META[key]||[key.split("/").pop().replace(/-/g," ").toUpperCase(),"WEBSITE DESTINATION","Explore this part of the Green Dream universe."],cfg=byPath.get(url.pathname.replace(/\/+$/,"")||"/");
      return{href:url.href,key,title:meta[0],subtitle:cfg?.descriptor||meta[1],description:cfg?.context||meta[2],group:cfg?.group==="movement"?"child":"main",position:[0,0,0]};
    }).filter(Boolean);
  }
  function fallbackPages(){return Object.keys(META).map(key=>({href:BASE+(key==="index.html"?"":key+"/"),key,title:META[key][0],subtitle:META[key][1],description:META[key][2],group:key.startsWith("transmissions/")?"child":"main",position:[0,0,0]}));}
  function fallbackLayout(){pages.forEach((p,i)=>{nodes[i].classList.add("is-visible");nodes[i].style.left=(18+(i%4)*21)+"%";nodes[i].style.top=(30+Math.floor(i/4)*13)+"%";});}
  async function start(){
    try{
      try{pages=await loadPages();}catch(error){console.warn("[Green Dream Universe] Using bundled route fallback.",error);pages=fallbackPages();}
      if(!pages.length)pages=fallbackPages();renderNodes();positionsTo=computePositions(currentPattern);pages.forEach((p,i)=>p.position=positionsTo[i].slice());
      initGL();resize();syncBuffers();
      if(reduce.matches)draw(performance.now());else{distance=31;flyCamera({yaw:.35,pitch:-.12,distance:19,center:[0,0,0]},2800);raf=requestAnimationFrame(loop);}
    }catch(error){console.error("[Green Dream Universe]",error);fallback.hidden=false;if(!pages.length)pages=fallbackPages();renderNodes();fallbackLayout();counter.textContent="2D NAVIGATION / "+pages.length+" DESTINATIONS";}
  }
  start();
})();