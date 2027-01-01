---
layout: page
title: Pairing Order on Bipartite Ramanujan Graphs
seo_title: Finite-Temperature Superconducting Pairing Order on Bipartite Ramanujan Graphs
description: 615 audited Lean 4 theorems across 109 modules proving finite-temperature superconducting pairing order, free-energy cusps, and 1/n Lee–Yang zero pinching on bipartite Ramanujan two-lift towers.
importance: 2
category: research
related_publications: true
---

## Finite-Temperature Superconductivity on Sparse Expanders

On sparse bipartite expander graphs, can attractive Hubbard fermions sustain macroscopic off-diagonal long-range pairing order at strictly positive temperature—and can every step from graph construction to thermodynamic cusps be checked mechanically?

This project accompanies _Finite-Temperature Superconducting Pairing Order on Bipartite Ramanujan Graphs_ by Piyush Sao and Manas Sajjan {% cite sao2026ramanujan %}. It formalizes **615 audited public theorems across 109 Lean 4.19.0 modules** (plus 438 indexed support declarations, zero `sorry`, zero `native_decide`, standard Lean axioms only), together with **35 verified SymPy notebook cells**, two self-contained offline HTML proof companions, and four reproducible TikZ/SVG diagrams.

- **Project page, TikZ/SVG figures & Equation (10) explorer:** [piyushsao.org/ramanujan-pairing](https://piyushsao.org/ramanujan-pairing/)
- **Interactive proof companion (176 Lean excerpts & 35 SymPy cells):** [Pairing-guide.html](https://piyushsao.org/ramanujan-pairing/Pairing-guide.html)
- **Two-lift tower & trial-state response proof guide:** [Tower-and-response.html](https://piyushsao.org/ramanujan-pairing/Tower-and-response.html)
- **Lean 4 source & Jupyter notebook:** [github.com/piyush314/ramanujan-pairing](https://github.com/piyush314/ramanujan-pairing) · [Pairing.ipynb](https://piyushsao.org/ramanujan-pairing/Pairing.ipynb)

## Core Formalized Results

1. **Infinite bipartite Ramanujan two-lift towers (`Signing.regularSigning`, `infiniteRamanujan`, `ramanujanTower`).** Rather than taking the Marcus–Spielman–Srivastava signing theorem as an axiom, Lean proves the exact $2\sqrt{d-1}$ signing cap via principal minors, interlacing averages, and Rayleigh transfer for every finite simple $d$-regular bipartite graph ($d \ge 3$), constructing one fixed degree-$256$ tower ($n_k = 512 \cdot 2^k$) chosen before quantifying over $(t, U, \beta)$.
2. **Macroscopic pairing order in the $4^n$ Fock occupation basis (`Pairing.theorem61`, `equation10`, `corollary62`).** Mapping attractive fermions to repulsive charge-gapped spins via staggered particle–hole duality and local Schrieffer–Wolff remainders proves $Q_n \ge \frac{2}{3}\!\left[\frac{\frac{1}{4}-\frac{3\lambda}{4d}-\frac{512d^2t}{U}-\frac{2\log 4}{\beta Jd}}{1-\lambda/d}-\frac{12dt}{U}\right]$ with $J=4t^2/U$, yielding $Q_{n_k} \ge 1/24$ and $\lambda_{\max}(C) \ge n_k/24$ at every tower level under Equation (11).
3. **Free-energy cusp and quasi-average response with zero external hypotheses (`SourceTrial.trialPressure`, `corollary64`).** A direct trial-state pressure comparison proves a sharp wedge $f(0) - f(h) \ge \lvert h\rvert/(2\sqrt{3})$, slope discontinuity $f'_-(0) - f'_+(0) \ge 1/\sqrt{3}$, and quasi-average response $\ge 1/(4\sqrt{3})$ across every subsequential thermodynamic limit.
4. **Derivative-free Option B kinetic bound (`SourceKinetic.kinetic60`, `Lemma10_1_Step3.tex`).** Testing $H_{\mathrm{r}}(2t) = H_{\mathrm{r}}(t) + T(t)$ against the Gibbs state $\rho_t$ cancels the entropy identically and bounds $-\langle K\rangle_{\beta,0}/n \le 8dt^2/U + 4096d^3t^3/U^2 + (\log 2)/\beta$ for $U \ge 64dt$.
5. **Explicit trust boundary for Laplace & $1/n$ zero-pinching routes (`Volume.equation61`, `corollary65`, `laplaceCorollary65`).** Out of 615 audited theorems, 595 require zero external analytic hypotheses; the remaining 20 pass up to four named propositions (`Stahl` [BMV], `HadamardZero`, `ThermalLeeYang`, `MeasurementCircle`) explicitly in their signatures to bracket $\beta n y_{1,n} \in [\pi/2,\, 108/\sqrt{7}]$ and $n\theta_{1,n} \in [\pi/2,\, 54/\sqrt{7}]$.

## Companion Publication

- P. Sao and M. Sajjan. _Finite-Temperature Superconducting Pairing Order on Bipartite Ramanujan Graphs._ Preprint & Lean 4 / SymPy companion, 2026 {% cite sao2026ramanujan %}.
