---
layout: page
title: Fermionic Lee–Yang Zeros & PairingLab
seo_title: Fermionic Lee–Yang Zeros for Attractive Hubbard Superconductors
description: Explore five Lee–Yang preprints on superconducting pairs and the machine-checked proofs of selected results from the first four.
importance: 2
category: research
related_publications: true
---

## Where can the zeros lie?

A pairing field can create or remove a pair of electrons. If we allow this field to take complex values, the partition function can vanish. The location of those zeros tells us how the system can respond to a real field.

In these five preprints, I studied finite attractive Hubbard systems. I classified the extended pairing fields that keep every zero on the imaginary axis across the allowed models. I also constructed a counterexample in which the zeros stay on that axis at every temperature, yet cooling weakens the scaled response.

[Explore the five interactive labs]({{ '/publications/lee-yang-fermions/' | relative_url }}) · [Open the SymPy and Lean reader](https://piyushsao.org/pairing-lab/reader/PairingLab.html)

## Five core results

1. **[Onsite sources]({{ '/publications/lee-yang-fermions/#onsite-theorem' | relative_url }}).** For conjugate-spin Hermitian hopping and onsite attractions $U_i \ge 0$, a uniform onsite pairing field has zeros only on the imaginary axis. Local fields whose real parts all have the same strict sign give a nonzero partition function.
2. **[Extended sources]({{ '/publications/lee-yang-fermions/#matrix-classification' | relative_url }}).** A real symmetric pairing matrix preserves that axis for every allowed hopping, attraction and temperature exactly when it is positive or negative semidefinite. In a separate experiment with a uniform onsite source and a collinear Zeeman field, the sharp bound is $\lvert\operatorname{Re} h\rvert \le \max_i \lvert b_i\rvert$.
3. **[Equal-time measurements]({{ '/publications/lee-yang-fermions/#measurement-circle' | relative_url }}).** All $2n$ measurement zeros lie on the unit circle $\lvert z\rvert = 1$. The nearest angle bounds the pairing fluctuations. Under charge conservation, $n\theta_1 = O(1)$ characterizes macroscopic pair order.
4. **[Cooling certificates]({{ '/publications/lee-yang-fermions/#thermal-cooling' | relative_url }}).** The zero-field curvature increases with inverse temperature for every particle-hole-symmetric Hubbard dimer with uniform attractive interaction. For a specified four-site chain and a certified range of nearby parameters, 3,199 exact comparisons and a spectral bound prove the same conclusion at every positive temperature.
5. **[A counterexample]({{ '/publications/lee-yang-fermions/#monotonicity-counterexample' | relative_url }}).** Coupling an attractive atom to a neutral auxiliary system leaves every source zero imaginary. At $h=0.01$ the derivative of the scaled polarization falls below $-0.009$ throughout $\lvert \beta - 20\ln 2\rvert \le 0.01$.

## What PairingLab verifies

[PairingLab](https://piyushsao.org/pairing-lab/) contains **1,375 audited statements in 183 Lean 4 modules** covering selected results from Papers 1–4. The [coverage table](https://github.com/piyush314/pairing-lab/blob/main/Coverage.md) lists proved, conditional and open steps. Twenty statements depend on a compiled arithmetic check. Paper 5 gives a separate analytic proof with rational bounds.

## Series preprints

- P. Sao. _A Pairing-Source Lee–Yang Theorem for Attractive Hubbard Systems._ Zenodo preprint, 2026 {% cite sao2026pairing %}.
- P. Sao. _Semidefinite Pairing-Source Matrices Characterize Uniform Fermionic Lee–Yang Zeros._ Zenodo preprint, 2026 {% cite sao2026semidefinite %}.
- P. Sao. _A Lee–Yang Circle Theorem for Equal-Time Fermionic Pairing Measurements._ Zenodo preprint, 2026 {% cite sao2026circle %}.
- P. Sao. _Finite Certificates for All-Temperature Monotonicity of Pairing-Source Curvature._ Zenodo preprint, 2026 {% cite sao2026curvature %}.
- P. Sao. _Lee–Yang Structure Does Not Imply Thermal Monotonicity._ Zenodo preprint, 2026 {% cite sao2026monotonicity %}.
