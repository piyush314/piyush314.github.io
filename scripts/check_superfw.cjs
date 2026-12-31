// Smoke-test the SuperFW companion HTML so all interactive labs and digitized charts are verified.
// Run after a production build with node scripts/check_superfw.cjs [build_directory or explicit HTML path].
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");

const root = process.argv[2] || "_site";
const file = root.endsWith(".html") ? root : join(root, "publications/superfw/index.html");
const html = readFileSync(file, "utf8");
const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).find((s) => s.includes("renderOrderLab"));
assert.ok(script, "Missing SuperFW script");

function element() {
  const children = new Map();
  return {
    attrs: {},
    style: {},
    clientWidth: 860,
    innerHTML: "",
    textContent: "",
    value: "",
    classList: { toggle() {} },
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
    contains(child) {
      return [...children.values()].includes(child);
    },
    focus() {
      page.document.activeElement = this;
    },
    querySelectorAll() {
      return [element(), element(), element(), element()];
    },
    querySelector(selector) {
      if (!children.has(selector)) children.set(selector, element());
      return children.get(selector);
    },
  };
}

const elements = new Map(Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => [m[1], element()]));
function get(id) {
  assert.ok(elements.has(id), "Missing #" + id);
  return elements.get(id);
}

const slider = html.match(/<input[^>]*id="cplx-n-slider"[^>]*>/)[0];
get("cplx-n-slider").value = slider.match(/value="(\d+)"/)[1];
get("cplx-n-slider").max = slider.match(/max="(\d+)"/)[1];

const page = {
  document: {
    getElementById: get,
    addEventListener(name, handler) {
      if (name === "DOMContentLoaded") handler();
    },
  },
};
vm.runInNewContext(script, page, { filename: file, timeout: 5000 });

// Lab 1: Figure 1 fill-in verification
assert.equal((get("ord-matrix-table").innerHTML.match(/<button/g) || []).length, 36);
assert.match(get("ord-density-chip").textContent, /36 \/ 36 \(100%\)/);
assert.match(get("ord-ops-chip").textContent, /26$/);
const matrix = get("ord-matrix-table");
const selected = 'button[aria-pressed="true"]';
matrix.querySelector("button").focus();
page.selectOrdCell(0, 4);
assert.equal(page.document.activeElement, matrix.querySelector(selected));
get("ord-nd-btn").focus();
page.setOrderingMode("nd");
assert.equal(page.document.activeElement, get("ord-nd-btn"));
assert.match(matrix.innerHTML, /aria-pressed="true" aria-label="v1 to v5:/);
assert.match(get("ord-density-chip").textContent, /16 \/ 36/);
page.setOrderStep(4);
assert.match(get("ord-density-chip").textContent, /16 \/ 36/);
page.setOrderStep(6);
assert.match(get("ord-density-chip").textContent, /36 \/ 36 \(100%\)/);
assert.match(get("ord-ops-chip").textContent, /26/);
page.setOrderingMode("hub");
assert.match(get("ord-ops-chip").textContent, /106/);

// Lab 2: 5x5 Nested Dissection & Cousin updates
assert.equal((get("nd-grid-svg").innerHTML.match(/<circle/g) || []).length, 25);
assert.equal((get("nd-matrix-svg").innerHTML.match(/<rect/g) || []).length, 626);
assert.equal((get("nd-etree-svg").innerHTML.match(/<circle/g) || []).length, 7);
const controls = get("nd-controls-bar");
const explanation = get("nd-explain-box");
controls.querySelector("button").focus();
page.selectSupernode(0);
assert.equal(page.document.activeElement, controls.querySelector(selected));
assert.match(explanation.innerHTML, /D\(S1\) = ∅/);
page.selectSupernode(6);
assert.match(explanation.innerHTML, /A\(S7\) = ∅/);
get("nd-view-cousins").focus();
page.setNdMode("cousins");
assert.doesNotMatch(controls.innerHTML + explanation.innerHTML, /\$/);
assert.match(explanation.innerHTML, /S3.*S6.*S7 × S7/);
controls.querySelector("button").focus();
page.selectCousinPair("leaves");
assert.equal(page.document.activeElement, controls.querySelector(selected));
assert.match(explanation.innerHTML, /S1.*S4.*S7 × S7/);

// Lab 3: Work-depth & 105 GB luxembourg_osm check
assert.match(get("cplx-sep-val").textContent, /109 .*686×/);
assert.equal(get("cplx-work-bar").style.width, "0.15%");
assert.equal(get("cplx-conc-bar").style.width, "42.15%");
page.setComplexityPreset(Number(get("cplx-n-slider").max), "power");
assert.equal(get("cplx-conc-bar").style.width, "100.00%");
page.setComplexityPreset(114599, "planar");
assert.equal(get("cplx-mem-val").textContent, "105.1 GB");
for (const fam of ["power", "planar", "mesh3d", "expander"]) {
  page.setComplexityFamily(fam);
  assert.ok(get("cplx-sep-val").textContent.includes("|S|"));
}

// Empirical charts: Figures 6a, 6b, 7a-d, 8 & Table 3
for (const mode of ["small", "large"]) {
  page.setFig6View(mode);
  const svg = get("fig6-svg").innerHTML;
  assert.ok(svg.length > 0 && !/NaN|Infinity|undefined/.test(svg), "fig6-" + mode);
  if (mode === "large") assert.match(svg, />0\.25×<\/text>/);
  const rows = (get("fig6-values").querySelector(".matrix-wrap").innerHTML.match(/<tr>/g) || []).length;
  assert.equal(rows, 13);
}
for (const panel of ["finan512", "net4_1", "email_Enron", "wing"]) {
  page.setFig7Panel(panel);
  const svg = get("fig7-svg").innerHTML;
  assert.ok(svg.length > 0 && !/NaN|Infinity|undefined/.test(svg), "fig7-" + panel);
  const rows = (get("fig7-values").querySelector(".matrix-wrap").innerHTML.match(/<tr>/g) || []).length;
  assert.equal(rows, 8);
}
const fig8 = get("fig8-svg").innerHTML;
assert.ok(fig8.length > 0 && !/NaN|Infinity|undefined/.test(fig8), "fig8");
assert.equal((get("fig8-values").querySelector(".matrix-wrap").innerHTML.match(/<tr>/g) || []).length, 7);

for (const [cat, expected] of [
  ["all", 24],
  ["opt", 7],
  ["mesh", 10],
  ["syn", 7],
]) {
  page.filterTable3(cat);
  assert.equal((get("table3-body").innerHTML.match(/<tr>/g) || []).length, expected);
}
console.log("SuperFW checks passed for three labs, Figures 6–8, and all 24 Table 3 datasets.");
