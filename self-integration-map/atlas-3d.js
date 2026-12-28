import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js").then(THREE => {

const DIMENSIONS=["Roluri","Identitate","Umbră","Contrarii","Proiecții","Integrare"];
const ACID=0xeff000,CYAN=0x69e8ee;
const scenes=new Map();
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function createAtlas(root){
  const canvas=root.querySelector("canvas");
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
  renderer.setClearColor(0x000000,0);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(36,1,.1,100);
  camera.position.set(0,0,10.8);
  const world=new THREE.Group();scene.add(world);
  scene.add(new THREE.AmbientLight(0xb9d8d0,1.2));
  const key=new THREE.PointLight(0xeff000,26,20);key.position.set(3,4,5);scene.add(key);
  const rim=new THREE.PointLight(0x39cbd7,22,18);rim.position.set(-4,-2,3);scene.add(rim);
  const core=new THREE.Group();world.add(core);
  const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,2),new THREE.MeshBasicMaterial({color:0x69e8ee,wireframe:true,transparent:true,opacity:.2}));
  core.add(shell);
  const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.78,1),new THREE.MeshStandardMaterial({color:0x102326,metalness:.8,roughness:.27,transparent:true,opacity:.82,flatShading:true}));
  core.add(inner);
  const center=new THREE.Mesh(new THREE.SphereGeometry(.12,24,16),new THREE.MeshStandardMaterial({color:ACID,emissive:ACID,emissiveIntensity:1.6,metalness:.25,roughness:.2}));
  core.add(center);
  const ringMaterial=new THREE.MeshBasicMaterial({color:CYAN,transparent:true,opacity:.22});
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.55+i*.19,.006,6,128),ringMaterial);ring.rotation.set(i*.8,i*1.05,i*.5);core.add(ring)}
  const nodes=[],links=[];
  DIMENSIONS.forEach((name,i)=>{
    const angle=i*Math.PI/3-Math.PI/2;
    const pos=new THREE.Vector3(Math.cos(angle)*2.65,Math.sin(angle)*2.05,(i%2?-.55:.55));
    const group=new THREE.Group();group.position.copy(pos);world.add(group);
    const halo=new THREE.Mesh(new THREE.SphereGeometry(.28,24,16),new THREE.MeshBasicMaterial({color:CYAN,transparent:true,opacity:.13}));
    const sphere=new THREE.Mesh(new THREE.IcosahedronGeometry(.16,2),new THREE.MeshStandardMaterial({color:0x9caeaa,emissive:0x142a2c,emissiveIntensity:.8,metalness:.72,roughness:.24}));
    group.add(halo,sphere);
    const lineGeometry=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),pos]);
    const line=new THREE.Line(lineGeometry,new THREE.LineBasicMaterial({color:CYAN,transparent:true,opacity:.23}));
    world.add(line);links.push(line);
    nodes.push({group,halo,sphere,index:i,score:null});
  });
  const dustGeometry=new THREE.BufferGeometry(),dust=[];
  for(let i=0;i<500;i++){const radius=3.7+Math.random()*3.8,theta=Math.random()*Math.PI*2,phi=Math.acos(2*Math.random()-1);dust.push(radius*Math.sin(phi)*Math.cos(theta),radius*Math.sin(phi)*Math.sin(theta),radius*Math.cos(phi))}
  dustGeometry.setAttribute("position",new THREE.Float32BufferAttribute(dust,3));
  const dustPoints=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:0x6a8583,size:.018,transparent:true,opacity:.52}));
  world.add(dustPoints);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  let selected=null,dragging=false,downX=0,downY=0,lastX=0,lastY=0,velocityX=0,velocityY=0;
  const state={renderer,scene,camera,world,core,nodes,links,raycaster,pointer,selected,root};
  function resize(){const rect=root.getBoundingClientRect();if(!rect.width||!rect.height)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix()}
  const observer=new ResizeObserver(resize);observer.observe(root);resize();
  function select(index){state.selected=index;nodes.forEach((node,i)=>{const active=i===index;node.sphere.material.color.setHex(active?ACID:0x9caeaa);node.sphere.material.emissive.setHex(active?ACID:0x142a2c);node.sphere.material.emissiveIntensity=active?1.5:.35;node.halo.material.opacity=active?.38:.1});links.forEach((line,i)=>line.material.opacity=index===i?.72:.16);root.querySelectorAll(".atlas-node").forEach((button,i)=>button.setAttribute("aria-pressed",String(i===index)));root.querySelector(".atlas-readout").textContent="06 NODES · "+(index===null?"00":String(index+1).padStart(2,"0"))+" ACTIVE"}
  function applyValues(values){nodes.forEach((node,i)=>{const value=values[i];node.score=value;const amount=value===null?0:Math.max(.15,value/100);node.sphere.scale.setScalar(.78+amount*.48);node.halo.scale.setScalar(.8+amount*.65);node.sphere.material.emissiveIntensity=value===null?.35:.3+amount*1.3});}
  root.querySelectorAll(".atlas-node").forEach(button=>button.addEventListener("click",()=>window.dispatchEvent(new CustomEvent("atlas:request-select",{detail:{prefix:root.dataset.atlas,index:Number(button.dataset.index)}}))));
  canvas.addEventListener("pointerdown",event=>{dragging=true;downX=lastX=event.clientX;downY=lastY=event.clientY;canvas.setPointerCapture(event.pointerId)});
  canvas.addEventListener("pointermove",event=>{if(!dragging)return;const dx=event.clientX-lastX,dy=event.clientY-lastY;world.rotation.y+=dx*.006;world.rotation.x=Math.max(-.8,Math.min(.8,world.rotation.x+dy*.005));velocityY=dx*.001;velocityX=dy*.001;lastX=event.clientX;lastY=event.clientY});
  canvas.addEventListener("pointerup",event=>{dragging=false;const moved=Math.hypot(event.clientX-downX,event.clientY-downY);if(moved>7)return;const rect=canvas.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(nodes.map(n=>n.group.children[1]),false);if(hits.length){const index=nodes.find(n=>n.sphere===hits[0].object).index;window.dispatchEvent(new CustomEvent("atlas:request-select",{detail:{prefix:root.dataset.atlas,index}}))}});
  canvas.addEventListener("pointercancel",()=>dragging=false);
  canvas.addEventListener("wheel",event=>{event.preventDefault();camera.position.z=Math.max(7,Math.min(14,camera.position.z+event.deltaY*.008))},{passive:false});
  select(null);
  let frame=0;
  function animate(){frame=requestAnimationFrame(animate);if(!dragging&&!reduced){world.rotation.y+=.0012+velocityY;world.rotation.x+=(0-world.rotation.x)*.002+velocityX;velocityX*=.96;velocityY*=.96;core.rotation.y-=.0018;core.rotation.z+=.0008;dustPoints.rotation.y-=.00025}renderer.render(scene,camera)}
  animate();
  return {select,applyValues,dispose(){cancelAnimationFrame(frame);observer.disconnect();renderer.dispose()}};
}
document.querySelectorAll("[data-atlas]").forEach(root=>{
  try{scenes.set(root.dataset.atlas,createAtlas(root))}
  catch(error){root.parentElement.classList.add("is-fallback");root.innerHTML='<p class="atlas-fallback">Modelul 3D nu a putut fi inițializat în acest browser. Harta interactivă alternativă rămâne disponibilă mai jos.</p>';console.error("Inner Atlas 3D initialization failed",error)}
});
window.addEventListener("atlas:select",event=>scenes.get(event.detail.prefix)?.select(event.detail.index));
window.addEventListener("atlas:values",event=>scenes.get(event.detail.prefix)?.applyValues(event.detail.values));
window.addEventListener("pagehide",()=>scenes.forEach(scene=>scene.dispose()));
}).catch(error=>{document.querySelectorAll("[data-atlas]").forEach(root=>{root.parentElement.classList.add("is-fallback");root.innerHTML='<p class="atlas-fallback">Modelul 3D nu a putut fi încărcat. Verifică conexiunea și reîncarcă pagina; harta de rezervă rămâne disponibilă.</p>'});console.error("Inner Atlas Three.js module failed to load",error)});
