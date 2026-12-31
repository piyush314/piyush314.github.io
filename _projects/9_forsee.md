---
layout: page
title: FORSEE
seo_title: FORSEE — Formalized Matrix Arithmetic in Lean 4
description: 1,809 Lean 4 Theorems for Quantized Matrix Multiplication and Reduction Trees
importance: 2
category: research
related_publications: true
---

## Machine-Checked Low-Precision Linear Algebra

Low-precision matrix multiplication and floating-point reduction trees rely on delicate algebraic invariants: gauge transformations that preserve `AB` while reshaping quantization error, SVD witnesses for representation-independent error floors, tree ancestor kernels separating variance from coherent drift, and finite-precision rounding or diagonalization budgets. Pen-and-paper arguments often leave boundary regimes—such as zero-variance leaves, singular factors, tied eigenspaces, or intermediate rational bit growth—implicit.

**FORSEE** (_Formalized Matrix Arithmetic in Lean 4_) is a Lean 4.19.0 and Mathlib v4.19.0 formalization of four manuscripts by Piyush Sao, Narasinga Miniskar, Pedro Valero-Lara, Keita Teranishi, and Sudip Seal. It comprises **1,809 theorems** (2,891 mapped declarations) across **146 Lean modules**, audited with `#print axioms` so that every theorem depends only on Lean's standard foundations (`propext`, `Classical.choice`, `Quot.sound`) with zero `sorry`, `admit`, `native_decide`, or custom axioms.

- **Interactive project site & proof explorer:** [piyushsao.org/forsee](https://piyushsao.org/forsee/)
- **Lean 4 source & 35-cell SymPy notebook:** [github.com/piyush314/forsee](https://github.com/piyush314/forsee)

## Coverage Across Four Manuscripts

<div class="table-responsive" markdown="1" role="region" tabindex="0" aria-label="FORSEE coverage by manuscript">

| Manuscript                           | Lean Modules |  Theorems | Proved Entries | Definitions | Open Questions | Counterexamples |
| ------------------------------------ | -----------: | --------: | -------------: | ----------: | -------------: | --------------: |
| Product-preserving preconditioning   |           48 |       452 |             33 |           1 |              0 |               0 |
| Nuclear-norm quantization floor      |            3 |       121 |             15 |           1 |              4 |               0 |
| Floating-point reduction trees       |            2 |        93 |             13 |           2 |              0 |               1 |
| Product-aware deterministic rounding |           93 |     1,143 |             20 |           2 |              3 |               0 |
| **Total**                            |      **146** | **1,809** |         **81** |       **6** |          **7** |           **1** |

</div>

## What Formalization Surfaced

1. **Zero-weight Huffman entropy boundary (Reduction Trees, Prop. 4.4):** When a zero-variance leaf must be retained for weights `(1, 0)`, every full two-leaf binary tree places both leaves at depth `1`, giving weighted cost `1` at zero entropy and refuting the unqualified strict upper bound (`Atlas.Trees.zero_weight_obstruction`). `Atlas.Trees.Code.huffman_entropy` proves Huffman optimality allowing zero weights and establishes the strict entropy upper bound under strictly positive weights.
2. **Certified rational Jacobi convergence vs. fixed-precision stagnation:** For any fixed rational angle precision `b`, `JacobiStagnation` constructs a symmetric `2 × 2` matrix whose squared off-diagonal residual stays at `8` for every plane budget. `JacobiSolve.solveTolerance` computes input-dependent bit-length caps `(b, F)` from `(M, ε)` that guarantee residual norm and sorted eigenvalue errors at most `ε`, together with eigenspace projector convergence across repeated eigenvalues.
3. **End-to-end Boolean gate accounting over 24 scalar networks:** `BitCostScalar` proves exact output correctness and Boolean gate counts (charging one gate per `AND`, `OR`, `XOR`, and `NOT`) across 24 natural, Euclidean, integer-root, and canonical rational opcodes. `ExecEndToEnd` instruments the rational ellipsoid and heavy-row solvers directly, deriving polynomial gate guarantees from the input bit payload alone without external intermediate-operand promises.
4. **Tape-machine vs. certificate-verifier equivalence:** `VerifierEquivalence` proves `MachineNP L ↔ StreamNP L` on binary strings and `EncodedVerifier` extends equivalence to typed `Fast` encoders, while `WireDiagonal` and `WireBoundary` prove by diagonalization that unrestricted compilation fails when quantifying over arbitrary prefix-free `Wire` encodings (`unrestricted_equivalence_false`).

## Formalized Manuscripts

- P. Sao, N. Miniskar, P. Valero-Lara, K. Teranishi, S. Seal. _Product-Aware Deterministic Rounding for Quantized Matrix Multiplication._ arXiv:2609.31641, 2026 {% cite sao2026rounding %}.
- P. Sao, N. Miniskar, P. Valero-Lara, K. Teranishi, S. Seal. _A Nuclear-Norm Lower Bound for Dithered Scalar Quantization of Matrix Products._ arXiv:2609.05641, 2026 {% cite sao2026nuclearnorm %}.
- P. Sao, N. Miniskar, P. Valero-Lara, K. Teranishi, S. Seal. _A Second-Moment Theory for Floating-Point Reduction Trees._ arXiv:2607.18758, 2026 {% cite sao2026secondmoment %}.
- P. Sao, N. Miniskar, P. Valero-Lara, K. Teranishi, S. Seal. _Contraction-Gauge Preconditioning for Quantized Matrix Multiplication._ arXiv:2607.18745, 2026 {% cite sao2026contraction %}.
