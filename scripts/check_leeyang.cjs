#!/usr/bin/env node
// Run against the Jekyll output. Numerical checks run separately from the Chrome interaction tests.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = process.argv[2] || "_site";
const htmlPath = root.endsWith(".html") ? root : path.join(root, "publications/lee-yang-fermions/index.html");
const html = fs.readFileSync(htmlPath, "utf8");
const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).find((s) => s.includes("function computeAtom("));
assert.ok(script, "Missing Lee–Yang lab script");
const lab = {};
vm.runInNewContext(script, lab, { timeout: 1000 });
function close(actual, expected, tol = 1e-11) {
  assert.ok(Math.abs(actual - expected) <= tol * Math.max(1, Math.abs(expected)), `Expected ${expected}, received ${actual}`);
}

// 10.5281/zenodo.22776588, Propositions 3.3 and 4.3, including the example on p. 8.
for (const q of [0.25, 0.5, 1, 1.25, Math.E]) {
  const atom = lab.computeAtom(-2 * Math.log(q), 1);
  assert.equal(atom.onAxis, q <= 1);
  close(atom.q, q);
  close(atom.kappa2, 1 / (1 + q));
  for (const { re, im } of atom.zRoots) {
    close(re * re - im * im + 2 * q * re + 1, 0);
    close(2 * im * (re + q), 0);
  }
  for (const { re, im } of atom.hRoots) {
    close(Math.cosh(re) * Math.cos(im) + q, 0);
    close(Math.sinh(re) * Math.sin(im), 0);
  }
  if (q <= 1) assert.ok(atom.scaledHeight >= Math.PI / 2);
}
close(lab.computeAtom(-2, 1).hRoots[0].re, 1.6574544541530774, 1e-9);
const rep = lab.computeAtom(-2 * Math.log(1.25), 1);
close(rep.zRoots[0].re, -0.5);
close(rep.zRoots[1].re, -2);

// 10.5281/zenodo.22841847, Eqs. (23)–(25). Substitute h² into the determinant.
for (const a of [0.4, 1, 2, 2.5])
  for (const c of [-2, -1, 0, 0.1, 1, 2])
    for (const t of [0, 0.2, 0.4, 1.2, 2.5]) {
      const r = lab.computeTwoMode(a, c, t, 1);
      assert.equal(r.semidef, c >= 0);
      assert.equal(r.onAxis, c >= 0 || 4 * a * -c * t * t <= (a + c) ** 2 + 1e-12);
      assert.equal(r.roots.length, c === 0 ? 2 : 4);
      for (const { re, im } of r.roots) {
        const x = re * re - im * im,
          y = 2 * re * im;
        const A = (a * c) ** 2,
          B = a * a + c * c + 2 * a * c * t * t,
          C = (t * t + 1) ** 2;
        close(A * (x * x - y * y) + B * x + C, 0, 1e-8);
        close((2 * A * x + B) * y, 0, 1e-8);
        assert.equal(Math.abs(re) < 1e-7, r.onAxis);
      }
    }
close(lab.computeTwoMode(2, -1, 0.2, 1).threshold, 1 / (2 * Math.sqrt(2)));
for (const b of [0, 0.6, 1.2])
  for (const { re, im } of lab.zeemanRoots(b)) {
    close(Math.abs(re), b);
    close(Math.abs(im), 1);
    close(Math.cosh(Math.PI * re) * Math.cos(Math.PI * im) + Math.cosh(Math.PI * b), 0);
  }

// 10.5281/zenodo.22883706, Theorem 5.1, with the exact two-site example in PairingLab section 5.
const ref = lab.computeTwoSiteCircle(3, 4, Math.LN2);
[9217, 3240, 3346, 3240, 9217].forEach((v, i) => close(ref.p[i - 2], v / 28260));
close(ref.m2, 20054 / 7065);
close(ref.kthScaled, 6569 / (58875 * Math.LN2) + 16909 / 7065);
for (const d of [0.5, 1, 3, 5, 6])
  for (const j of [0, 4, 12])
    for (const beta of [0.2, Math.LN2, 1.2, 1.6]) {
      const r = lab.computeTwoSiteCircle(d, j, beta);
      close(
        Object.values(r.p).reduce((p, q) => p + q),
        1
      );
      assert.ok(r.kthScaled < r.m2 && r.lb <= r.m2 && r.m2 <= r.ub);
      for (const angle of [r.theta1, r.theta2]) close(2 * r.p[2] * Math.cos(2 * angle) + 2 * r.p[1] * Math.cos(angle) + r.p[0], 0);
    }

// 10.5281/zenodo.22801773, Eq. (25), independent quotient and exact zero-hopping limit.
function referenceCurvature(U, t, b) {
  const a = U / 2,
    r = Math.hypot(a, 2 * t);
  if (t === 0) return (2 * b * b) / (1 + Math.exp(-b * a));
  const Z = 2 * Math.cosh(b * r) + 6 * Math.cosh(b * a) + 8 * Math.cosh(b * t);
  const Ne = (b / (t * t)) * (((2 * (r * r + a * a)) / r) * Math.sinh(b * r) - 4 * a * Math.sinh(b * a)) + ((8 * b) / t) * Math.sinh(b * t);
  const F = ((4 * a) / (t * t)) * (Math.cosh(b * r) - Math.cosh(b * a));
  return (Ne + b * F) / Z;
}
for (const U of [0, 0.2, 2, 3.2, 5])
  for (const t of [0, 0.1, 0.5, 1, 1.9, 3])
    for (const b of [0.05, 0.5, 1.2, 1.5, 3, 4]) {
      const { k2, dk } = lab.computeDimer(U, t, b);
      close(k2, referenceCurvature(U, t, b), 1e-9);
      assert.ok(dk > 0);
      const e = 1e-5;
      close(dk, (referenceCurvature(U, t, b + e) - referenceCurvature(U, t, b - e)) / (2 * e), 1e-6);
    }

