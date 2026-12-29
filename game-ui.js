/* Shared site entry point. The Crystal runtime owns navigation and tools. */
(() => {
  if (window.__vhaCrystalBootstrap) return;
  window.__vhaCrystalBootstrap = true;
  const script = document.createElement("script");
  script.src = "/landing-page/shared/crystal/crystal-loader.js?v=20261215-old-school-choice-1";
  script.async = false;
  document.head.appendChild(script);
  const deck = document.createElement("script");
  deck.src = "/landing-page/shared/cyberdeck.js?v=20261229-parent-child-v1";
  deck.defer = true;
  document.head.appendChild(deck);
})();