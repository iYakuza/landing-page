/* VAH- Shared site entry point: one public route feeds the Crystal map and storybook. */
(() => {
  if (window.__vhaCrystalBootstrap || window.__VAHStorybookBootstrap) return;
  window.__vhaCrystalBootstrap = true;
  window.__VAHStorybookBootstrap = true;
  const load = (src) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = false;
    document.head.appendChild(script);
  };
  load('/landing-page/shared/storybook/routes.js?v=20261129-guide-v22-1');
  load('/landing-page/shared/crystal/crystal-loader.js?v=20261129-crystal-star-alignment-3');
  load('/landing-page/shared/storybook/storybook.js?v=20261129-crystal-star-alignment-3');
})();
