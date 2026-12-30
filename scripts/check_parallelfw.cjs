// Smoke-test the production HTML so changes made by Jekyll's minifier are covered.
// Run after a production build with node scripts/check_parallelfw.cjs [build_directory].
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const vm = require("node:vm");
const file = join(process.argv[2] || "_site", "publications/parallelfw/index.html");
const html = readFileSync(file, "utf8");
const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).find((s) => s.includes("renderMinPlusLab"));
assert.ok(script, "Missing ParallelFW script");

// Only the DOM operations used by the labs are needed to test the rendered controls.
function element() {
  const children = new Map();
  return {
    attrs: {},
    style: {},
    clientWidth: 800,
    innerHTML: "",
    classList: { toggle() {} },
    setAttribute(name, value) {
      this.attrs[name] = value;
    },
    contains() {
      return false;
    },
    querySelectorAll() {
      return [];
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
const slider = html.match(/<input[^>]*id="vert-slider"[^>]*>/)[0];
assert.match(slider, /step="1"/);
get("vert-slider").value = slider.match(/value="(\d+)"/)[1];
const page = {
  document: {
    getElementById: get,
    addEventListener(name, handler) {
      if (name === "DOMContentLoaded") handler();
    },
  },
};
vm.runInNewContext(script, page, { filename: file, timeout: 5000 });

assert.equal((get("fw-matrix-table").innerHTML.match(/<button/g) || []).length, 25);
page.selectFWCell(0, 4);
for (let i = 0; i < 5; i++) page.stepFW(1);
assert.match(get("fw-formula-box").innerHTML, /<strong>5<\/strong>/);
assert.equal(get("vert-readout").textContent, "300,000");
page.setVertPreset(1664511);
for (const [nodes, expected] of [
  [4, "Exceeds both"],
  [16, "Exceeds both"],
  [64, "Exceeds GPU"],
  [256, "Within GPU"],
]) {
  page.setNodeCount(nodes);
  assert.ok(get("mem-status-delta").textContent.startsWith(expected));
}
assert.equal(page.rankVolume(1, 16) / page.rankVolume(4, 4), 2.125);
for (const mode of ["baseline", "pipelined", "async"]) {
  const normal = page.buildTimeline(mode, false),
    slow = page.buildTimeline(mode, true);
  assert.equal(slow.blocks.filter((b) => b.kind === "stall").length, 1);
  assert.ok(slow.total >= normal.total && slow.total - normal.total <= 42);
}
for (const blockSize of [128, 256, 512, 768, 1024, 2048]) {
  page.setOffloadBlock(blockSize);
  for (const streams of [1, 2, 3]) {
    page.setStreamCount(streams);
    const { total, period, latency } = page.buildOffloadSchedule(streams, blockSize);
    assert.equal(total, latency + 2 * period);
    if (blockSize === 768) assert.equal(total, [216, 156, 132][streams - 1]);
    const tiles = [...get("offload-pipe-svg").innerHTML.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)];
    assert.equal(tiles.length, 9);
    for (const [, x, width] of tiles) assert.ok(Number(x) + Number(width) <= 460);
  }
}
for (const [id, count] of [
  ["fig3", 38],
  ["fig4", 14],
  ["fig5", 6],
  ["fig7", 21],
  ["scaling", 5],
]) {
  const svg = get(id + "-svg").innerHTML;
  assert.ok(svg.length > 0 && !/NaN|Infinity|undefined/.test(svg), id);
  const table = get(id + "-values").querySelector(".matrix-wrap").innerHTML;
  assert.equal((table.match(/<tr>/g) || []).length, count + 1, id);
}
assert.match(get("fig5-values").querySelector(".matrix-wrap").innerHTML, /5,440/);
assert.match(get("scaling-values").querySelector(".matrix-wrap").innerHTML, /4\.74/);
page.setScalingView("weak");
assert.match(get("scaling-values").querySelector(".matrix-wrap").innerHTML, /<td>105<\/td>/);
console.log("ParallelFW production checks passed for five labs and both scaling views.");
