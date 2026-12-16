/* Keep Crystal Lab browser state separate from the live site's saved settings. */
(() => {
  "use strict";
  const prefix="crystal-lab::";
  let allIsolated=true;
  for(const name of ["localStorage","sessionStorage"]) {
    let nativeStorage;
    try { nativeStorage=window[name]; } catch { allIsolated=false; continue; }
    if(!nativeStorage)continue;
    const native={
      getItem:nativeStorage.getItem.bind(nativeStorage),
      setItem:nativeStorage.setItem.bind(nativeStorage),
      removeItem:nativeStorage.removeItem.bind(nativeStorage),
      key:nativeStorage.key.bind(nativeStorage),
      clear:nativeStorage.clear.bind(nativeStorage)
    };
    const keys=()=> {
      const found=[];
      for(let i=0;i<nativeStorage.length;i++) {
        const key=native.key(i);
        if(key&&key.startsWith(prefix))found.push(key.slice(prefix.length));
      }
      return found;
    };
    const facade={
      get length(){return keys().length;},
      key(index){return keys()[index]??null;},
      getItem(key){return native.getItem(prefix+String(key));},
      setItem(key,value){native.setItem(prefix+String(key),String(value));},
      removeItem(key){native.removeItem(prefix+String(key));},
      clear(){for(const key of keys())native.removeItem(prefix+key);}
    };
    try {
      Object.defineProperty(window,name,{configurable:true,enumerable:true,value:facade});
      if(window[name]!==facade)throw new Error(name+" could not be isolated");
    } catch(error) {
      // Fallback for browsers that do not allow replacing the Window storage property.
      try {
        Object.defineProperties(nativeStorage,{
          getItem:{configurable:true,value:key=>native.getItem(prefix+String(key))},
          setItem:{configurable:true,value:(key,value)=>native.setItem(prefix+String(key),String(value))},
          removeItem:{configurable:true,value:key=>native.removeItem(prefix+String(key))},
          clear:{configurable:true,value:()=>{for(const key of keys())native.removeItem(prefix+key);}}
        });
      } catch(fallbackError) {
        allIsolated=false;
        console.error("[Crystal Lab] Browser storage could not be isolated.",fallbackError);
      }
    }
  }
  document.documentElement.dataset.crystalLabStorage=allIsolated?"isolated":"not-isolated";
})();
