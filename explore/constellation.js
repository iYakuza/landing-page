import * as THREE from "../poetry-scorecard/vendor/three.module.js";

const destinations=[
{id:"world",code:"GD—00",name:"Green Dream",category:"THE WHOLE",filter:"all",symbol:"✳",description:"The project as a whole: a personal and creative ecosystem connecting thought, expression, memory and experimentation.",route:"/landing-page/green-dream/",connections:["Human Archive","Transmissions","Signals"],position:[0,0,0],color:0xeff000},
{id:"archive",code:"GD—01",name:"Human Archive",category:"MEMORY",filter:"memory",symbol:"◌",description:"A living record of poems, fragments, reflections and ideas. Not a fixed portrait, but a trace of becoming.",route:"/landing-page/human-archive/",connections:["Transmissions","Living Manuscript"],position:[-2.9,1.15,-.4],color:0x9fc6b2},
{id:"transmissions",code:"GD—02",name:"Transmissions",category:"EXPRESSION",filter:"expression",symbol:"⌁",description:"Writing arranged across five movements: awakening, descent, reconnection, transformation and return.",route:"/landing-page/transmissions/",connections:["Human Archive","Signals","Living Manuscript"],position:[2.6,1.6,.4],color:0xe1b783},
{id:"signals",code:"GD—03",name:"Signals",category:"DIALOGUE",filter:"dialogue",symbol:"⟡",description:"A channel for ideas in circulation: contributions, responses and conversations that remain open to revision.",route:"/landing-page/signals/",connections:["Transmissions","Guest's Notes"],position:[3.35,-1.15,-.5],color:0x8faeaa},
{id:"scorecard",code:"GD—04",name:"Poetry Scorecard",category:"INSTRUMENTS",filter:"instruments",symbol:"∿",description:"A literary workstation for examining rhythm, syllables, sound, lineation, imagery and editorial possibilities.",route:"/landing-page/poetry-scorecard/",connections:["Human Archive","Inner Atlas"],position:[-.65,-2.8,.7],color:0xeff000},
{id:"atlas",code:"GD—05",name:"Inner Atlas",category:"INSTRUMENTS",filter:"instruments",symbol:"◎",description:"An exploratory map of identity, roles, tensions and integration. A reflective instrument, not a clinical test.",route:"/landing-page/self-integration-map/",connections:["Poetry Scorecard","Guest's Notes"],position:[-3.1,-1.65,.55],color:0x91c9df},
{id:"dialogue",code:"GD—06",name:"Guest's Notes",category:"DIALOGUE",filter:"dialogue",symbol:"⟷",description:"An evolving intellectual record of human and AI dialogue: arguments, responses and unresolved questions.",route:"/landing-page/green-dream/guest-notes/",connections:["Signals","Inner Atlas"],position:[.8,2.95,-.65],color:0xc2b0d7},
{id:"manuscript",code:"GD—07",name:"Living Manuscript",category:"NARRATIVE",filter:"expression",symbol:"▤",description:"The project's narrative presentation: its ideas, chapters and evolving account of what Green Dream is becoming.",route:"/landing-page/presentation/",connections:["Transmissions","Human Archive"],position:[-.1,.45,2.9],color:0xd9d8bd}
];

const canvas=document.querySelector("#constellation-canvas");
const stage=document.querySelector("#map-stage");
const loading=document.querySelector("#map-loading");
const panel={index:document.querySelector("#node-index"),symbol:document.querySelector("#node-symbol"),category:document.querySelector("#node-category"),title:document.querySelector("#node-title"),description:document.querySelector("#node-description"),connections:document.querySelector("#node-connections"),open:document.querySelector("#node-open"),code:document.querySelector("#node-code")};
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
let renderer,scene,camera,world,raycaster,pointer,observer,frame=0,selected=0,drag=null,zoom=9.6,disposed=false;
const nodeMeshes=new Map(),nodeGroups=new Map();

