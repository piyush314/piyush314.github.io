---
layout: page
title: Communication-Efficient HPC
description: Cross-Cutting Optimization for Distributed Computing
importance: 8
category: research
related_publications: true
mermaid:
  enabled: true
---

## The Communication Bottleneck

Across sparse solvers, graph algorithms, and tensor computations, the same fundamental challenge emerges: **communication dominates runtime at scale.** Modern supercomputers have abundant floating-point capability, but moving data between nodes, between CPU and GPU, or even between cache levels remains expensive.

This research thread develops cross-cutting techniques for reducing communication in distributed HPC applications.

```mermaid
graph TB
    subgraph Optimizations[Performance Optimizations]
        direction TB
        CA[Comm Avoidance]
        HET[Heterogeneous Accel]
        TRI[Sparse Triangular]
        MXP[Mixed Precision]
        MPI[MPI Optimization]
        SRI[Semiring Kernels]
    end

    subgraph Impact[Impact Areas]
        SCI[Scientific Simulations]
        KGA[Knowledge Graphs]
        ML[Machine Learning]
    end

    Optimizations --> Impact

    style Optimizations fill:#f0f7ff,stroke:#1a73e8,stroke-width:2px
    style CA fill:#e6f4ea,stroke:#137333
    style HET fill:#fef7e0,stroke:#e37400
    style TRI fill:#f3e8fd,stroke:#7627bb
    style MXP fill:#fce8e6,stroke:#d93025
    style MPI fill:#e8f5e9,stroke:#2e7d32
    style SRI fill:#fff3e0,stroke:#e65100
```

## Communication-Avoiding 3D Algorithms

The central theme: arranging processes in a 3D grid and selectively replicating data yields asymptotic communication reductions.

- **3D Sparse LU Factorization**: O(√log n) volume and O(log n) latency reduction for planar graphs
- **3D Sparse Triangular Solve**: One-sided MPI with message-driven GPU parallelism
- **3D APSP**: Extended to distributed graph analytics

## Heterogeneous Architecture Support

### HALO: Highly Asynchronous Lazy Offload

Efficient CPU–GPU co-processing by using data replication strategies that reduce host-device communication. Mirrors the philosophy of 3D factorization applied to heterogeneous nodes.

### Multi-Vendor GPU Support

Developed unified code paths supporting:

- NVIDIA GPUs (CUDA)
- AMD GPUs (HIP/ROCm)
- Intel GPUs (SYCL/oneAPI)

## Exascale MPI Optimization

I led the effort to scale the distributed all-pairs shortest paths (APSP) solver on Summit and Frontier for two ACM Gordon Bell Prize finalist projects. Ramakrishnan Kannan led the biomedical knowledge graph applications. The [end-to-end APSP benchmarks](https://piyushsao.org/publications/parallelfw/#gordon-bell-heading) reached **136 PFLOP/s on Summit** (SC20) and **1.004 EFLOP/s on Frontier** (SC22).

The distributed Floyd–Warshall method described in our ParallelFW paper arranges MPI processes in a two-dimensional grid. Each process can start broadcasting the next panels while GPUs finish computing the current update. Our EuroMPI 2023 paper examines how these communication techniques improve performance for both APSP and the mixed-precision dense solver `HPL-MxP`.

## Community Standards

Co-authored the **Interface for Sparse Linear Algebra Operations** (2024), a community standard defining portable APIs for sparse LA across vendors and implementations. This 26-author effort establishes common interfaces that enable algorithm-library interoperability.

## Key Publications

- P. Sao, R. Kannan, X.S. Li, R. Vuduc. _A communication-avoiding 3D sparse triangular solver._ ICS 2019 {% cite sao2019ics %}.
- P. Sao, H. Lu, R. Kannan, V. Thakkar, R. Vuduc, T. Potok. _Scalable All-pairs Shortest Paths for Huge Graphs on Multi-GPU Clusters._ HPDC 2021 ([Interactive page](https://piyushsao.org/publications/parallelfw/)) {% cite sao2020scalable %}.
- Y. Liu, N. Ding, P. Sao, S. Williams, X.S. Li. _Unified Communication Optimization Strategies for Sparse Triangular Solver on CPU and GPU Clusters._ SC 2023 {% cite liu2023unified %}.
- H. Lu, P. Sao, M. Matheson, R. Kannan, F. Wang, T. Potok. _Optimizing Communication in 2D Grid-Based MPI Applications at Exascale._ EuroMPI 2023 {% cite lu2023optimizing %}.
- V. Thakkar, R. Kannan, P. Sao, et al. _Dense semiring linear algebra on modern CUDA hardware._ SIAM CSE 2021 {% cite thakkar2021dense %}.
- A. Abdelfattah, ..., P. Sao, et al. _Interface for sparse linear algebra operations._ arXiv:2411.13259, 2024 {% cite abdelfattah2024interface %}.

## Connection to Other Projects

These optimization techniques are applied across:

- **SuperLU_DIST**: 3D factorization and triangular solve
- **Knowledge Graphs**: DSNAPSHOT and COAST communication patterns
- **ArborX**: Distributed spatial queries
- **Sparsitute**: Communication lower-bound theory
