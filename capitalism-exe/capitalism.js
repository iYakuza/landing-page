(() => {
"use strict";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
let reduced = prefersReduced.matches;
let currentClass = "oligo", activeTab = "mechanism";
let xp = 0, visited = new Set(), rewards = new Set(), unlocked = new Set(["oligo-1","turbo-1","turbat-1"]);
let introFinished = false, bootFrame = 0;
const classOrder = ["oligo","turbo","turbat"];
const profiles = {
 oligo:{
  code:"GD–OLG",index:"DOSSIER // 01",name:"OLIGOPHRENIC",caption:"THE FEEDBACK LOOP",symbol:"∿",tags:["COORDINATION FAILURE","SHORT-TERM INCENTIVES","SYSTEMIC PARADOX"],
  title:"The system that eats its own logic.",
  thesis:"A satirical label for a system where individually rational decisions can add up to collectively irrational outcomes—especially when short-term incentives quietly sabotage long-term capacity. The absurdity emerges between the decisions, not from a diagnosis of the people making them.",
  mechanism:"A company optimises labour costs. Workers lose purchasing power. Demand weakens. The company searches for further efficiencies. The cycle can reproduce itself even when every actor is responding rationally to their own constraints. The key mechanic is a feedback loop: the system's local incentives undermine its collective conditions for success.",
  example:"A business celebrates a leaner payroll while the wider economy struggles with low wages, weak training and limited room for workers to build purchasing power or skills. The spreadsheet says “efficiency”. The social balance sheet asks: for whom, and for how long?",
  evidence:[
   ["LOW-PAY / JOB QUALITY","The European Commission's 2026 country report says Romania has a considerably higher share of low-wage earners than the EU average and one of the highest in-work poverty rates in the EU, even after social transfers. <a href='https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en' target='_blank' rel='noopener noreferrer'>Country report ↗</a>"],
   ["SKILLS BOTTLENECK","Adult participation in learning remains low, including among employed people. The Commission identifies this as a constraint on skills development, career progression and potentially productivity growth."],
   ["PRODUCTIVITY SLOWDOWN","Average real labour productivity growth slowed from about 4.5% a year in 2015–2019 to around 2% in 2020–2025. This trend has multiple possible causes; it does not prove this metaphor."]
  ],
  counter:"Low wages and weak training are real concerns, but they do not prove every employer is irrational or the whole economy is dysfunctional. Productivity, wages and investment are influenced by sector mix, capital, education, institutions and global demand. “Oligophrenic” is a deliberately provocative metaphor for coordination failure—not a clinical term or established economic school."
 },
 turbo:{
  code:"GD–TUR",index:"DOSSIER // 02",name:"TURBO",caption:"THE ACCELERATOR",symbol:"⟫",tags:["MARKET SPEED","COMPETITIVE PRESSURE","UNEQUAL ADAPTATION"],
  title:"The market with its foot down.",
  thesis:"Turbo-capitalism names an intensified form of market competition: faster capital flows, restructuring, global supply chains and relentless pressure to improve returns. The engine is speed. The question is who gets to set the brakes—and who is left trying to catch up.",
  mechanism:"Firms compete across borders, reorganise supply chains and chase productivity. The pressure can reward innovation and investment. It can also shift risk onto workers, communities and public institutions when adjustment moves faster than protections, skills and infrastructure. Acceleration is not automatically harmful; uneven adaptation is the tension.",
  example:"Romania's integration into European manufacturing and services has supported convergence and export capacity. Yet productivity gains are concentrated in a relatively small number of urban centres and foreign-owned manufacturing clusters. The turbo question: what happens to places and workers outside the fast lane?",
  evidence:[
   ["CONVERGENCE, WITH UNEVEN GEARS","Romania's GDP per capita rose from 44% of the EU average at EU accession to close to 80% in 2024. The Commission also identifies persistent regional disparities. <a href='https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en' target='_blank' rel='noopener noreferrer'>Country report ↗</a>"],
   ["A TWO-SPEED DIGITAL ECONOMY","In 2025, about 44% of Romanian SMEs had at least basic digital intensity, compared with 71% across EU SMEs. High or very high digital intensity was 21.7% in Romania versus 32.7% EU-wide. <a href='https://ec.europa.eu/eurostat/web/interactive-publications/digitalisation-2026' target='_blank' rel='noopener noreferrer'>Eurostat ↗</a>"],
   ["A LOW-COST ADVANTAGE—AND A CEILING","The Commission notes that Romania has relied heavily on lower labour costs and needs to shift further towards technology and innovation to move into higher-value production."]
  ],
  counter:"Acceleration is not automatically destructive. Competition, trade and investment have supported Romania's convergence and export capacity. The turbo metaphor is useful when asking whether institutions, skills and public services can adapt at the same pace—not as a claim that every market reform or foreign investment is harmful."
 },
 turbat:{
  code:"GD–RAB",index:"DOSSIER // 03",name:"TURBAT",caption:"THE RABID ENGINE",symbol:"✳",tags:["COMPULSIVE EXPANSION","ACCUMULATION","SHORT-TERMISM"],
  title:"The engine that won't switch off.",
  thesis:"Not a textbook category—a street-level diagnosis of compulsive expansion. Growth stops being a means and becomes a reflex. Accumulation keeps running even when the social costs are visible. Unlike turbo, which describes speed, turbat adds compulsion and aggression.",
  mechanism:"The system treats every limit as an obstacle to overcome: more output, more consumption, more extraction, more leverage, more targets. It can keep moving long after the original purpose has become unclear. The distinguishing mechanic is not simply speed; it is the inability—or refusal—to recognise a stopping condition.",
  example:"Households face price pressure and weaker real disposable income; public budgets tighten; firms navigate uncertain demand and shifting costs. The satirical 'rabid engine' captures the feeling of a system lurching between expansion and emergency braking—not proof that one actor controls the whole cycle.",
  evidence:[
   ["PRICE PRESSURE","The European Commission's 2026 report says HICP inflation reached 8.6% at the end of 2025, with VAT and excise increases and the end of electricity price caps among the main drivers. <a href='https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en' target='_blank' rel='noopener noreferrer'>Country report ↗</a>"],
   ["FISCAL EMERGENCY BRAKING","The Commission's 2026 analysis describes a 2025 government deficit of around 7.9% of GDP and a projected decline to around 6.2% in 2026. Fiscal indicators are not a direct measure of private-sector behaviour."],
   ["VOLATILITY AS FRICTION","The Commission identifies policy predictability, administrative capacity and public procurement competition as persistent business-environment challenges that can make long-term investment harder."]
  ],
  counter:"The metaphor captures a mood, not a measurable national trait. Inflation has multiple drivers; fiscal deficits reflect policy choices, shocks and structural factors; growth and investment can improve living standards. Calling the system “turbat” is a critical interpretation of recurring pressure and short-termism, not a causal explanation of Romania's macroeconomic data."
 }
};
const attributes = [
 ["COORDINATION","Ability to align incentives",[5,2,1]],
 ["ACCELERATION","Pressure to move faster",[2,5,4]],
 ["ACCUMULATION","Drive to expand / capture",[2,4,5]],
 ["DISTRIBUTION","Attention to who benefits",[1,2,1]],
 ["ADAPTABILITY","Capacity to change course",[1,4,2]],
 ["FEEDBACK","Self-reinforcing loops",[5,3,4]]
];
const matrix = [
 ["PRIMARY ENGINE","Misaligned incentives","Competitive acceleration","Compulsive expansion"],
 ["TIME HORIZON","Short-term wins erode the future","Speed outruns adaptation","No natural stopping point"],
 ["CENTRAL QUESTION","Why does the whole fail when parts optimise?","Who can keep up—and who sets the brakes?","When does growth become compulsion?"],
 ["SIGNATURE RISK","Coordination failure","Uneven adjustment","Externalised costs"],
 ["POTENTIAL UPSIDE","Coordination can be redesigned","Innovation, investment, convergence","Scale can create capacity"],
 ["ROMANIAN SIGNAL","Job quality and skills gaps","Regional and digital divides","Price / fiscal pressure (not proof of cause)"]
];
const metrics = [
 {label:"BASIC DIGITAL INTENSITY",year:"SMEs · 2025",ro:44,eu:71,max:100,unit:"%",note:"Romania vs EU average. Progress from under 27% in 2023.",source:"Eurostat 2026",url:"https://ec.europa.eu/eurostat/web/interactive-publications/digitalisation-2026"},
 {label:"HIGH / VERY HIGH DIGITAL",year:"SMEs · 2025",ro:21.7,eu:32.7,max:40,unit:"%",note:"Advanced digital intensity. Romania remains below the EU average.",source:"European Commission 2026",url:"https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en"},
 {label:"EMPLOYMENT RATE",year:"Population 20–64 · 2025",ro:69,eu:76.1,max:100,unit:"%",note:"Romania vs EU average. Labour market participation remains lower.",source:"European Commission 2026",url:"https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en"},
 {label:"SME VALUE ADDED / WORKER",year:"2024 · EUR",ro:27200,eu:54000,max:60000,unit:"€",note:"Average value added per employed person: roughly half the EU level.",source:"European Commission 2026",url:"https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en"},
 {label:"REGIONAL EMPLOYMENT",year:"2025 · 20–64",ro:81.1,eu:61.7,max:100,unit:"%",note:"București-Ilfov vs Sud-Vest Oltenia. A within-country comparison.",source:"Eurostat",url:"https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Labour_market_statistics_at_regional_level",labels:["BUCHAREST","S-V OLTENIA"]},
 {label:"PRODUCTIVITY GROWTH",year:"Annual average · Romania",ro:4.5,eu:2,max:5,unit:"%",note:"2015–19 vs 2020–25. Period comparison, not Romania vs EU.",source:"European Commission 2026",url:"https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en",labels:["2015–19","2020–25"]}
];
const skills = {
 oligo:[
  {id:"oligo-1",name:"INCENTIVE MAPPING",hint:"Find the local reward",cost:0,icon:"⌘",detail:"Start with the incentive, not the villain. Ask what each actor is rewarded for, what they can control, and which costs fall outside their decision."},
  {id:"oligo-2",name:"FEEDBACK LOOPS",hint:"Trace the second-order effect",cost:15,icon:"⟲",detail:"Map the loop: cost cutting → lower purchasing power → weaker demand → more cost cutting. A loop is a hypothesis; test each link before calling it causal."},
  {id:"oligo-3",name:"COORDINATION FAILURE",hint:"Find the missing alignment",cost:20,icon:"⌬",detail:"Look for the institution, agreement or shared investment that could align otherwise rational actors: training, bargaining, infrastructure, standards or predictable policy."}
 ],
 turbo:[
  {id:"turbo-1",name:"COMPETITIVE PRESSURE",hint:"Identify the accelerator",cost:0,icon:"»",detail:"Track what is speeding up: capital, supply chains, product cycles, technology adoption or labour reorganisation. Do not treat all speed as progress."},
  {id:"turbo-2",name:"ADAPTATION GAP",hint:"Who can keep up?",cost:15,icon:"⇢",detail:"Compare the pace of market change with the pace of training, infrastructure, regulation and regional adjustment. The gap—not competition alone—is often where costs concentrate."},
  {id:"turbo-3",name:"VALUE-CHAIN POSITION",hint:"Who captures the margin?",cost:20,icon:"⌁",detail:"Ask whether domestic firms and workers move into higher-value tasks, own intellectual property, develop suppliers and retain a larger share of the value created."}
 ],
 turbat:[
  {id:"turbat-1",name:"GROWTH IMPERATIVE",hint:"Spot the endless target",cost:0,icon:"✳",detail:"Identify where 'more' becomes the default objective: output, consumption, extraction, leverage, market share or quarterly returns. Ask what would count as enough."},
  {id:"turbat-2",name:"EXTERNALISED COSTS",hint:"Find the unpaid invoice",cost:15,icon:"◉",detail:"Follow costs beyond the balance sheet: health, unpaid care, environmental damage, public infrastructure, household debt or future fiscal obligations."},
  {id:"turbat-3",name:"STOPPING CONDITIONS",hint:"Define the brake",cost:20,icon:"⏻",detail:"A system needs limits: solvency, ecological thresholds, worker protections, fiscal rules, competition policy and democratic accountability. A brake is not the enemy of motion."}
 ]
};
const rewardsByTab = {mechanism:20,romania:25,counter:15};
function updateProgress(){
 const level=Math.floor(xp/100)+1, next=level*100, progress=xp%100;
 $("#xp-value").textContent=xp;$("#next-xp").textContent=next;$("#xp-fill").style.width=progress+"%";$("#level-value").textContent=String(level).padStart(2,"0");
 $("#rank-label").textContent=level>=3?"SYSTEMS CARTOGRAPHER":level>=2?"INCENTIVE DETECTIVE":"UNLICENSED OBSERVER";
 $("#tree-xp").textContent=xp+" XP";$("#unlocked-count").textContent=unlocked.size+"/9";
}
function award(key,amount){if(rewards.has(key))return;rewards.add(key);xp+=amount;updateProgress();const reward=$(".xp-reward",$("#panel-"+activeTab));if(reward){reward.classList.add("reward-flash");setTimeout(()=>reward.classList.remove("reward-flash"),650)}}
function showView(name){
 $("#dashboard").hidden=false;$("#dossier").hidden=true;$("#finale").hidden=true;
 $$(".view-panel").forEach(p=>{const active=p.id==="panel-"+name;p.hidden=!active;p.classList.toggle("active",active)});
 $$(".nav-tab").forEach(b=>{const active=b.dataset.view===name;b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});
 if(name==="tree")renderTrees();
 if(name==="attributes")renderAttributes();
 if(name==="compare")renderComparison();
}
function finishIntro(){
 if(introFinished)return;
 introFinished=true;cancelAnimationFrame(bootFrame);
 $("#intro").classList.add("exit");
 window.setTimeout(()=>{$("#intro").hidden=true;$("#dashboard").hidden=false;showView("classes")},reduced?0:720);
}
function boot(){
 cancelAnimationFrame(bootFrame);introFinished=false;
 $("#enter-system").disabled=true;$("#boot-progress").style.width="0%";$("#boot-percent").textContent="00%";
 const start=performance.now(),duration=reduced?0:4300;
 const statuses=["ESTABLISHING CONNECTION","LOCATING INCENTIVE NETWORKS","LOADING ROMANIA FIELD DATA","SIMULATION READY"];
 const scenes=["A country enters the global supply chain.","The numbers rise. The gains do not land evenly.","Follow the incentive. Trace the cost.","The simulation is yours."];
 let lastScene=-1;
 function tick(now){
  const p=duration?Math.min(1,(now-start)/duration):1,n=Math.round(p*100),scene=Math.min(3,Math.floor(p*4));
  $("#boot-progress").style.width=n+"%";$("#boot-percent").textContent=String(n).padStart(2,"0")+"%";$("#boot-status").textContent=statuses[scene];
  if(scene!==lastScene){lastScene=scene;const narrative=$("#intro-narrative");narrative.classList.remove("scene-change");void narrative.offsetWidth;narrative.textContent=scenes[scene];narrative.classList.add("scene-change");document.body.dataset.scene=String(scene+1)}
  if(p<1)bootFrame=requestAnimationFrame(tick);else{$("#enter-system").disabled=false;$("#boot-line").innerHTML="CONNECTION ESTABLISHED <span>▮</span>"}
 }
 bootFrame=requestAnimationFrame(tick);
}
$("#enter-system").addEventListener("click",finishIntro);$("#skip-intro").addEventListener("click",finishIntro);
$("#motion-toggle").addEventListener("click",()=>{reduced=!reduced;document.body.classList.toggle("reduce-motion",reduced);$("#motion-toggle").setAttribute("aria-pressed",String(reduced));$("#motion-toggle").innerHTML="MOTION <b>"+(reduced?"OFF":"ON")+"</b>";if(reduced){cancelAnimationFrame(animFrame);if(!$("#enter-system").disabled)$("#boot-progress").style.width="100%";}});
$$(".nav-tab").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$$("[data-class]").forEach(b=>b.addEventListener("click",()=>openDossier(b.dataset.class)));
function openDossier(key){
 currentClass=key;visited.add(key);const p=profiles[key],d=$("#dossier");$("#dashboard").hidden=true;$("#finale").hidden=true;d.hidden=false;
 $("#dossier-index").textContent=p.index;$("#dossier-code").textContent=p.code;$("#dossier-kicker").textContent=p.caption;$("#dossier-title").textContent=p.title;$("#dossier-thesis").textContent=p.thesis;$("#dossier-symbol").textContent=p.symbol;$("#dossier-tags").replaceChildren(...p.tags.map(t=>{const s=document.createElement("span");s.textContent=t;return s}));
 d.dataset.class=key;
 $("#mechanism-copy").textContent=p.mechanism;$("#example-copy").textContent=p.example;$("#counter-copy").textContent=p.counter;
 const list=$("#evidence-list");list.replaceChildren(...p.evidence.map(([title,copy])=>{const article=document.createElement("article");article.className="evidence-item";const h=document.createElement("strong");h.textContent=title;const para=document.createElement("p");para.innerHTML=copy;article.append(h,para);return article}));
 setDossierTab("mechanism");window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});
}
function setDossierTab(tab){
 activeTab=tab;$$(".dossier-tab").forEach(b=>{const active=b.id==="tab-"+tab;b.classList.toggle("active",active);b.setAttribute("aria-selected",String(active))});
 $$(".dossier-panel").forEach(p=>p.hidden=p.id!=="panel-"+tab);
 award(currentClass+"-"+tab,rewardsByTab[tab]);
}
["mechanism","romania","counter"].forEach(tab=>{$("#tab-"+tab).addEventListener("click",()=>setDossierTab(tab));$("#tab-"+tab).addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();const order=["mechanism","romania","counter"],next=order[(order.indexOf(activeTab)+(e.key==="ArrowRight"?1:2))%3];setDossierTab(next);$("#tab-"+next).focus()}})});
$("#back-dashboard").addEventListener("click",()=>{showView("classes");$("#dossier").hidden=true});
$("#compare-from-dossier").addEventListener("click",()=>{showView("compare");$("#dossier").hidden=true});
$("#previous-class").addEventListener("click",()=>openDossier(classOrder[(classOrder.indexOf(currentClass)+2)%3]));
$("#next-class").addEventListener("click",()=>{if(visited.size===3&&currentClass==="turbat"){showFinale();return}openDossier(classOrder[(classOrder.indexOf(currentClass)+1)%3])});
function renderTrees(){
 Object.entries(skills).forEach(([branch,nodes])=>{const host=$("#tree-"+branch);host.replaceChildren(...nodes.map((node,index)=>{const isUnlocked=unlocked.has(node.id),prev=index===0||unlocked.has(nodes[index-1].id),canUnlock=!isUnlocked&&prev&&xp>=node.cost;const b=document.createElement("button");b.type="button";b.className="tree-node "+(isUnlocked?"is-unlocked":canUnlock?"is-available":"is-locked");b.disabled=!isUnlocked&&!canUnlock;b.innerHTML='<span class="node-icon" aria-hidden="true">'+node.icon+'</span><span><strong>'+node.name+'</strong><small>'+node.hint+'</small></span><span class="node-cost">'+(isUnlocked?"UNLOCKED":node.cost+" XP")+'</span>';b.addEventListener("click",()=>{if(!isUnlocked){xp-=node.cost;unlocked.add(node.id);updateProgress();renderTrees()}showSkill(node)});return b}))});
}
function showSkill(node){const box=$("#unlock-detail");box.innerHTML='<span class="detail-kicker">INTEL ARCHIVE // '+node.id.toUpperCase()+'</span><b>'+node.name+'</b><p>'+node.detail+'</p>'}
function renderAttributes(){
 const host=$("#attribute-chart"),names=["oligo","turbo","turbat"];
 host.replaceChildren(...attributes.map(([name,desc,values])=>{
  const row=document.createElement("div");row.className="attribute-row";
  const label=document.createElement("div");label.className="attribute-label";
  const heading=document.createElement("strong");heading.textContent=name;
  const detail=document.createElement("small");detail.textContent=desc;label.append(heading,detail);
  const bars=document.createElement("div");bars.className="attribute-bars";
  values.forEach((value,index)=>{
   const bar=document.createElement("div");bar.className="attribute-bar";
   const faction=document.createElement("span");faction.textContent=["OLIGO","TURBO","TURBAT"][index];
   const track=document.createElement("i"),fill=document.createElement("b");fill.className="tone-"+names[index];fill.style.width=(value*20)+"%";track.append(fill);
   const score=document.createElement("em");score.textContent=value+"/5";bar.append(faction,track,score);bars.append(bar);
  });
  row.append(label,bars);return row;
 }));
}
function renderComparison(){
 $("#matrix-body").replaceChildren(...matrix.map(row=>{const tr=document.createElement("tr");row.forEach((value,i)=>{const cell=document.createElement(i===0?"th":"td");cell.textContent=value;tr.append(cell)});return tr}));
 const host=$("#metric-grid"),fmt=m=>m.unit==="€"?(m/1000).toFixed(1)+"k":m+"%";
 host.replaceChildren(...metrics.map(metric=>{
  const card=document.createElement("article");card.className="metric-card";
  const label=document.createElement("span");label.textContent=metric.label;
  const headline=document.createElement("strong");headline.textContent=fmt(metric.ro)+" vs "+fmt(metric.eu);
  const period=document.createElement("small");period.textContent=metric.year;
  const bars=document.createElement("div");bars.className="metric-bars";
  const labels=metric.labels||["ROMANIA","EU AVG"];
  [[metric.ro,labels[0],"metric-ro"],[metric.eu,labels[1],"metric-eu"]].forEach(([value,name,tone])=>{
   const line=document.createElement("div");line.className="metric-line";
   const title=document.createElement("span");title.textContent=name;
   const track=document.createElement("i"),fill=document.createElement("b");fill.className=tone;fill.style.width=(value/metric.max*100)+"%";track.append(fill);
   const amount=document.createElement("em");amount.textContent=fmt(value);line.append(title,track,amount);bars.append(line);
  });
  const note=document.createElement("p");note.textContent=metric.note;
  const source=document.createElement("a");source.href=metric.url;source.target="_blank";source.rel="noopener noreferrer";source.textContent=metric.source+" ↗";
  card.append(label,headline,period,bars,note,source);return card;
 }));
}
function showFinale(){$("#dashboard").hidden=true;$("#dossier").hidden=true;$("#finale").hidden=false;$("#final-xp").textContent=xp;$("#final-unlocks").textContent=unlocked.size+"/9";window.scrollTo({top:0,behavior:reduced?"auto":"smooth"})}
$("#restart").addEventListener("click",()=>{xp=0;visited=new Set();rewards=new Set();unlocked=new Set(["oligo-1","turbo-1","turbat-1"]);updateProgress();$("#finale").hidden=true;$("#intro").hidden=false;$("#intro").classList.remove("exit");$("#boot-line").innerHTML="BOOT SEQUENCE INITIATED <span>▮</span>";showView("classes");$("#dashboard").hidden=true;window.scrollTo(0,0);boot()});
const canvas=$("#world"),ctx=canvas.getContext("2d");let w=0,h=0,particles=[],animFrame=0,lastDraw=0;
function resize(){const dpr=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);let seed=2026;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};particles=Array.from({length:Math.min(100,Math.floor(w*h/11500))},()=>({x:rand()*w,y:rand()*h,r:rand()*1.25+.25,a:rand()*.45+.06,s:rand()*.22+.04,phase:rand()*6.28}))}
function draw(now){if(document.hidden||reduced)return;animFrame=requestAnimationFrame(draw);if(now-lastDraw<32)return;lastDraw=now;ctx.clearRect(0,0,w,h);for(const p of particles){const pulse=.65+Math.sin(now*.00055+p.phase)*.35;ctx.fillStyle="rgba(210,226,207,"+(p.a*pulse)+")";ctx.fillRect(p.x,p.y,p.r,p.r);p.y-=p.s;if(p.y<0)p.y=h}}
function startCanvas(){cancelAnimationFrame(animFrame);if(!reduced)animFrame=requestAnimationFrame(draw)}
window.addEventListener("resize",()=>{resize();startCanvas()},{passive:true});document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(animFrame);else startCanvas()});prefersReduced.addEventListener?.("change",e=>{reduced=e.matches;document.body.classList.toggle("reduce-motion",reduced);startCanvas()});
resize();startCanvas();updateProgress();document.body.classList.toggle("reduce-motion",reduced);$("#motion-toggle").setAttribute("aria-pressed",String(reduced));$("#motion-toggle").innerHTML="MOTION <b>"+(reduced?"OFF":"ON")+"</b>";boot();
})();