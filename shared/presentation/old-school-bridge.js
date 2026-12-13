/* Apply a saved Old School layout to the standalone manuscript without loading Crystal. */
(() => {
  let selected="";
  try{selected=localStorage.getItem("vha-mood-preset-v2")||"";}catch{return;}
  if(selected!=="old-school")return;
  document.documentElement.dataset.vhaMood="old-school";
  const base="/landing-page/shared/crystal/tools/";
  const version="20261213-old-school-sitewide-1";
  const stylesheet=document.createElement("link");
  stylesheet.rel="stylesheet";
  stylesheet.href=base+"mood.css?v="+version;
  stylesheet.onload=()=>{
    const script=document.createElement("script");
    script.src=base+"old-school-layout.js?v="+version;
    script.async=false;
    script.onload=()=>window.VHAOldSchoolLayout?.apply();
    document.head.appendChild(script);
  };
  document.head.appendChild(stylesheet);
})();
