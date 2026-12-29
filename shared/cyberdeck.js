/* Shared Cyberdeck shell. It adds navigation chrome without taking ownership of page content. */
(() => {
  "use strict";
  if (window.__gdCyberdeckMounted) return;
  window.__gdCyberdeckMounted = true;

  const path = location.pathname.replace(/\/+$/, "") || "/";
  const routes = [
    { label: "HOME", href: "/landing-page/", match: path === "/landing-page" || path === "/" },
    { label: "FILES", href: "/landing-page/transmissions/", match: path.includes("/transmissions") || path.includes("/human-archive") || path.includes("/cv") || path.includes("/poetry-scorecard") },
    { label: "NETWORK", href: "/landing-page/signals/", match: path.includes("/signals") || path.includes("/green-dream") || path.includes("/self-integration-map") || path.includes("/secure-your-soul") }
  ];
  const title = document.title.split(/[|·—]/)[0].trim() || "Green Dream";
  const header = document.createElement("header");
  header.className = "gd-cyberdeck-hud";
  header.setAttribute("aria-label", "Green Dream computer interface");
  const brand = document.createElement("a");
  brand.className = "gd-cyberdeck-brand";
  brand.href = "/landing-page/";
  brand.setAttribute("aria-label", "Green Dream home");
  const logo = document.createElement("img");
  logo.src = "/landing-page/assets/va-logo-green-dream.svg";
  logo.alt = "";
  logo.width = 37;
  logo.height = 37;
  const brandCopy = document.createElement("span");
  const brandName = document.createElement("strong");
  brandName.textContent = "GREEN DREAM";
  const brandTag = document.createElement("small");
  brandTag.textContent = "PERSONAL NETWORK // 2077";
  brandCopy.append(brandName, brandTag);
  brand.append(logo, brandCopy);

  const nav = document.createElement("nav");
  nav.className = "gd-cyberdeck-tabs";
  nav.setAttribute("aria-label", "Computer navigation");
  routes.forEach(route => {
    const link = document.createElement("a");
    link.className = "gd-cyberdeck-tab";
    link.href = route.href;
    link.textContent = route.label;
    if (route.match) link.setAttribute("aria-current", "page");
    nav.append(link);
  });

  const state = document.createElement("div");
  state.className = "gd-cyberdeck-state";
  const indicator = document.createElement("i");
  indicator.setAttribute("aria-hidden", "true");
  const stateText = document.createElement("span");
  stateText.textContent = "LOCAL NODE / ONLINE";
  state.append(indicator, stateText);
  header.append(brand, nav, state);

  const rail = document.createElement("div");
  rail.className = "gd-cyberdeck-rail";
  rail.setAttribute("aria-hidden", "true");
  const left = document.createElement("span");
  left.textContent = "V/A // " + title.slice(0, 42);
  const right = document.createElement("strong");
  right.textContent = "KNOW YOURSELF TO BE YOURSELF";
  rail.append(left, right);

  document.body.classList.add("gd-cyberdeck");
  document.body.prepend(header);
  document.body.append(rail);
  document.querySelectorAll("main").forEach(main => main.classList.add("gd-cyberdeck-main"));
})();