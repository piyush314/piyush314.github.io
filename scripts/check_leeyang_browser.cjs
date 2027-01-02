#!/usr/bin/env node
// After npm ci and a production build: node scripts/check_leeyang_browser.cjs [_site]
// Chrome is preinstalled on GitHub's Ubuntu runner. No site or third-party requests leave this browser.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");
const root = path.resolve(process.argv[2] || "_site");
const guide = "/publications/lee-yang-fermions/";

async function test(browser) {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(6000);
  const errors = [];
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== "https://local.test") return route.abort();
    const file = path.resolve(root, "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""));
    assert.ok(file.startsWith(root + path.sep) && fs.existsSync(file), file);
    return route.fulfill({ path: file });
  });
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("https://local.test" + guide);
  await page.waitForSelector(".katex");
  await page.evaluate(() => document.fonts.ready);
  const text = (selector) => page.locator(selector).textContent();
  const click = (selector) => page.locator(selector).click();
  const slide = (selector, value) =>
    page.locator(selector).evaluate((el, v) => {
      el.value = String(v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, value);
  assert.deepEqual(await page.locator(".katex-error").allTextContents(), []);
  assert.equal(await page.locator(".lab").count(), 5);
  assert.equal(await page.locator(".eq-box .katex-display").count(), 11);
  const checkWidth = async (width) => {
    const size = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.equal(size, width, `Document overflows at ${width}px (${size}px wide)`);
    const clipped = await page
      .locator(".lab, .controls, .svg-card, .readout-grid, .preset-row, .fock-ctrl-bar, .fock-meta-grid, .fock-op-cards")
      .evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.id || el.className));
    assert.deepEqual(clipped, []);
    if (width >= 768) {
      const cutOff = await page.locator(".katex-display").evaluateAll((els) => els.filter((el) => el.scrollWidth > el.clientWidth + 2).length);
      assert.equal(cutOff, 0, "A displayed equation is wider than its column");
    }
  };
  for (const width of [1370, 980, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 840 });
    await checkWidth(width);
    await click('header [href="#onsite-theorem"]');
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector("#onsite-theorem h2").getBoundingClientRect().top >=
          document.querySelector("header").getBoundingClientRect().bottom - 1
      ),
      "Sticky bar hides heading"
    );
    await click('header [href="#matrix-classification"]');
  }

  for (const q of ["0.25", "0.5", "1", "1.25"]) {
    await click(`[data-atom-preset="${q}"]`);
    assert.equal(await text("#atomStats b >> nth=0"), q + (q === "1.25" ? " > 1" : " ≤ 1"));
    assert.equal(await page.locator("#svgAtomH rect").count(), q === "1.25" ? 0 : 1);
    assert.equal((await text("#svgAtomH")).includes("zero-free"), q !== "1.25");
  }
  await click("#atomPaper");
  assert.match(await text("#atomStats"), /2\.7183/);
  await slide("#atomU", 0);
  assert.match(await text("#atomStats"), /1 ≤ 1/);

  assert.equal(await page.locator("#svgFockMatrix .fock-tile").count(), 24);
  assert.equal(await text("#fockOpVal"), "−0.5");
  assert.equal(await text("#fockParityPill"), "PRESERVED");
  await click("#fockTogK");
  assert.equal(await page.locator("#svgFockMatrix .fock-tile").count(), 40);
  await click("#fockBtnTrace");
  assert.equal(await page.locator("#fockTraceStrip").isVisible(), true);
  assert.equal(await page.locator("#fockColSteps .fock-step-chip").count(), 5);
  assert.equal(await text("#fockCellCoord"), "|↑↓,0⟩ → |↓,↑⟩");
  assert.equal(await text("#fockParityPill"), "CHANGED");
  assert.equal(await text("#fockSzPill"), "PRESERVED");
  assert.equal(await text("#fockOpVal"), "+1");
  await click("#fockBtnPhase");
  assert.match(await text("#fockOpVal"), /\+e−iπ\/3/);
  await click("#fockBtnSz");
  assert.match(await text("#fockBasisTag"), /S_z/);
  await checkWidth(320);
  await click("#fockBtnParity");
  assert.match(await text("#fockBasisTag"), /\(E,E\)/);

  await click('[data-mat-preset^="2,-1,0."]');
  assert.match(await text("#matBadge"), /on axis/);
  await click('[data-mat-preset^="2,-1,1."]');
  assert.match(await text("#matBadge"), /Off-axis/);
  assert.doesNotMatch(await text("#matStats"), /strip/);
  await slide("#matC", 0);
  assert.equal(await page.locator("#svgMatrix circle").count(), 2);
  await click("#zeemanMode");
  assert.equal(await page.locator("#mixControls").isVisible(), false);
  assert.equal(await page.locator("#svgMatrix rect").count(), 1);
  assert.match(await text("#matStats"), /≤ 0\.6/);
  await checkWidth(320);
  await slide("#matB", 0);
  assert.match(await text("#matBadge"), /Zero field/);
  await click('[data-mat-preset^="1.5"]');
  assert.equal(await page.locator("#zeemanControls").isVisible(), false);
  assert.match(await text("#matBadge"), /Semidefinite/);

  await click('[data-c-preset="1,4,1.2"]');
  assert.equal(await text("#circBetaOut"), "1.200000");
  for (const pair of ["5,12", "3,0", "3,4"]) {
    await click(`[data-c-preset^="${pair},"]`);
    assert.equal(await text("#circBetaOut"), "0.693147");
  }
  assert.match(await text("#circStats"), /2\.8385/);
  assert.match(await text("#circStats"), /2\.5543/);
  await slide("#circBeta", 0.7);
  assert.equal(await text("#circBetaOut"), "0.700000");
  await click("#openDimer");
  assert.equal(await page.locator("#dimerControls").isVisible(), true);
  await slide("#dimerT", 0);
  assert.match(await text("#coolStats"), /3\.6791/);
  await checkWidth(320);
  await click('header [href="#monotonicity-counterexample"]');
  await page.locator("#shiftControls").waitFor();
  await click("#modeDimerBtn");
  assert.equal(await page.locator("#shiftControls").isVisible(), false);
  await click("#modeShiftBtn");
  await slide("#shiftH", 0.02);
  assert.match(await text("#certificate"), /Exploration/);
  for (const [offset, slope] of [
    [-0.01, "-0.015965"],
    [0.01, "-0.01555"],
    [0, "-0.015762"],
  ]) {
    await click(`[data-witness="${offset}"]`);
    assert.equal(await text("#shiftBetaOut"), (20 * Math.LN2 + offset).toFixed(6));
    assert.match(await text("#certificate"), /Inside/);
    assert.ok((await text("#coolStats")).includes(slope));
  }
  await slide("#shiftBeta", 13.86);
  assert.match(await text("#certificate"), /Inside/);
  await slide("#shiftBeta", 13.9);
  assert.match(await text("#certificate"), /Exploration/);
  assert.equal(await page.locator('svg [points*="NaN"], svg [cx="NaN"]').count(), 0);
  await checkWidth(320);
  assert.deepEqual(errors, []);
}
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await test(browser);
  } finally {
    await browser.close();
  }
  console.log("Lee–Yang controls, rendered math, mobile layouts and section jumps passed.");
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
