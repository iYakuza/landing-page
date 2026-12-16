/* Isolate this visual experiment from both production and Crystal Lab 01. */
(() => {
  "use strict";
  const prefix = "crystal-cinematic-lab::";
  let isolated = true;

  for (const name of ["localStorage","sessionStorage"]) {
    let store;
    try { store = window[name]; } catch { isolated = false; continue; }
    if (!store) continue;
    const native = {
      getItem: store.getItem.bind(store),
      setItem: store.setItem.bind(store),
      removeItem: store.removeItem.bind(store),
      key: store.key.bind(store)
    };
    const scopedKeys = () => {
      const result = [];
      for (let i=0;i<store.length;i++) {
        const key = native.key(i);
        if (key && key.startsWith(prefix)) result.push(key.slice(prefix.length));
      }
      return result;
    };
    const facade = {
      get length() { return scopedKeys().length; },
      key(index) { return scopedKeys()[index] ?? null; },
      getItem(key) { return native.getItem(prefix + String(key)); },
      setItem(key,value) { native.setItem(prefix + String(key),String(value)); },
      removeItem(key) { native.removeItem(prefix + String(key)); },
      clear() { for (const key of scopedKeys()) native.removeItem(prefix + key); }
    };
    try {
      Object.defineProperty(window,name,{configurable:true,enumerable:true,value:facade});
      if (window[name] !== facade) throw new Error(name + " could not be isolated");
    } catch (error) {
      isolated = false;
      console.error("[Crystal Cinema Lab] Storage isolation failed.",error);
    }
  }

  document.documentElement.dataset.crystalCinemaStorage = isolated ? "isolated" : "not-isolated";
})();