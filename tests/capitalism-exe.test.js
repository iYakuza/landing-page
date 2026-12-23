const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..", "capitalism-exe");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "capitalism.css"), "utf8");
const js = fs.readFileSync(path.join(root, "capitalism.js"), "utf8");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");

test("CAPITALISM.EXE stays unlisted and self-contained", () => {
  assert.match(html, /name="robots" content="noindex,nofollow,noarchive"/);
  assert.match(html, /name="googlebot" content="noindex,nofollow,noarchive"/);
  assert.match(html, /script-src 'self'/);
  assert.match(html, /href="\/landing-page\/capitalism-exe\/capitalism\.css"/);
  assert.match(html, /src="\/landing-page\/capitalism-exe\/capitalism\.js"/);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/i);
});

test("cinematic intro has a real entry and skip path", () => {
  for (const id of ["intro", "boot-progress", "boot-percent", "enter-system", "skip-intro", "dashboard"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
  assert.match(js, /function boot\(/);
  assert.match(js, /function finishIntro\(/);
  assert.match(js, /\$\("#skip-intro"\)\.addEventListener/);
});

test("skill tree contains three branches and nine progression nodes", () => {
  assert.match(html, /id="tree-oligo"/);
  assert.match(html, /id="tree-turbo"/);
  assert.match(html, /id="tree-turbat"/);
  assert.equal((js.match(/id:"(?:oligo|turbo|turbat)-[123]"/g) || []).length, 9);
  assert.match(js, /xp-=node\.cost/);
  assert.match(js, /unlocked\.add\(node\.id\)/);
  assert.match(js, /unlocked\.size\+"\/9"/);
});

test("attributes are explicitly editorial, not national economic measurements", () => {
  assert.match(html, /editorial judgements/);
  assert.match(html, /DO NOT QUOTE THESE SCORES AS ECONOMIC DATA/);
  assert.match(js, /COORDINATION/);
  assert.match(js, /ACCELERATION/);
  assert.match(js, /ACCUMULATION/);
  assert.match(js, /ADAPTABILITY/);
});

test("quantitative comparisons include matched years, denominators and official source links", () => {
  for (const value of ["44,eu:71", "21.7,eu:32.7", "ro:69,eu:76.1", "ro:27200,eu:54000", "81.1,eu:61.7", "ro:4.5,eu:2"]) {
    assert.ok(js.includes(value), "Missing comparison pair: " + value);
  }
  assert.match(html, /Eurostat — Digitalisation in Europe 2026/);
  assert.match(html, /Labour market statistics at regional level/);
  assert.match(js, /country-report-romania_en/);
  assert.match(js, /statistics-explained/);
});

test("all three dossiers preserve mechanisms, evidence and counterpoints", () => {
  for (const key of ["oligo", "turbo", "turbat"]) {
    assert.match(js, new RegExp(key + ":\\s*\\{"));
  }
  assert.match(js, /evidence:\[/);
  assert.match(js, /counter:/);
  assert.match(html, /id="panel-mechanism"/);
  assert.match(html, /id="panel-romania"/);
  assert.match(html, /id="panel-counter"/);
});

test("reduced motion is respected in CSS and JavaScript", () => {
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(js, /body\.classList\.toggle\("reduce-motion"/);
});

test("project documentation explains progress, sources and limitations", () => {
  assert.match(readme, /session-only/i);
  assert.match(readme, /not empirical economic indicators/i);
  assert.match(readme, /Country Report Romania \(2026\)/);
  assert.match(readme, /not access-controlled/i);
});

test("dynamic data charts remain compatible with the page's strict CSP", () => {
  assert.doesNotMatch(js, /style=["']--(?:value|bar):/);
  assert.match(js, /fill\.style\.width/);
  assert.match(css, /metric-line i b\.metric-eu/);
  assert.match(css, /attribute-bar i b\.tone-oligo/);
});
