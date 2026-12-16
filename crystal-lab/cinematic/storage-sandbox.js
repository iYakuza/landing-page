/* Keep this experiment's state separate from the live site and Crystal Lab 01. */
(() => {
  "use strict";
  const prefix = "crystal-cinematic-lab::";
  let isolated = true;

  for (const name of ["localStorage","sessionStorage"]) {
    let store;
    try { store = window[name]; } catch { isolated = false; continue; }
    if (!store) continue;

    const lengthDescriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(store),"length");
    const nativeLength = lengthDescriptor?.get ? lengthDescriptor.get.bind(store) : () => store.length;
    const native = {
      getItem: store.getItem.bind(store),
      setItem: store.setItem.bind(store),
      removeItem: store.removeItem.bind(store),
      key: store.key.bind(store),
      clear: store.clear.bind(store)
    };
    const scopedKeys = () => {
      const result = [];
      for (let i=0;i<nativeLength();i++) {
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
      try {
        Object.defineProperties(store,{
          getItem:{configurable:true,value:key=>native.getItem(prefix + String(key))},
          setItem:{configurable:true,value:(key,value)=>native.setItem(prefix + String(key),String(value))},
          removeItem:{configurable:true,value:key=>native.removeItem(prefix + String(key))},
          key:{configurable:true,value:index=>scopedKeys()[index] ?? null},
          clear:{configurable:true,value:()=>{for(const key of scopedKeys()) native.removeItem(prefix + key);}},
          length:{configurable:true,get:()=>scopedKeys().length}
        });
        if (typeof store.getItem !== "function" || store.getItem("isolation-probe") !== native.getItem(prefix + "isolation-probe")) {
          throw new Error(name + " fallback could not be verified");
        }
      } catch (fallbackError) {
        isolated = false;
        console.error("[Crystal Cinema Lab] Browser storage could not be isolated.",fallbackError);
      }
    }
  }

  document.documentElement.dataset.crystalCinemaStorage = isolated ? "isolated" : "not-isolated";
})();