// 10.5281/zenodo.22923019, Eqs. (15)–(21) and Fig. 2.
// Regression values check the actual model, not just the sign of the derivative.
const center = 20 * Math.LN2;
const w = lab.computeSectorShift(center, 0.01, 20);
close(w.qRatio, 0.4665169406732039);
close(w.pEven, 0.6860156292757018);
close(w.scaledTot, 1.3017574661421747);
close(w.scaledEven, 1.8975624032306317);
for (const [offset, value] of [
  [-0.01, -0.015965457589166],
  [0, -0.015762151784668],
  [0.01, -0.015549609743913],
]) {
  close(lab.computeSectorShift(center + offset, 0.01, 20).dBeta, value);
}
for (let i = -100; i <= 100; i++) {
  const r = lab.computeSectorShift(center + i / 10000, 0.01, 20);
  assert.ok(r.dBeta < -0.009 && r.qRatio > 0 && r.qRatio < 1);
}

// Worked 2-site Hubbard Fock-space explorer: exact Hermiticity, disjoint supports, symmetry blocks, and commutators.
for (const complexPhase of [false, true]) {
  const { U, M, K } = lab.fockBuildOperators(complexPhase);
  let nnzU = 0,
    nnzM = 0,
    nnzK = 0,
    kParityBreaks = 0;
  for (let r = 0; r < 16; r++) {
    const [rp1, rp2] = lab.fockLocalParity(r);
    const rSz = lab.fockTotalSz(r);
    for (let c = 0; c < 16; c++) {
      const [cp1, cp2] = lab.fockLocalParity(c);
      const cSz = lab.fockTotalSz(c);
      const active = [U[r][c], M[r][c], K[r][c]].filter(Boolean);
      assert.ok(active.length <= 1, `Operators overlap at (${r}, ${c})`);
      if (U[r][c]) {
        nnzU++;
        assert.equal(r, c);
        assert.equal(U[r][c].valRe, rp1 === "E" && rp2 === "E" ? -0.5 : 0.5);
      }
      if (M[r][c]) {
        nnzM++;
        assert.ok(rp1 === cp1 && rp2 === cp2, "M must preserve local parity");
        assert.equal(rSz, cSz, "M must preserve total Sz");
        assert.ok(M[c][r], "M must be symmetric");
        close(M[r][c].valRe, M[c][r].valRe);
      }
      if (K[r][c]) {
        nnzK++;
        assert.ok(rp1 !== cp1 && rp2 !== cp2, "K must flip both local parities");
        kParityBreaks++;
        assert.equal(rSz, cSz, "K must preserve total Sz");
        assert.ok(K[c][r], "K must be Hermitian");
        close(K[r][c].valRe, K[c][r].valRe);
        close(K[r][c].valIm, -K[c][r].valIm);
      }
    }
  }
  assert.equal(nnzU, 8);
  assert.equal(nnzM, 16);
  assert.equal(nnzK, 16);
  assert.equal(kParityBreaks, 16);

  function commMax(A, B) {
    let best = 0;
    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        let re = 0,
          im = 0;
        for (let k = 0; k < 16; k++) {
          const a = A[r][k],
            b = B[k][c];
          if (a && b) {
            re += a.valRe * b.valRe - a.valIm * b.valIm;
            im += a.valRe * b.valIm + a.valIm * b.valRe;
          }
          const b2 = B[r][k],
            a2 = A[k][c];
          if (b2 && a2) {
            re -= b2.valRe * a2.valRe - b2.valIm * a2.valIm;
            im -= b2.valRe * a2.valIm + b2.valIm * a2.valRe;
          }
        }
        best = Math.max(best, Math.hypot(re, im));
      }
    }
    return best;
  }
  close(commMax(U, M), 0);
  assert.ok(commMax(K, M) > 1.5, "[K, M] must be nonzero");
  assert.ok(commMax(K, U) > 0.5, "[K, U] must be nonzero");
  if (complexPhase) {
    assert.equal(K[6][3].valStr, "+e<sup>−iπ/3</sup>");
    assert.equal(K[9][3].valStr, "−e<sup>+iπ/3</sup>");
  }
}
const parityBasis = lab.fockParityBasis();
const szBasis = lab.fockSzBasis();
// Copy block sizes out of the lab's VM so strict comparisons use the same Array prototype.
assert.deepEqual(
  Array.from(parityBasis.blocks, (b) => b.size),
  [4, 4, 4, 4]
);
assert.deepEqual(
  Array.from(szBasis.blocks, (b) => b.size),
  [1, 4, 6, 4, 1]
);
const allStates = Array.from({ length: 16 }, (_, i) => i);
assert.deepEqual(
  [...parityBasis.order].sort((a, b) => a - b),
  allStates
);
assert.deepEqual(
  [...szBasis.order].sort((a, b) => a - b),
  allStates
);

console.log(
  "Lee–Yang numerical checks passed for the five preprints and the 16-state Fock-space U/M/K explorer, including 180 dimer cases and 201 samples in the certified interval."
);
