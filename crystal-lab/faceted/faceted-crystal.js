/* A faceted gemstone study mounted on the existing shared Crystal navigation button. */
(() => {
  "use strict";
  if (window.__greenDreamFacetedCrystalStarted) return;
  window.__greenDreamFacetedCrystalStarted = true;

  const TAU = Math.PI * 2;
  const clamp = (value,min=0,max=1) => Math.max(min,Math.min(max,value));
  const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const normalise = v => {
    const length = Math.hypot(...v) || 1;
    return v.map(value=>value/length);
  };
  const rotate = (point,yaw,pitch,roll) => {
    const cy=Math.cos(yaw),sy=Math.sin(yaw);
    const cp=Math.cos(pitch),sp=Math.sin(pitch);
    const cr=Math.cos(roll),sr=Math.sin(roll);
    const x=point[0]*cy+point[2]*sy;
    const z=-point[0]*sy+point[2]*cy;
    const y=point[1]*cp-z*sp;
    const pz=point[1]*sp+z*cp;
    return [x*cr-y*sr,x*sr+y*cr,pz];
  };

  function createGem() {
    const vertices=[[0,1.34,0]];
    const rings=[
      {y:.48,r:.63,offset:0},
      {y:0,r:1,offset:Math.PI/8},
      {y:-.38,r:.71,offset:0}
    ];
    for(const ring of rings) {
      for(let i=0;i<8;i++) {
        const angle=TAU*i/8+ring.offset;
        vertices.push([Math.cos(angle)*ring.r,ring.y,Math.sin(angle)*ring.r]);
      }
    }
    const bottom=vertices.length;
    vertices.push([0,-1.18,0]);
    const faces=[];
    const edges=new Map();
    const addFace=(a,b,c)=>{
      faces.push([a,b,c]);
      for(const [u,v] of [[a,b],[b,c],[c,a]]) {
        const lo=Math.min(u,v),hi=Math.max(u,v);
        edges.set(lo+":"+hi,[lo,hi]);
      }
    };
    for(let i=0;i<8;i++) {
      const next=(i+1)%8;
      const upper=1+i,upperNext=1+next;
      const girdle=9+i,girdleNext=9+next;
      const lower=17+i,lowerNext=17+next;
      addFace(0,upper,upperNext);
      addFace(upper,girdle,girdleNext);
      addFace(upper,girdleNext,upperNext);
      addFace(girdle,lower,lowerNext);
      addFace(girdle,lowerNext,girdleNext);
      addFace(bottom,lowerNext,lower);
    }
    if(vertices.length!==26||faces.length!==48||edges.size<70) {
      throw new Error("Faceted crystal geometry self-check failed.");
    }
    return {vertices,faces,edges:[...edges.values()]};
  }

  function mount(button) {
    if(!button||button.dataset.facetedCrystal==="ready")return;
    const showFallback=()=>{
      button.dataset.facetedCrystal="fallback";
      button.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 3 37 16 24 45 11 16 24 3Z"/><path d="M11 16h26M24 3v42M11 16l13 10 13-10"/></svg>';
    };
    button.dataset.facetedCrystal="ready";
    button.setAttribute("aria-label","Enter the website constellation");
    button.title="Enter the website constellation";
    button.innerHTML='<canvas class="faceted-crystal-canvas" aria-hidden="true"></canvas><span class="faceted-enter-label" aria-hidden="true">ENTER THE CONSTELLATION</span>';
    const canvas=button.querySelector("canvas");
    const ctx=canvas?.getContext("2d",{alpha:true,desynchronized:true});
    if(!ctx) { showFallback();return; }

    let gem;
    try { gem=createGem(); }
    catch(error) {
      console.error("[Faceted Crystal]",error);
      showFallback();
      return;
    }
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion=reduced.matches;
    let width=1,height=1,dpr=1,visible=true,running=false,raf=0;
    let start=performance.now(),yaw=-.34,pitch=.13,dragPitch=0,roll=0,hover=0,targetHover=0;
    let pointer=null,suppressClickUntil=0;
    const sparkles=Array.from({length:34},(_,index)=>{
      const angle=index*2.399963229728653;
      const radius=.56+(index%7)*.115;
      return {x:Math.cos(angle)*radius,y:Math.sin(angle)*radius,z:Math.sin(index*1.71)*.55,size:.35+(index%4)*.22,phase:index*.73};
    });

    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      width=Math.max(1,rect.width||280);height=Math.max(1,rect.height||360);
      dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(reducedMotion)render(performance.now());
    };

    function render(now) {
      ctx.clearRect(0,0,width,height);
      const elapsed=Math.max(0,now-start)/1000;
      if(!reducedMotion) {
        yaw+=.0009;
        pitch=.13+Math.sin(elapsed*.37)*.045+dragPitch;
        roll=Math.sin(elapsed*.23)*.018;
      }
      hover+=(targetHover-hover)*.12;
      const scale=Math.min(width*.42,height*.38);
      const cx=width/2,cy=height*.52;
      const halo=ctx.createRadialGradient(cx,cy,scale*.12,cx,cy,scale*1.55);
      halo.addColorStop(0,"rgba(239,240,0,"+(.12+hover*.07)+")");
      halo.addColorStop(.48,"rgba(239,240,0,"+(.055+hover*.035)+")");
      halo.addColorStop(1,"rgba(239,240,0,0)");
      ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);

      const orbitAlpha=.10+hover*.04;
      ctx.save();
      ctx.translate(cx,cy+scale*.08);
      ctx.rotate(-.22);
      ctx.strokeStyle="rgba(239,240,0,"+orbitAlpha+")";
      ctx.lineWidth=.65;
      ctx.beginPath();ctx.ellipse(0,0,scale*1.18,scale*.37,0,0,TAU);ctx.stroke();
      ctx.restore();

      const transformed=gem.vertices.map(vertex=>rotate(vertex,yaw,pitch,roll));
      const projected=transformed.map(point=>{
        const perspective=2.9/(2.9-point[2]*.32);
        return {x:cx+point[0]*scale*perspective,y:cy-point[1]*scale*perspective,z:point[2]};
      });
      const light=normalise([-.48,.72,1]);
      const faceDraw=gem.faces.map((indices,index)=>{
        const a=transformed[indices[0]],b=transformed[indices[1]],c=transformed[indices[2]];
        const normal=normalise(cross(sub(b,a),sub(c,a)));
        const illumination=Math.abs(dot(normal,light));
        const depth=(a[2]+b[2]+c[2])/3;
        const front=clamp((Math.abs(normal[2])-.08)/.92);
        const shimmer=reducedMotion?0:(Math.sin(elapsed*1.15+index*1.71)+1)*.5;
        return {indices,depth,front,illumination,shimmer,index};
      }).sort((a,b)=>a.depth-b.depth);

      for(const face of faceDraw) {
        const points=face.indices.map(index=>projected[index]);
        const alpha=.025+face.front*(.075+face.illumination*.17)+face.shimmer*.012*face.front+hover*.035;
        ctx.beginPath();ctx.moveTo(points[0].x,points[0].y);
        ctx.lineTo(points[1].x,points[1].y);ctx.lineTo(points[2].x,points[2].y);ctx.closePath();
        ctx.fillStyle="rgba(239,240,0,"+alpha+")";ctx.fill();
        if(face.illumination>.74&&face.front>.55) {
          ctx.fillStyle="rgba(255,255,190,"+(.025+face.illumination*.055+face.shimmer*.035)+")";
          ctx.fill();
        }
      }

      ctx.save();
      ctx.globalCompositeOperation="screen";
      for(const [index,edge] of gem.edges.entries()) {
        const a=projected[edge[0]],b=projected[edge[1]];
        const depth=clamp((a.z+b.z+2)/4);
        const pulse=reducedMotion?0:(Math.sin(elapsed*1.7-index*.31)+1)*.5;
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
        ctx.strokeStyle="rgba(239,240,0,"+(.16+depth*.38+pulse*.045+hover*.12)+")";
        ctx.lineWidth=.55+depth*.55+pulse*.06;
        ctx.stroke();
      }
      ctx.restore();

      for(const sparkle of sparkles) {
        const p=rotate([sparkle.x,sparkle.y,sparkle.z],yaw*.45+sparkle.phase*.015,pitch*.3,0);
        const perspective=2.9/(2.9-p[2]*.32);
        const x=cx+p[0]*scale*1.36*perspective;
        const y=cy-p[1]*scale*1.36*perspective;
        const twinkle=reducedMotion ? .38 : (.18+(.5+.5*Math.sin(elapsed*1.2+sparkle.phase))*.55);
        ctx.beginPath();ctx.arc(x,y,sparkle.size,0,TAU);
        ctx.fillStyle="rgba(239,240,0,"+twinkle+")";ctx.fill();
      }

      const glint=projected[1+(reducedMotion?3:Math.floor(((elapsed*.16)%1)*8))];
      ctx.save();ctx.globalCompositeOperation="screen";
      const glintGlow=ctx.createRadialGradient(glint.x,glint.y,0,glint.x,glint.y,scale*.24);
      glintGlow.addColorStop(0,"rgba(255,255,210,"+(.26+hover*.18)+")");
      glintGlow.addColorStop(1,"rgba(239,240,0,0)");
      ctx.fillStyle=glintGlow;ctx.fillRect(glint.x-scale*.24,glint.y-scale*.24,scale*.48,scale*.48);
      ctx.restore();
    }

    const loop=now=>{
      if(!running)return;
      render(now);
      if(reducedMotion||!visible||document.hidden){running=false;raf=0;return;}
      raf=requestAnimationFrame(loop);
    };
    const startLoop=()=>{
      if(reducedMotion){render(performance.now());return;}
      if(running||!visible||document.hidden)return;
      running=true;raf=requestAnimationFrame(loop);
    };
    const stopLoop=()=>{running=false;if(raf)cancelAnimationFrame(raf);raf=0;};

    button.addEventListener("pointerenter",()=>{targetHover=1;startLoop();});
    button.addEventListener("pointerleave",()=>{targetHover=0;});
    button.addEventListener("pointerdown",event=>{
      if(event.button!==undefined&&event.button!==0)return;
      pointer={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false};
      try{button.setPointerCapture(event.pointerId);}catch{}
    });
    button.addEventListener("pointermove",event=>{
      if(!pointer||event.pointerId!==pointer.id)return;
      const dx=event.clientX-pointer.lastX,dy=event.clientY-pointer.lastY;
      if(Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>5)pointer.moved=true;
      pointer.lastX=event.clientX;pointer.lastY=event.clientY;
      if(pointer.moved&&!reducedMotion) {
        yaw+=dx*.009;dragPitch=clamp(dragPitch+dy*.008,-.45,.45);
        startLoop();
      }
    });
    const endPointer=event=>{
      if(!pointer||event.pointerId!==pointer.id)return;
      if(pointer.moved)suppressClickUntil=performance.now()+450;
      pointer=null;
      try{button.releasePointerCapture(event.pointerId);}catch{}
    };
    button.addEventListener("pointerup",endPointer);
    button.addEventListener("pointercancel",endPointer);
    button.addEventListener("click",event=>{
      if(event.detail!==0&&performance.now()<suppressClickUntil) {
        event.preventDefault();event.stopImmediatePropagation();
      }
    },true);

    if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize",resize,{passive:true});
    document.addEventListener("visibilitychange",()=>document.hidden?stopLoop():startLoop());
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


  const fullscreenButton=document.querySelector(".faceted-fullscreen");
  if(fullscreenButton) {
    const syncFullscreen=()=>{
      const active=Boolean(document.fullscreenElement);
      fullscreenButton.textContent=active?"EXIT FULLSCREEN":"ENTER FULLSCREEN";
      fullscreenButton.setAttribute("aria-pressed",String(active));
    };
    if(!document.documentElement.requestFullscreen||!document.exitFullscreen) {
      fullscreenButton.disabled=true;
      fullscreenButton.textContent="FULLSCREEN UNAVAILABLE";
    } else {
      fullscreenButton.addEventListener("click",async()=>{
        try {
          if(document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch(error) {
          fullscreenButton.textContent="FULLSCREEN BLOCKED";
          console.warn("[Faceted Crystal] Fullscreen request was not granted.",error);
        }
      });
      document.addEventListener("fullscreenchange",syncFullscreen);
      document.addEventListener("fullscreenerror",()=>{
        fullscreenButton.textContent="FULLSCREEN BLOCKED";
      });
    }
  }

  const mountCurrentCrystal=event=>{
    const button=event?.detail?.map?.ownerDocument?.querySelector("#vha-viewer-tools .vha-map-toggle")
      ||document.querySelector("#vha-viewer-tools .vha-map-toggle");
    mount(button);
  };
  document.addEventListener("vha-constellation-ready",mountCurrentCrystal,{once:true});
  if(document.getElementById("vha-world-map"))mountCurrentCrystal();
})();
