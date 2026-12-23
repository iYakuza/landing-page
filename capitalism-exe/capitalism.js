(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const screens = ["gate", "selection", "dossier", "finale"].map(id => $("#" + id));
  const profiles = {
    oligo: {
      code: "GD–OLG", index: "PROFILE // 01", name: "OLIGOPHRENIC", caption: "THE FEEDBACK LOOP", symbol: "∿", pressure: "HIGH", meter: "82%",
      title: "The system that eats its own logic.",
      thesis: "A satirical label for a system where individually rational decisions can add up to collectively irrational outcomes — especially when short-term incentives quietly sabotage long-term capacity.",
      mechanism: "The company optimises labour costs. The worker loses purchasing power. Demand weakens. The company searches for further efficiencies. Nobody in the loop is necessarily behaving irrationally on their own; the absurdity emerges from the system of incentives. The joke is structural, not a diagnosis of people.",
      example: "A business celebrates a leaner payroll while the wider economy struggles with low wages, weak training and limited room for workers to build purchasing power or skills. The spreadsheet says 'efficiency'. The social balance sheet asks: for whom, and for how long?",
      evidence: [
        ["LOW-PAY REALITY", "The European Commission's 2026 Romania country report describes a considerably higher share of low-wage earners than the EU average, alongside in-work poverty that remains among the highest in the EU. <a href='https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en' target='_blank' rel='noopener noreferrer'>Read the country report ↗</a>"],
        ["SKILLS BOTTLENECK", "The same report notes low adult participation in learning, including among employed people, which can constrain skills development, career progression and productivity."],
        ["THE PRODUCTIVITY PARADOX", "The Commission reports that labour-productivity growth slowed from roughly 4.5% a year in 2015–2019 to around 2% in 2020–2025. This does not prove a single cause; it is a useful signal to examine alongside investment, skills and work quality."]
      ],
      counter: "Low wages and weak training are real concerns, but they do not prove that every employer is irrational or that the whole economy is dysfunctional. Productivity, wages and investment are influenced by sector mix, capital, education, institutions and global demand. 'Oligophrenic' is our deliberately provocative metaphor for a coordination failure — not a clinical term or an established school of economics."
    },
    turbo: {
      code: "GD–TUR", index: "PROFILE // 02", name: "TURBO", caption: "THE ACCELERATOR", symbol: "⟫", pressure: "VERY HIGH", meter: "94%",
      title: "The market with its foot down.",
      thesis: "Turbo-capitalism names the intensified version of market competition: faster capital flows, deregulation, restructuring and relentless pressure to improve returns. The engine is speed; the question is who gets to set the brakes.",
      mechanism: "Firms compete across borders, reorganise supply chains and chase productivity. The pressure can reward innovation and investment — but it can also shift risk onto workers, communities and public institutions when adjustment is faster than protections or retraining.",
      example: "Romania's integration into European manufacturing and services has created productive clusters and income convergence. Yet the Commission says productivity gains are concentrated in a relatively small number of urban centres and foreign-owned manufacturing clusters. The turbo question: what happens to places and workers outside the fast lane?",
      evidence: [
        ["CONVERGENCE, WITH UNEVEN GEARS", "Romania's GDP per capita rose from 44% of the EU average at EU accession to close to 80% in 2024. The Commission also identifies persistent regional disparities and productivity gaps. <a href='https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/country-report-romania_en' target='_blank' rel='noopener noreferrer'>Read the country report ↗</a>"],
        ["A TWO-SPEED DIGITAL ECONOMY", "In 2025, about 44% of Romanian SMEs had at least basic digital intensity, compared with 27% in 2023 — a major improvement, but still among the lowest shares in the EU. Only 21.7% had high or very high digital intensity, below the EU average of 32.7%."],
        ["THE LOW-COST ADVANTAGE", "The Commission notes that Romania has relied heavily on lower labour costs and needs to shift further towards technology and innovation to move into higher-value production."]
      ],
      counter: "Acceleration is not automatically destructive. Competition, trade and investment have supported Romania's convergence and export capacity. The turbo metaphor is useful when asking whether institutions, skills and public services can adapt at the same pace — not as a claim that every market reform or foreign investment is harmful."
    },
    turbat: {
      code: "GD–RAB", index: "PROFILE // 03", name: "TURBAT", caption: "THE RABID ENGINE", symbol: "✳", pressure: "CRITICAL", meter: "99%",
      title: "The engine that won't switch off.",
      thesis: "Not a textbook category — a street-level diagnosis of compulsive expansion. Growth stops being a means and becomes a reflex. Accumulation keeps running even when the social costs are visible.",
      mechanism: "The system treats every limit as an obstacle to overcome: more output, more consumption, more extraction, more leverage, more targets. It can keep moving long after the original purpose has become unclear. Unlike 'turbo', which describes speed, 'turbat' adds compulsion and aggression.",
      example: "A household faces higher prices and weaker real income while public budgets are tightened; firms face uncertain demand and shifting costs; policymakers try to restore fiscal balance without choking investment. The satirical 'rabid engine' is the feeling of a system lurching between expansion and emergency braking — not proof that one actor controls the whole cycle.",
      evidence: [
        ["PRICE PRESSURE", "The OECD's December 2025 outlook described renewed price pressure in Romania after energy price caps were removed and VAT increased, with weaker real disposable incomes weighing on consumption. <a href='https://www.oecd.org/en/publications/oecd-economic-outlook-volume-2025-issue-2_9f653ca1-en/full-report/romania_a0ed405d.html' target='_blank' rel='noopener noreferrer'>Read OECD's Romania outlook ↗</a>"],
        ["FISCAL EMERGENCY BRAKING", "The European Commission's forecast describes a 2025 government deficit of 7.9% of GDP, down from 9.3% in 2024, and projects continued consolidation. These are fiscal indicators, not a direct measure of private-sector behaviour. <a href='https://economy-finance.ec.europa.eu/economic-surveillance-eu-member-states/country-pages-including-country-reports/romania/economic-forecast-romania_en' target='_blank' rel='noopener noreferrer'>Read the forecast ↗</a>"],
        ["VOLATILITY AS FRICTION", "The Commission's country analysis identifies policy predictability, administrative capacity and public procurement competition as persistent business-environment challenges — conditions that can make long-term investment harder."]
      ],
      counter: "The metaphor captures a mood, not a measurable national trait. Inflation has multiple drivers; fiscal deficits reflect policy choices, shocks and structural factors; growth and investment can improve living standards. Calling the system 'turbat' is a critical interpretation of recurring pressure and short-termism, not a causal explanation of Romania's macroeconomic data."
    }
  };
  let current = "oligo";
  let visited = [];
  let activeTab = "mechanism";
  const show = target => screens.forEach(screen => { const active = screen.id === target; screen.hidden = !active; screen.classList.toggle("active", active); });
  const enter = () => show("selection");
  $("#enter").addEventListener("click", enter);
  function setTab(tab) {
    activeTab = tab;
    ["mechanism", "romania", "counter"].forEach(name => {
      const button = $("#tab-" + name), panel = $("#panel-" + name), active = name === tab;
      button.classList.toggle("active", active); button.setAttribute("aria-selected", String(active)); panel.hidden = !active;
    });
  }
  function openProfile(key) {
    current = key; if (!visited.includes(key)) visited.push(key);
    const p = profiles[key];
    $("#dossier-kicker").textContent = p.index; $("#dossier-code").textContent = p.code;
    $("#dossier-title").textContent = p.title; $("#dossier-thesis").textContent = p.thesis;
    $("#class-caption").textContent = p.caption; $("#portrait-symbol").textContent = p.symbol;
    $("#pressure-value").textContent = p.pressure; $("#pressure-meter").style.width = p.meter;
    $("#mechanism-copy").textContent = p.mechanism; $("#example-copy").textContent = p.example;
    $("#counter-copy").textContent = p.counter;
    $("#evidence-list").innerHTML = p.evidence.map(([title, copy]) => '<article class="evidence-item"><strong>' + title + '</strong><p>' + copy + '</p></article>').join("");
    const frame = $("#portrait-frame"); frame.dataset.class = key;
    frame.style.borderColor = key === "oligo" ? "#a98b59" : key === "turbo" ? "#719da1" : "#b15e50";
    $("#portrait-symbol").style.color = key === "oligo" ? "#e4c28a" : key === "turbo" ? "#a7d0d2" : "#ee8974";
    $("#pressure-meter").style.background = key === "oligo" ? "#e4c28a" : key === "turbo" ? "#a7d0d2" : "#ee8974";
    setTab("mechanism"); show("dossier");
  }
  document.querySelectorAll("[data-faction]").forEach(button => button.addEventListener("click", () => openProfile(button.dataset.faction)));
  ["mechanism", "romania", "counter"].forEach(tab => {
    $("#tab-" + tab).addEventListener("click", () => setTab(tab));
    $("#tab-" + tab).addEventListener("keydown", event => {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault(); const order = ["mechanism", "romania", "counter"]; const next = order[(order.indexOf(activeTab) + (event.key === "ArrowRight" ? 1 : 2)) % 3]; setTab(next); $("#tab-" + next).focus();
      }
    });
  });
  $("#back").addEventListener("click", () => show("selection"));
  $("#all-classes").addEventListener("click", () => show("selection"));
  $("#next-class").addEventListener("click", () => {
    const order = ["oligo", "turbo", "turbat"], next = order[(order.indexOf(current) + 1) % order.length];
    if (visited.length === 3 && current === "turbat") show("finale"); else openProfile(next);
  });
  $("#restart").addEventListener("click", () => { visited = []; show("gate"); });
  const canvas = $("#signal-field"), ctx = canvas.getContext("2d");
  let width = 0, height = 0, points = [], frame = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = Array.from({length: Math.min(75, Math.floor(width * height / 15000))}, () => ({x:Math.random()*width,y:Math.random()*height,r:Math.random()*1.3+.25,a:Math.random()*.42+.08,s:Math.random()*.22+.04}));
  }
  function draw() {
    if (document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ctx.clearRect(0,0,width,height);
    for (const p of points) {
      p.y -= p.s; if (p.y < -3) {p.y=height+3;p.x=Math.random()*width;}
      const pulse = .65 + Math.sin(frame*.018 + p.x)*.35;
      ctx.fillStyle = 'rgba(207,222,204,'+(p.a*pulse)+')'; ctx.fillRect(p.x,p.y,p.r,p.r);
    }
    frame++; requestAnimationFrame(draw);
  }
  window.addEventListener("resize", resize, {passive:true}); document.addEventListener("visibilitychange", () => {if (!document.hidden) draw();});
  resize(); draw();
  document.addEventListener("keydown", event => { if (event.key === "Enter" && !event.target.matches("button,a")) { if (!$("#gate").hidden) enter(); } });
})();