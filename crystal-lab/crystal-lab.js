/* Clean-room Wobbling Lattice Sphere study for the isolated Crystal Lab. */
(() => {
  "use strict";
  if (window.__greenDreamCrystalLabStarted) return;
  window.__greenDreamCrystalLabStarted = true;

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "/landing-page/crystal-lab/crystal-lab.css";
  if (!document.querySelector('link[href*="crystal-lab.css"]')) document.head.appendChild(style);

  const TAU = Math.PI * 2;
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const norm = v => {
    const l = Math.hypot(v[0],v[1],v[2]) || 1;
    return [v[0]/l,v[1]/l,v[2]/l];
  };
  const qAxis = (axis, angle) => {
    const n = norm(axis), s = Math.sin(angle/2);
    return [n[0]*s,n[1]*s,n[2]*s,Math.cos(angle/2)];
  };
  const qMul = (a,b) => [
    a[3]*b[0] + a[0]*b[3] + a[1]*b[2] - a[2]*b[1],
    a[3]*b[1] - a[0]*b[2] + a[1]*b[3] + a[2]*b[0],
    a[3]*b[2] + a[0]*b[1] - a[1]*b[0] + a[2]*b[3],
    a[3]*b[3] - a[0]*b[0] - a[1]*b[1] - a[2]*b[2]
  ];
  const qRotate = (v,q) => {
    const u=[q[0],q[1],q[2]], s=q[3];
    const uv=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const uuv=[u[1]*uv[2]-u[2]*uv[1],u[2]*uv[0]-u[0]*uv[2],u[0]*uv[1]-u[1]*uv[0]];
    return [v[0]+2*(s*uv[0]+uuv[0]),v[1]+2*(s*uv[1]+uuv[1]),v[2]+2*(s*uv[2]+uuv[2])];
  };
  const cubeToSphere = (x,y,z) => [
    x*Math.sqrt(Math.max(0,1-y*y/2-z*z/2+y*y*z*z/3)),
    y*Math.sqrt(Math.max(0,1-z*z/2-x*x/2+z*z*x*x/3)),
    z*Math.sqrt(Math.max(0,1-x*x/2-y*y/2+x*x*y*y/3))
  ];

  function createLattice(divisions) {
    const points=[], pointIndex=new Map(), edges=new Map();
    const addPoint = p => {
      const key=p.map(v=>Math.round(v*100000)).join(":");
      if(pointIndex.has(key)) return pointIndex.get(key);
      const sphere=cubeToSphere(p[0],p[1],p[2]);
      const index=points.length;
      points.push({cube:p,sphere,angle:(Math.atan2(sphere[2],sphere[0])+TAU)%TAU});
      pointIndex.set(key,index);
      return index;
    };
    const addEdge = (a,b) => {
      if(a===b)return;
      const lo=Math.min(a,b),hi=Math.max(a,b);
      edges.set(lo+":"+hi,[lo,hi]);
    };

    for(const axis of [0,1,2]) {
      for(const sign of [-1,1]) {
        const grid=[];
        for(let i=0;i<=divisions;i++) {
          grid[i]=[];
          for(let j=0;j<=divisions;j++) {
            const p=[0,0,0];
            p[axis]=sign;
            p[(axis+1)%3]=-1+2*i/divisions;
            p[(axis+2)%3]=-1+2*j/divisions;
            grid[i][j]=addPoint(p);
          }
        }
        for(let i=0;i<=divisions;i++) {
          for(let j=0;j<=divisions;j++) {
            if(i<divisions)addEdge(grid[i][j],grid[i+1][j]);
            if(j<divisions)addEdge(grid[i][j],grid[i][j+1]);
          }
        }
      }
    }

    let seed=0x5EED2026;
    const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const particles=[];
    const count=54, golden=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<count;i++) {
      const y=1-2*(i+.5)/count;
      const r=Math.sqrt(Math.max(0,1-y*y));
      const a=i*golden;
      const jitter=(random()-.5)*.045;
      const direction=norm([Math.cos(a)*r+jitter,y,Math.sin(a)*r+jitter]);
      particles.push({direction,radius:1.04+random()*.23,size:.35+random()*.75,seed:random()});
    }

    const rim=[];
    for(let i=0;i<36;i++) {
      const a=TAU*i/36;
      rim.push([Math.cos(a)*1.015,Math.sin(a)*1.015,0]);
    }

    const model={points,edges:[...edges.values()],particles,rim};
    if(model.points.length < 50 || model.edges.length < 100 || model.edges.some(e=>e[0]===e[1]||!model.points[e[0]]||!model.points[e[1]])) {
      throw new Error("Crystal Lab lattice self-check failed.");
    }
    return model;
  }

  function mount(button) {
    if(!button || button.dataset.crystalLabReady==="true")return;
    const fallback=button.innerHTML;
    button.dataset.crystalLabReady="true";
    button.innerHTML='<canvas class="crystal-lab-canvas" aria-hidden="true"></canvas>';
    const canvas=button.querySelector("canvas");
    const ctx=canvas?.getContext("2d",{alpha:true,desynchronized:true});
    if(!ctx) { button.innerHTML=fallback; button.dataset.crystalLabReady="fallback"; return; }

    let model;
    try { model=createLattice(6); }
    catch(error) { console.error("[Crystal Lab]",error);button.innerHTML=fallback;button.dataset.crystalLabReady="fallback";return; }

    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion=reduced.matches;
    let width=112,height=112,dpr=1,visible=true,running=false,raf=0;
    let start=performance.now(),hover=0,targetHover=0;
    let dragQuat=[0,0,0,1],currentQuat=[0,0,0,1],activePointer=null,suppressClickUntil=0;
    const ripples=[];
    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      width=Math.max(1,rect.width||112);height=Math.max(1,rect.height||112);
      dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(reducedMotion)render(performance.now());
    };

    const project=(v,q,cx,cy,scale)=>{
      const p=qRotate(v,q);
      const perspective=2.55/(3.2-p[2]*.42);
      return {x:cx+p[0]*scale*perspective,y:cy-p[1]*scale*perspective,z:p[2],world:v};
    };

    function render(now) {
      if(!ctx)return;
      const elapsed=Math.max(0,now-start)/1000;
      const morphDuration=2.65;
      const morph=reducedMotion?1:clamp(elapsed/morphDuration);
      const sweep=morph*TAU;
      const t=elapsed;
      const yaw=reducedMotion?-.38:t*.17+Math.sin(t*.31)*.075;
      const pitch=reducedMotion?.34:.34+Math.sin(t*.43)*.055;
      const roll=reducedMotion?.08:Math.sin(t*.25)*.025;
      const idle=qMul(qAxis([0,0,1],roll),qMul(qAxis([1,0,0],pitch),qAxis([0,1,0],yaw)));
      currentQuat=qMul(dragQuat,idle);
      hover += (targetHover-hover)*.12;

      ctx.clearRect(0,0,width,height);
      ctx.save();
      const cx=width/2,cy=height/2;
      const baseScale=Math.min(width,height)*.355;
      const glow=ctx.createRadialGradient(cx,cy,baseScale*.05,cx,cy,baseScale*1.42);
      glow.addColorStop(0,"rgba(239,240,0,"+(0.075+hover*.035)+")");
      glow.addColorStop(.48,"rgba(239,240,0,"+(0.035+hover*.022)+")");
      glow.addColorStop(1,"rgba(239,240,0,0)");
      ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);

      // Quiet orbit bands provide a smoky, dimensional edge without adding a solid icon border.
      ctx.lineWidth=.55;
      for(let i=0;i<3;i++) {
        ctx.beginPath();
        ctx.ellipse(cx,cy,baseScale*(1.03+i*.105),baseScale*(.82+i*.11),-.18+i*.16,0,TAU);
        ctx.strokeStyle="rgba(239,240,0,"+(0.045-i*.009+hover*.018)+")";
        ctx.stroke();
      }

      const working=model.points.map(point=>{
        let sector=0;
        if(!reducedMotion && morph<1) {
          const relative=(point.angle+TAU*.18)%TAU;
          sector=smooth(0,.72,sweep-relative);
        } else sector=1;
        const blend=sector*sector*(3-2*sector);
        const v=[
          point.cube[0]*(1-blend)+point.sphere[0]*blend,
          point.cube[1]*(1-blend)+point.sphere[1]*blend,
          point.cube[2]*(1-blend)+point.sphere[2]*blend
        ];
        return project(v,currentQuat,cx,cy,baseScale);
      });

      const shellReveal=reducedMotion?1:smooth(.38,1.0,morph);
      const shellLimit=1.035+shellReveal*.26;
      const particleDraw=[];
      for(const particle of model.particles) {
        const reveal=smooth(particle.radius-.045,particle.radius+.045,shellLimit);
        if(reveal<=.015)continue;
        const p=project([
          particle.direction[0]*particle.radius,
          particle.direction[1]*particle.radius,
          particle.direction[2]*particle.radius
        ],currentQuat,cx,cy,baseScale);
        particleDraw.push({p,particle,reveal});
      }
      particleDraw.sort((a,b)=>a.p.z-b.p.z);
      for(const item of particleDraw) {
        const depth=clamp((item.p.z+1)/2);
        ctx.beginPath();
        ctx.arc(item.p.x,item.p.y,item.particle.size*(.65+depth*.45),0,TAU);
        ctx.fillStyle="rgba(239,240,0,"+(item.reveal*(.09+depth*.22)+hover*.09)+")";
        ctx.fill();
      }

      const edgeDraw=model.edges.map(([a,b])=>{
        const pa=working[a],pb=working[b];
        return {pa,pb,depth:(pa.z+pb.z)/2,a,b};
      }).sort((a,b)=>a.depth-b.depth);
      for(const edge of edgeDraw) {
        const depth=clamp((edge.depth+1)/2);
        let rippleBoost=0;
        for(const ripple of ripples) {
          const age=(now-ripple.time)/1000;
          if(age<0||age>1.3)continue;
          const radius=age*2.65;
          const pA=model.points[edge.a].sphere,pB=model.points[edge.b].sphere;
          const angle=(Math.acos(clamp(dot(pA,ripple.origin),-1,1))+Math.acos(clamp(dot(pB,ripple.origin),-1,1)))/2;
          const wave=Math.exp(-Math.pow((angle-radius)/.105,2));
          rippleBoost=Math.max(rippleBoost,wave*(1-age/1.3));
        }
        const alpha=.10+depth*.34+hover*.11+rippleBoost*.70;
        ctx.beginPath();ctx.moveTo(edge.pa.x,edge.pa.y);ctx.lineTo(edge.pb.x,edge.pb.y);
        ctx.strokeStyle="rgba(239,240,0,"+alpha+")";
        ctx.lineWidth=.42+depth*.36+rippleBoost*.62;
        ctx.stroke();
      }

      // Beaded rim, kept deliberately restrained at the button's small scale.
      for(const rimPoint of model.rim) {
        const p=project(rimPoint,currentQuat,cx,cy,baseScale);
        const depth=clamp((p.z+1)/2);
        ctx.beginPath();ctx.arc(p.x,p.y,.55+depth*.52,0,TAU);
        ctx.fillStyle="rgba(239,240,0,"+(.20+depth*.42+hover*.14)+")";ctx.fill();
      }

      for(let i=0;i<working.length;i++) {
        const p=working[i],depth=clamp((p.z+1)/2);
        let highlight=0;
        for(const ripple of ripples) {
          const age=(now-ripple.time)/1000;
          if(age<0||age>1.3)continue;
          const distance=Math.acos(clamp(dot(model.points[i].sphere,ripple.origin),-1,1));
          const wave=Math.exp(-Math.pow((distance-age*2.65)/.105,2));
          highlight=Math.max(highlight,wave*(1-age/1.3));
        }
        const radius=.45+depth*.65+highlight*.9;
        ctx.beginPath();ctx.arc(p.x,p.y,radius,0,TAU);
        ctx.fillStyle="rgba(239,240,0,"+(.22+depth*.36+highlight*.65)+")";ctx.fill();
      }

      // A faint focal glint moves with the object's orientation.
      const glint=project([.25,.78,.62],currentQuat,cx,cy,baseScale);
      ctx.beginPath();ctx.arc(glint.x,glint.y,1.1+hover*.55,0,TAU);
      ctx.fillStyle="rgba(255,255,190,"+(.22+hover*.24)+")";ctx.fill();
      ctx.restore();
    }

    const loop=now=>{
      if(!running)return;
      render(now);
      const liveRipple=ripples.some(r=>now-r.time<1350);
      if(reducedMotion || (!visible && !liveRipple)) { running=false;raf=0;return; }
      raf=requestAnimationFrame(loop);
    };
    const startLoop=()=>{
      if(reducedMotion) { render(performance.now());return; }
      if(running||!visible||document.hidden)return;
      running=true;raf=requestAnimationFrame(loop);
    };
    const stopLoop=()=>{running=false;if(raf)cancelAnimationFrame(raf);raf=0;};

    const makeRipple=event=>{
      if(reducedMotion){render(performance.now());return;}
      const rect=button.getBoundingClientRect();
      const hasPointerPosition=event.detail!==0&&Number.isFinite(event.clientX)&&Number.isFinite(event.clientY);
      const x=hasPointerPosition?clamp(((event.clientX-rect.left)/rect.width)*2-1,-.82,.82):0;
      const y=hasPointerPosition?clamp(-(((event.clientY-rect.top)/rect.height)*2-1),-.82,.82):0;
      const z=Math.sqrt(Math.max(.02,1-x*x-y*y));
      const inverse=[-currentQuat[0],-currentQuat[1],-currentQuat[2],currentQuat[3]];
      const origin=norm(qRotate([x,y,z],inverse));
      ripples.push({origin,time:performance.now()});
      while(ripples.length>3)ripples.shift();
      startLoop();
    };

    button.addEventListener("pointerenter",()=>{targetHover=1;startLoop();});
    button.addEventListener("pointerleave",()=>{targetHover=0;});
    button.addEventListener("pointerdown",event=>{
      if(event.button!==undefined&&event.button!==0)return;
      activePointer={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false};
      try{button.setPointerCapture(event.pointerId)}catch{}
    });
    button.addEventListener("pointermove",event=>{
      if(!activePointer||event.pointerId!==activePointer.id)return;
      const dx=event.clientX-activePointer.lastX,dy=event.clientY-activePointer.lastY;
      if(Math.hypot(event.clientX-activePointer.x,event.clientY-activePointer.y)>5)activePointer.moved=true;
      activePointer.lastX=event.clientX;activePointer.lastY=event.clientY;
      if(activePointer.moved) {
        const distance=Math.hypot(dx,dy);
        if(distance>.01) {
          const axis=[dy,dx,0];
          const delta=qAxis(axis,distance*.012);
          dragQuat=qMul(delta,dragQuat);
          const length=Math.hypot(...dragQuat);
          dragQuat=dragQuat.map(v=>v/length);
        }
        startLoop();
      }
    });
    const endPointer=event=>{
      if(!activePointer||event.pointerId!==activePointer.id)return;
      if(activePointer.moved)suppressClickUntil=performance.now()+450;
      activePointer=null;
      try{button.releasePointerCapture(event.pointerId)}catch{}
    };
    button.addEventListener("pointerup",endPointer);
    button.addEventListener("pointercancel",endPointer);
    button.addEventListener("click",event=>{
      if(event.detail!==0&&performance.now()<suppressClickUntil) {
        event.preventDefault();event.stopImmediatePropagation();return;
      }
      makeRipple(event);
    },true);

    if("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize",resize,{passive:true});
    document.addEventListener("visibilitychange",()=>{
      if(document.hidden)stopLoop();
      else startLoop();
    });
    if("IntersectionObserver" in window) {
      new IntersectionObserver(entries=>{
        visible=Boolean(entries[0]?.isIntersecting);
        if(visible)startLoop();else stopLoop();
      }).observe(button);
    }
    reduced.addEventListener?.("change",event=>{
      reducedMotion=event.matches;
      if(reducedMotion){stopLoop();render(performance.now());}
      else {start=performance.now();startLoop();}
    });

    resize();
    startLoop();
    if(reducedMotion)render(performance.now());
  }

  const mountCurrentCrystal=event=>{
    const button=event?.detail?.map?.ownerDocument?.querySelector("#vha-viewer-tools .vha-map-toggle")
      ||document.querySelector("#vha-viewer-tools .vha-map-toggle");
    mount(button);
  };
  document.addEventListener("vha-constellation-ready",mountCurrentCrystal,{once:true});

  // Handle an unusually fast loader without mounting before the Crystal replaces its button markup.
  if(document.getElementById("vha-world-map"))mountCurrentCrystal();
})();
