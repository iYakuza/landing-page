/* One shared Crystal entry point: modules load once in dependency order. */
(() => {
  if (window.__vhaCrystalLoaderStarted) return;
  window.__vhaCrystalLoaderStarted = true;
  const base = "/landing-page/shared/crystal/";
  const sharedVersion = "20261125-media-performance-1";
  const moodVersion = "20261215-old-school-choice-1";
  const load = (src, version = sharedVersion) => new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = base + src + "?v=" + version;
    script.async = false;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Crystal module failed: " + src));
    document.head.appendChild(script);
  });
  const styles = ["crystal.css","tools/mood.css","../cyberdeck.css"].map(file => new Promise((resolve,reject) => {
    const link=document.createElement("link");
    link.rel="stylesheet";
    link.href=base+file+"?v="+moodVersion;
    link.onload=resolve;
    link.onerror=()=>reject(new Error("Crystal stylesheet failed: "+file));
    document.head.appendChild(link);
  }));
  (async () => {
    try {
      await Promise.all(styles);
      await load("runtime.js");
      await load("crystal.js", moodVersion);
      await load("tools/registry.js");
      await load("tools/constellation.js");
      await load("tools/changelog.js");
      await load("tools/star-patterns.js");
      await load("tools/radio.js");
      await load("tools/old-school-layout.js", moodVersion);
      await load("tools/mood.js", moodVersion);
      await load("tools/presentation.js");
      await load("../cyberdeck.js", "20261229-parent-child-v1");
      document.documentElement.dataset.vhaCrystalRuntime = "ready";
      window.VHACrystal?.refresh();
    } catch (error) {
      document.documentElement.dataset.vhaCrystalRuntime = "error";
      console.error("[V/A Crystal]", error);
    }
  })();
})();