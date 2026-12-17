/* Native WebGL 1 Starfield Close — isolated Crystal Lab atmosphere. */
(() => {
  "use strict";
  if (window.__greenDreamStarfieldStarted) return;
  window.__greenDreamStarfieldStarted = true;

  const CONFIG = Object.freeze({
    bgColor: "#0a0a24", flameColor: "#aee9ff", flameColor2: "#c79bff", flameAmt: 0.2,
    colorA: "#aef6cf", colorB: "#5fe6a0", colorC: "#eafff2",
    opacity: 2, pointSize: 50, brightness: 1.85, drift: 2.35, twinkle: 1,
    spin: 0.03, repelRadius: 5, repelStrength: 0.35,
    scrollPush: 8, scrollDrift: 6, scrollSpin: 0.1, parallax: 0.6
  });
  const LAYERS = Object.freeze({ NONE: 0, TORUS_SCENE: 1, BLOOM_SCENE: 2, ENTIRE_SCENE: 3 });
  const COUNT = 4200, DEPTH = 30;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const hexToVec3 = hex => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  };

  const STAR_VERTEX = [
    "precision highp float;",
    "attribute vec3 aPosition; attribute float aScale; attribute float aPhase; attribute float aPalette; attribute float aBright;",
    "uniform float uTime; uniform float uSize; uniform float uDrift; uniform float uDepth; uniform float uTwinkle;",
    "uniform vec3 uCursor; uniform float uRepelRadius; uniform float uRepelStrength; uniform float uActivity;",
    "uniform vec3 uColorA; uniform vec3 uColorB; uniform vec3 uColorC; uniform vec3 uCamera;",
    "uniform vec2 uResolution; uniform float uPixelRatio; uniform float uRotation;",
    "varying vec3 vColor; varying float vTwinkle; varying float vFog;",
    "void main(){",
    "  vec3 pos=aPosition;",
    "  pos.z=mod(pos.z+uDrift+(uDepth*0.5),uDepth)-(uDepth*0.5);",
    "  float tw=sin(uTime*1.6+aPhase*6.2831);",
    "  vTwinkle=(1.0-uTwinkle)+uTwinkle*(0.55+0.45*tw);",
    "  float c=cos(uRotation),s=sin(uRotation);",
    "  pos.xy=mat2(c,s,-s,c)*pos.xy;",
    "  vec3 modelPosition=pos;",
    "  vec3 toParticle=modelPosition-uCursor;",
    "  float dist=length(toParticle);",
    "  float falloff=1.0-smoothstep(0.0,uRepelRadius,dist);",
    "  modelPosition+=normalize(toParticle+vec3(0.0001))*falloff*uRepelStrength*uActivity;",
    "  vec3 viewPosition=modelPosition-uCamera;",
    "  vFog=1.0-smoothstep(0.0,15.0,-viewPosition.z);",
    "  float focal=1.0/tan(radians(45.0)*0.5);",
    "  float aspect=uResolution.x/max(1.0,uResolution.y);",
    "  float nearPlane=0.1,farPlane=80.0;",
    "  float clipZ=-(farPlane+nearPlane)/(farPlane-nearPlane)*viewPosition.z-(2.0*farPlane*nearPlane)/(farPlane-nearPlane);",
    "  gl_Position=vec4(viewPosition.x*focal/aspect,viewPosition.y*focal,clipZ,-viewPosition.z);",
    "  gl_PointSize=min(64.0,uSize*aScale*uPixelRatio/max(0.1,-viewPosition.z));",
    "  vec3 base=aPalette<0.5?uColorA:(aPalette<1.5?uColorB:uColorC);",
    "  vColor=base*aBright;",
    "}"
  ].join("\n");

  const STAR_FRAGMENT = [
    "precision mediump float;",
    "uniform float uOpacity; uniform float uBrightness;",
    "varying vec3 vColor; varying float vTwinkle; varying float vFog;",
    "void main(){",
    "  vec2 uv=gl_PointCoord-0.5;",
    "  float d=length(uv);",
    "  if(d>0.5)discard;",
    "  float strength=pow(1.0-d*2.0,4.0);",
    "  vec3 color=mix(vec3(0.0),vColor,strength);",
    "  gl_FragColor=vec4(color*uBrightness*vFog,strength*uOpacity*vTwinkle*vFog);",
    "}"
  ].join("\n");

  const QUAD_VERTEX = [
    "attribute vec2 aPosition; varying vec2 vUv;",
    "void main(){vUv=aPosition*0.5+0.5;gl_Position=vec4(aPosition,0.0,1.0);}"
  ].join("\n");
  const BLUR_FRAGMENT = [
    "precision mediump float; uniform sampler2D uTexture; uniform vec2 uDirection; varying vec2 vUv;",
    "void main(){",
    "  vec3 color=texture2D(uTexture,vUv).rgb*0.227027;",
    "  color+=texture2D(uTexture,vUv+uDirection*1.384615).rgb*0.316216;",
    "  color+=texture2D(uTexture,vUv-uDirection*1.384615).rgb*0.316216;",
    "  color+=texture2D(uTexture,vUv+uDirection*3.230769).rgb*0.070270;",
    "  color+=texture2D(uTexture,vUv-uDirection*3.230769).rgb*0.070270;",
    "  gl_FragColor=vec4(pow(max(color,vec3(0.0)),vec3(1.0/2.2)),1.0);",
    "}"
  ].join("\n");
  const FINAL_FRAGMENT = [
    "precision mediump float;",
    "uniform float iTime; uniform sampler2D tDiffuse; uniform sampler2D bloomTexture; uniform sampler2D torusTexture; uniform sampler2D haloTexture;",
    "uniform vec3 uBg; uniform vec3 uFlameA; uniform vec3 uFlameB; uniform float uFlameAmt; varying vec2 vUv;",
    "vec3 warp3d(vec3 pos,float t){float curv=0.8,a=1.9,b=0.7;pos*=2.0;",
    "pos.x+=curv*sin(t+a*pos.y)+t*b;pos.y+=curv*cos(t+a*pos.x);",
    "pos.y+=curv*sin(t+a*pos.z)+t*b;pos.z+=curv*cos(t+a*pos.y);",
    "pos.z+=curv*sin(t+a*pos.x)+t*b;pos.x+=curv*cos(t+a*pos.z);",
    "return 0.5+0.5*cos(pos.xyz+vec3(1.0,2.0,4.0));}",
    "void main(){",
    "vec2 uv=2.0*vUv-1.0;",
    "vec3 w=pow(warp3d(vec3(uv.x,sin(uv.y),uv.y),iTime*1.5),vec3(1.5));",
    "vec3 flame=1.5*uFlameA*w.x;flame*=w.y;flame+=uFlameB*w.z;",
    "flame*=smoothstep(0.25,1.0,abs(uv.y));",
    "float md=smoothstep(-0.7,1.0,-uv.y*uv.x);flame*=md*md;",
    "vec3 bg=uBg*(1.0-0.4*length(uv));",
    "vec3 halo=texture2D(haloTexture,vUv).xyz*0.32;",
    "gl_FragColor=vec4(bg+flame*uFlameAmt+texture2D(bloomTexture,vUv).xyz+texture2D(torusTexture,vUv).xyz+texture2D(tDiffuse,vUv).xyz+halo,1.0);",
    "}"
  ].join("\n");

  function compileShader(gl, type, source) {
    const item = gl.createShader(type);
    gl.shaderSource(item, source);
    gl.compileShader(item);
    if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(item) || "Unknown shader compilation error";
      gl.deleteShader(item);
      throw new Error(message);
    }
    return item;
  }
  function createProgram(gl, vertex, fragment) {
    const item = gl.createProgram();
    gl.attachShader(item, compileShader(gl, gl.VERTEX_SHADER, vertex));
    gl.attachShader(item, compileShader(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(item);
    if (!gl.getProgramParameter(item, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(item) || "WebGL program link failed");
    return item;
  }
  function createTarget(gl, width, height) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error("WebGL framebuffer is incomplete");
    return { texture, framebuffer, width, height };
  }

  function mount(map) {
    if (!map || map.dataset.starfieldReady === "true") return;
    const canvas = document.createElement("canvas");
    canvas.className = "crystal-starfield-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const scrollHost = document.createElement("div");
    scrollHost.id = "crystal-starfield-scroll-host";
    scrollHost.setAttribute("aria-hidden", "true");
    document.body.appendChild(scrollHost);
    map.insertBefore(canvas, map.firstChild);

    try {
      const gl = canvas.getContext("webgl", {
        alpha: false, antialias: true, depth: false, stencil: false,
        premultipliedAlpha: false, preserveDrawingBuffer: false
      });
      if (!gl) throw new Error("WebGL 1 is unavailable in this browser.");

      const starProgram = createProgram(gl, STAR_VERTEX, STAR_FRAGMENT);
      const blurProgram = createProgram(gl, QUAD_VERTEX, BLUR_FRAGMENT);
      const finalProgram = createProgram(gl, QUAD_VERTEX, FINAL_FRAGMENT);
      const starLocations = {};
      ["aPosition","aScale","aPhase","aPalette","aBright"].forEach(name => starLocations[name] = gl.getAttribLocation(starProgram, name));
      const starUniforms = {};
      ["uTime","uSize","uDrift","uDepth","uTwinkle","uCursor","uRepelRadius","uRepelStrength","uActivity","uColorA","uColorB","uColorC","uCamera","uResolution","uPixelRatio","uRotation","uOpacity","uBrightness"]
        .forEach(name => starUniforms[name] = gl.getUniformLocation(starProgram, name));
      const blurUniforms = {
        texture: gl.getUniformLocation(blurProgram, "uTexture"),
        direction: gl.getUniformLocation(blurProgram, "uDirection")
      };
      const finalUniforms = {};
      ["iTime","tDiffuse","torusTexture","bloomTexture","haloTexture","uBg","uFlameA","uFlameB","uFlameAmt"]
        .forEach(name => finalUniforms[name] = gl.getUniformLocation(finalProgram, name));

      const positions = new Float32Array(COUNT * 3);
      const palettes = new Float32Array(COUNT);
      const brightness = new Float32Array(COUNT);
      const scales = new Float32Array(COUNT);
      const phases = new Float32Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() - 0.5) * 24;
        positions[i3 + 1] = (Math.random() - 0.5) * 16;
        positions[i3 + 2] = (Math.random() - 0.5) * DEPTH;
        palettes[i] = Math.floor(Math.random() * 3);
        brightness[i] = 0.7 + Math.random() * 0.6;
        scales[i] = 0.5 + Math.pow(Math.random(), 1.4) * 2.5;
        phases[i] = Math.random();
      }
      const starBuffers = {};
      const uploadAttribute = (name, data) => {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        starBuffers[name] = buffer;
      };
      uploadAttribute("aPosition", positions);
      uploadAttribute("aScale", scales);
      uploadAttribute("aPhase", phases);
      uploadAttribute("aPalette", palettes);
      uploadAttribute("aBright", brightness);
      const quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
      const blurPosition = gl.getAttribLocation(blurProgram, "aPosition");
      const finalPosition = gl.getAttribLocation(finalProgram, "aPosition");

      let width = 1, height = 1, pixelRatio = 1;
      let diffuseTarget, blurTarget, bloomTarget, torusTarget;
      const resize = () => {
        pixelRatio = Math.min(2, window.devicePixelRatio || 1);
        width = Math.max(1, window.innerWidth);
        height = Math.max(1, window.innerHeight);
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        gl.viewport(0, 0, canvas.width, canvas.height);
        [diffuseTarget, blurTarget, bloomTarget, torusTarget].forEach(item => {
          if (!item) return;
          gl.deleteFramebuffer(item.framebuffer);
          gl.deleteTexture(item.texture);
        });
        diffuseTarget = createTarget(gl, canvas.width, canvas.height);
        blurTarget = createTarget(gl, Math.max(1, Math.floor(canvas.width * 0.5)), Math.max(1, Math.floor(canvas.height * 0.5)));
        bloomTarget = createTarget(gl, blurTarget.width, blurTarget.height);
        torusTarget = createTarget(gl, canvas.width, canvas.height);
      };

      const bindQuad = location => {
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
      };
      const drawQuad = (p, location) => {
        gl.useProgram(p);
        bindQuad(location);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      const bindStars = () => {
        gl.useProgram(starProgram);
        Object.keys(starBuffers).forEach(name => {
          const location = starLocations[name];
          gl.bindBuffer(gl.ARRAY_BUFFER, starBuffers[name]);
          gl.enableVertexAttribArray(location);
          gl.vertexAttribPointer(location, name === "aPosition" ? 3 : 1, gl.FLOAT, false, 0, 0);
        });
      };
      const blur = (source, destination, x, y) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, destination.framebuffer);
        gl.viewport(0, 0, destination.width, destination.height);
        gl.disable(gl.BLEND);
        gl.useProgram(blurProgram);
        bindQuad(blurPosition);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, source.texture);
        gl.uniform1i(blurUniforms.texture, 0);
        gl.uniform2f(blurUniforms.direction, x, y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      let reducedMotion = reduced.matches;
      const pointer = { x: 0, y: 0, active: false, lastMove: 0, world: [0,0,0], activity: 0 };
      const mouse = { x: 0, y: 0 };
      let scrollTarget = 0, scrollSmooth = 0, scrollCurrent = 0;
      let drift = 0, rotation = 0, t0 = performance.now() / 1000;
      const appearStart = performance.now();
      let running = false, raf = 0, failed = false;

      const onMove = event => {
        pointer.x = event.clientX / Math.max(1, window.innerWidth) * 2 - 1;
        pointer.y = -(event.clientY / Math.max(1, window.innerHeight) * 2 - 1);
        pointer.active = true;
        pointer.lastMove = performance.now();
      };
      const onOut = event => { if (!event.relatedTarget) pointer.active = false; };
      const updatePointer = () => {
        const tan = Math.tan(Math.PI / 8), aspect = width / Math.max(1, height);
        const dir = [pointer.x * aspect * tan, pointer.y * tan, -1];
        const cameraZ = 5 - scrollCurrent * CONFIG.scrollPush;
        const length = Math.hypot(dir[0], dir[1], dir[2]);
        const ray = [dir[0] / length, dir[1] / length, dir[2] / length];
        const t = -cameraZ / ray[2];
        const cameraX = mouse.x * CONFIG.parallax, cameraY = mouse.y * CONFIG.parallax;
        let targetWorld = [0,0,0];
        if (Math.abs(ray[2]) > 1e-4 && t > 0 && Number.isFinite(t)) {
          targetWorld = [cameraX + ray[0] * t, cameraY + ray[1] * t, 0];
        }
        pointer.world[0] = lerp(pointer.world[0], targetWorld[0], 0.12);
        pointer.world[1] = lerp(pointer.world[1], targetWorld[1], 0.12);
        pointer.world[2] = lerp(pointer.world[2], targetWorld[2], 0.12);
        const idle = (performance.now() - pointer.lastMove) / 1000;
        const want = pointer.active && idle < 3 ? 1 : 0;
        pointer.activity = lerp(pointer.activity, want, 0.06);
      };

      const render = now => {
        if (failed) return;
        const time = now / 1000;
        const dt = Math.min(0.05, Math.max(0, time - t0));
        t0 = time;
        scrollSmooth = lerp(scrollSmooth, scrollTarget, 0.10);
        scrollCurrent = lerp(scrollCurrent, scrollSmooth, 0.06);
        mouse.x = lerp(mouse.x, pointer.x, 0.06);
        mouse.y = lerp(mouse.y, pointer.y, 0.06);
        updatePointer();
        if (!reducedMotion) {
          drift += dt * (CONFIG.drift + scrollCurrent * CONFIG.scrollDrift);
          rotation += dt * (CONFIG.spin + scrollCurrent * CONFIG.scrollSpin);
        }
        const fade = reducedMotion ? 1 : clamp((now - appearStart - 300) / 1400, 0, 1);

        gl.bindFramebuffer(gl.FRAMEBUFFER, diffuseTarget.framebuffer);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0,0,0,0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        bindStars();
        gl.uniform1f(starUniforms.uTime, time);
        gl.uniform1f(starUniforms.uSize, CONFIG.pointSize);
        gl.uniform1f(starUniforms.uDrift, drift);
        gl.uniform1f(starUniforms.uDepth, DEPTH);
        gl.uniform1f(starUniforms.uTwinkle, CONFIG.twinkle);
        gl.uniform3f(starUniforms.uCursor, pointer.world[0], pointer.world[1], pointer.world[2]);
        gl.uniform1f(starUniforms.uRepelRadius, CONFIG.repelRadius);
        gl.uniform1f(starUniforms.uRepelStrength, CONFIG.repelStrength);
        gl.uniform1f(starUniforms.uActivity, pointer.activity);
        gl.uniform3fv(starUniforms.uColorA, hexToVec3(CONFIG.colorA));
        gl.uniform3fv(starUniforms.uColorB, hexToVec3(CONFIG.colorB));
        gl.uniform3fv(starUniforms.uColorC, hexToVec3(CONFIG.colorC));
        gl.uniform3f(starUniforms.uCamera, mouse.x * CONFIG.parallax, mouse.y * CONFIG.parallax, 5 - scrollCurrent * CONFIG.scrollPush);
        gl.uniform2f(starUniforms.uResolution, canvas.width, canvas.height);
        gl.uniform1f(starUniforms.uPixelRatio, pixelRatio);
        gl.uniform1f(starUniforms.uRotation, rotation);
        gl.uniform1f(starUniforms.uOpacity, fade * CONFIG.opacity);
        gl.uniform1f(starUniforms.uBrightness, CONFIG.brightness);
        gl.drawArrays(gl.POINTS, 0, COUNT);
        gl.disable(gl.BLEND);

        blur(diffuseTarget, blurTarget, 1 / diffuseTarget.width, 0);
        blur(blurTarget, bloomTarget, 0, 1 / blurTarget.height);

        // The supplied scene defines no separate torus geometry; this target is intentionally empty.
        gl.bindFramebuffer(gl.FRAMEBUFFER, torusTarget.framebuffer);
        gl.viewport(0, 0, torusTarget.width, torusTarget.height);
        gl.clearColor(0,0,0,0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.disable(gl.BLEND);
        gl.useProgram(finalProgram);
        bindQuad(finalPosition);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, diffuseTarget.texture);
        gl.uniform1i(finalUniforms.tDiffuse, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, torusTarget.texture);
        gl.uniform1i(finalUniforms.torusTexture, 1);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, bloomTarget.texture);
        gl.uniform1i(finalUniforms.bloomTexture, 2);
        gl.activeTexture(gl.TEXTURE3);
        gl.bindTexture(gl.TEXTURE_2D, bloomTarget.texture);
        gl.uniform1i(finalUniforms.haloTexture, 3);
        gl.uniform1f(finalUniforms.iTime, time);
        gl.uniform3fv(finalUniforms.uBg, hexToVec3(CONFIG.bgColor));
        gl.uniform3fv(finalUniforms.uFlameA, hexToVec3(CONFIG.flameColor));
        gl.uniform3fv(finalUniforms.uFlameB, hexToVec3(CONFIG.flameColor2));
        gl.uniform1f(finalUniforms.uFlameAmt, CONFIG.flameAmt);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };

      const loop = now => {
        if (!running) return;
        render(now);
        if (!reducedMotion && !document.hidden) raf = requestAnimationFrame(loop);
        else { running = false; raf = 0; }
      };
      const start = () => {
        if (failed || running || !document.body.classList.contains("vha-crystal-open")) return;
        running = true;
        if (reducedMotion) render(performance.now());
        else raf = requestAnimationFrame(loop);
      };
      const stop = () => { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; };
      const onScroll = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollTarget = clamp(window.scrollY / max, 0, 1);
      };
      const onResize = () => {
        resize();
        onScroll();
        if (reducedMotion) render(performance.now());
      };
      const onMode = event => {
        const open = Boolean(event.detail && event.detail.open);
        document.documentElement.classList.toggle("crystal-starfield-open", open);
        document.body.classList.toggle("crystal-starfield-active", open);
        if (open) {
          window.scrollTo(0, 0);
          scrollTarget = scrollSmooth = scrollCurrent = 0;
          start();
        } else {
          stop();
          window.scrollTo(0, 0);
        }
      };
      const onVisibility = () => { if (document.hidden) stop(); else start(); };
      const onReduced = event => {
        reducedMotion = event.matches;
        stop();
        if (reducedMotion) render(performance.now());
        else start();
      };

      window.addEventListener("mousemove", onMove, { passive: true });
      window.addEventListener("mouseout", onOut, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      document.addEventListener("vha-crystal-mode-change", onMode);
      reduced.addEventListener?.("change", onReduced);
      canvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        failed = true;
        stop();
        document.body.classList.remove("crystal-starfield-active");
        document.documentElement.classList.remove("crystal-starfield-open");
        canvas.remove();
        scrollHost.remove();
        map.dataset.starfieldReady = "fallback";
        console.warn("[Crystal Lab] WebGL context lost; the circuit backdrop remains available.");
      });

      resize();
      map.dataset.starfieldReady = "true";
      onScroll();
      if (document.body.classList.contains("vha-crystal-open")) onMode({ detail: { open: true } });

      window.__greenDreamStarfield = Object.freeze({
        count: COUNT,
        config: CONFIG,
        layers: LAYERS,
        getState: () => ({ drift, rotation, scrollTarget, scrollCurrent, pointerActivity: pointer.activity })
      });
    } catch (error) {
      console.error("[Crystal Lab Starfield]", error);
      canvas.remove();
      scrollHost.remove();
      map.dataset.starfieldReady = "fallback";
      document.body.classList.remove("crystal-starfield-active");
      document.documentElement.classList.remove("crystal-starfield-open");
    }
  }

  document.addEventListener("vha-crystal-mode-change", event => {
    const map = document.getElementById("vha-world-map");
    if (event.detail?.open && map) mount(map);
    else {
      document.documentElement.classList.remove("crystal-starfield-open");
      document.body.classList.remove("crystal-starfield-active");
    }
  });
  document.addEventListener("vha-constellation-ready", () => {
    if (document.body.classList.contains("vha-crystal-open")) mount(document.getElementById("vha-world-map"));
  });
})();
