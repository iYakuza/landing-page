/* A one-shot, reduced-motion-aware Crystal entrance for the cinematic lab only. */
(() => {
  "use strict";
  if (window.__crystalCinemaIntroStarted) return;
  window.__crystalCinemaIntroStarted = true;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || typeof Element.prototype.animate !== "function") return;

  const animations = [];
  let started = false;
  let finished = false;
  let deadline = 0;

  const play = (element, frames, delay, duration, easing) => {
    if (!element) return;
    animations.push(element.animate(frames, {
      delay, duration, easing, fill: "both"
    }));
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    if (deadline) window.clearTimeout(deadline);
    for (const animation of animations) {
      try { animation.cancel(); } catch {}
    }
    animations.length = 0;
  };

  const start = () => {
    if (started || finished || reduced.matches) return;
    started = true;
    const phone = window.matchMedia("(max-width: 599px)").matches;
    const factor = phone ? .86 : 1;
    const brand = document.querySelector(".crystal-cinema-brand");
    const back = document.querySelector(".crystal-cinema-back");
    const exit = document.querySelector(".crystal-cinema-exit");
    const eyebrow = document.querySelector(".crystal-cinema-eyebrow");
    const titleLines = [...document.querySelectorAll(".crystal-cinema-line > span")];
    const copy = document.querySelector(".crystal-cinema-copy");
    const cta = document.querySelector(".crystal-cinema-cta");
    const stats = [...document.querySelectorAll(".crystal-cinema-stats > *")];
    const crystal = document.querySelector("#vha-viewer-tools .vha-map-toggle");

    const scale = v => v * factor;
    play(brand,[{opacity:0,transform:"scale(.9)"},{opacity:1,transform:"scale(1)"}],0,scale(700),"cubic-bezier(.16,1,.3,1)");
    for (const [index,element] of [back,exit].entries()) {
      play(element,[{opacity:0,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],scale(120+index*55),scale(620),"cubic-bezier(.22,1,.36,1)");
    }
    play(eyebrow,[{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],scale(250),scale(650),"cubic-bezier(.22,1,.36,1)");
    titleLines.forEach((element,index) => play(
      element,[{transform:"translateY(120%)"},{transform:"translateY(0)"}],
      scale(340+index*90),scale(980),"cubic-bezier(.22,.85,.24,1)"
    ));
    play(copy,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}],scale(740),scale(720),"cubic-bezier(.22,1,.36,1)");
    play(cta,[{opacity:0,clipPath:"inset(0 100% 0 0)"},{opacity:1,clipPath:"inset(0 0 0 0)"}],scale(900),scale(700),"cubic-bezier(.16,1,.3,1)");
    stats.forEach((element,index) => play(
      element,[{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],
      scale(980+index*85),scale(640),"cubic-bezier(.22,1,.36,1)"
    ));
    play(crystal,[{opacity:0,transform:"scale(.82)"},{opacity:1,transform:"scale(1)"}],scale(920),scale(700),"cubic-bezier(.16,1,.3,1)");

    deadline = window.setTimeout(finish,4000);
    Promise.all(animations.map(animation => animation.finished.catch(() => null))).then(finish);
  };

  const fontReady = document.fonts?.ready || Promise.resolve();
  Promise.race([
    Promise.resolve(fontReady).catch(() => null),
    new Promise(resolve => window.setTimeout(resolve,1000))
  ]).then(() => window.requestAnimationFrame(start));

  reduced.addEventListener?.("change",event => {
    if (event.matches) finish();
  });
})();