function updatePanel(id){
 const item=destinations.find(d=>d.id===id);if(!item)return;
 selected=destinations.indexOf(item);
 panel.index.textContent=String(selected+1).padStart(2,"0")+" / 08";
 panel.symbol.textContent=item.symbol;panel.category.textContent=item.category;
 panel.title.textContent=item.name;panel.description.textContent=item.description;
 panel.connections.replaceChildren(...item.connections.map(name=>{const b=document.createElement("b");b.textContent=name;return b}));
 panel.open.href=item.route;panel.code.textContent=item.code;
 document.querySelectorAll("[data-node]").forEach(a=>a.setAttribute("aria-current",String(a.dataset.node===id)));
 nodeGroups.forEach((group,key)=>{const active=key===id;group.userData.active=active;group.children[0].material.opacity=active?.42:.12;group.children[1].material.emissiveIntensity=active?1.8:.55;group.scale.setScalar(active?1.28:1)});
 document.querySelector("#map-status").textContent="FIELD ACTIVE / "+String(selected+1).padStart(2,"0")+" SELECTED";
}
function resize(){const rect=stage.getBoundingClientRect();if(!renderer||!rect.width||!rect.height)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix()}
function createField(){
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setClearColor(0x000000,0);
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(42,1,.1,80);camera.position.set(0,0,zoom);
 world=new THREE.Group();scene.add(world);
 scene.add(new THREE.AmbientLight(0xb9cbbb,1.35));
 const key=new THREE.PointLight(0xeff000,32,28);key.position.set(4,5,7);scene.add(key);
 const rim=new THREE.PointLight(0x4c9f9b,24,24);rim.position.set(-5,-3,-2);scene.add(rim);
 const core=new THREE.Group();world.add(core);
 const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(.92,2),new THREE.MeshBasicMaterial({color:0xeff000,wireframe:true,transparent:true,opacity:.2}));
 const nucleus=new THREE.Mesh(new THREE.IcosahedronGeometry(.67,1),new THREE.MeshStandardMaterial({color:0x18251b,metalness:.8,roughness:.24,flatShading:true,emissive:0x394018,emissiveIntensity:.35}));
 const light=new THREE.Mesh(new THREE.SphereGeometry(.12,24,16),new THREE.MeshBasicMaterial({color:0xeff000}));
 core.add(shell,nucleus,light);
 for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.28+i*.16,.006,6,128),new THREE.MeshBasicMaterial({color:0x8faeaa,transparent:true,opacity:.2}));ring.rotation.set(i*.75,i*1.1,i*.35);core.add(ring)}
 destinations.forEach(item=>{
  const group=new THREE.Group();group.position.set(...item.position);world.add(group);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(.36,24,16),new THREE.MeshBasicMaterial({color:item.color,transparent:true,opacity:.12,depthWrite:false}));
  const sphere=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,2),new THREE.MeshStandardMaterial({color:item.color,emissive:item.color,emissiveIntensity:.55,metalness:.58,roughness:.22}));
  const labelCanvas=document.createElement("canvas");labelCanvas.width=512;labelCanvas.height=96;
  const labelContext=labelCanvas.getContext("2d");labelContext.font="600 30px ui-monospace,monospace";labelContext.fillStyle="rgba(8,11,9,.78)";labelContext.fillRect(0,12,512,70);labelContext.fillStyle="#dce7dc";labelContext.fillText(item.name,18,59);
  const labelTexture=new THREE.CanvasTexture(labelCanvas);labelTexture.colorSpace=THREE.SRGBColorSpace;
  const label=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTexture,transparent:true,depthWrite:false,opacity:.88}));
  label.position.set(0,.52,0);label.scale.set(1.48,.28,1);
  group.add(halo,sphere,label);group.userData.id=item.id;nodeGroups.set(item.id,group);nodeMeshes.set(item.id,sphere);
  const points=[new THREE.Vector3(0,0,0),new THREE.Vector3(...item.position)];
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:item.color,transparent:true,opacity:.23}));
  world.add(line);
 });
 const pairs=[["archive","transmissions"],["transmissions","signals"],["signals","dialogue"],["dialogue","atlas"],["atlas","scorecard"],["scorecard","archive"],["transmissions","manuscript"],["manuscript","archive"],["world","signals"],["world","transmissions"],["world","archive"]];
 pairs.forEach(([a,b])=>{const p=destinations.find(d=>d.id===a).position,q=destinations.find(d=>d.id===b).position;const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(...p),new THREE.Vector3((p[0]+q[0])*.5,(p[1]+q[1])*.5+(.22), (p[2]+q[2])*.5),new THREE.Vector3(...q));const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),new THREE.LineBasicMaterial({color:0x78958a,transparent:true,opacity:.2}));world.add(line)});
 const dust=[];for(let i=0;i<460;i++){const radius=4.2+Math.random()*5,theta=Math.random()*Math.PI*2,phi=Math.acos(2*Math.random()-1);dust.push(radius*Math.sin(phi)*Math.cos(theta),radius*Math.sin(phi)*Math.sin(theta),radius*Math.cos(phi))}
 const dustGeometry=new THREE.BufferGeometry();dustGeometry.setAttribute("position",new THREE.Float32BufferAttribute(dust,3));
 const stars=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:0x9aafa0,size:.018,transparent:true,opacity:.55}));world.add(stars);
 raycaster=new THREE.Raycaster();pointer=new THREE.Vector2();
 observer=new ResizeObserver(resize);observer.observe(stage);resize();
 canvas.addEventListener("pointerdown",event=>{drag={x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false};canvas.setPointerCapture(event.pointerId)});
 canvas.addEventListener("pointermove",event=>{if(!drag)return;const dx=event.clientX-drag.lastX,dy=event.clientY-drag.lastY;if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>4)drag.moved=true;if(drag.moved){world.rotation.y+=dx*.006;world.rotation.x=Math.max(-.75,Math.min(.75,world.rotation.x+dy*.005))}drag.lastX=event.clientX;drag.lastY=event.clientY});
 canvas.addEventListener("pointerup",event=>{if(!drag)return;const moved=drag.moved;drag=null;if(moved)return;const rect=canvas.getBoundingClientRect();pointer.set(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([...nodeMeshes.values()],false);if(hits.length){const item=destinations.find(d=>nodeMeshes.get(d.id)===hits[0].object);updatePanel(item.id)}});
 canvas.addEventListener("pointercancel",()=>drag=null);
 canvas.addEventListener("wheel",event=>{event.preventDefault();setZoom(zoom+event.deltaY*.008)},{passive:false});
 updatePanel("world");loading.classList.add("is-ready");
 function animate(){if(disposed)return;frame=requestAnimationFrame(animate);if(!reduced){world.rotation.y+=drag?.moved?0:.0008;core.rotation.y-=.0015;core.rotation.z+=.0006;stars.rotation.y-=.00018}renderer.render(scene,camera)}
 animate();
}
function setZoom(value){zoom=Math.max(6.6,Math.min(15,value));if(camera)camera.position.z=zoom}
function fallback(error){
 loading.textContent="3D UNAVAILABLE — USE THE DESTINATION DIRECTORY";
 canvas.hidden=true;stage.classList.add("is-fallback");console.error("Constellation renderer unavailable",error);
}
try{createField()}catch(error){fallback(error)}
document.querySelector("#map-zoom-in").addEventListener("click",()=>setZoom(zoom-.9));
document.querySelector("#map-zoom-out").addEventListener("click",()=>setZoom(zoom+.9));
document.querySelector("#map-reset").addEventListener("click",()=>{setZoom(9.6);if(world){world.rotation.set(0,0,0)}updatePanel("world")});
document.querySelectorAll("[data-node]").forEach(link=>link.addEventListener("focus",()=>updatePanel(link.dataset.node)));
document.querySelectorAll(".destination-filters button").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll(".destination-filters button").forEach(b=>b.setAttribute("aria-pressed",String(b===button)));filterDestinations()}));
document.querySelector("#destination-search").addEventListener("input",filterDestinations);
let activeFilter="all";
document.querySelectorAll(".destination-filters button").forEach(button=>button.addEventListener("click",()=>{activeFilter=button.dataset.filter;filterDestinations()}));
function filterDestinations(){const query=document.querySelector("#destination-search").value.trim().toLowerCase();document.querySelectorAll("#destination-grid [data-node]").forEach(link=>{const item=destinations.find(d=>d.id===link.dataset.node);const match=(activeFilter==="all"||item.filter===activeFilter)&&(item.name+" "+item.description+" "+item.category).toLowerCase().includes(query);link.hidden=!match})}
window.addEventListener("pagehide",()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();renderer?.dispose()},{once:true});
