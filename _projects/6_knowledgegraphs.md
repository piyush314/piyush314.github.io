---
layout: page
title: Knowledge Graph Analytics
description: Exascale Graph Algorithms for Biomedical Discovery
importance: 6
category: research
related_publications: true
mermaid:
  enabled: true
---

## From Text to Discovery

Biomedical literature doubles every few years. Hidden within millions of papers are connections that no single researcher could find: drug A treats disease X through pathway Y, but these facts span decades of publications across disciplines. **Knowledge graph analytics makes these connections computable.**

I led the development of the distributed all-pairs shortest paths (APSP) solver and the effort to scale it on Summit and Frontier. Ramakrishnan Kannan led the biomedical knowledge graph applications. Both projects were **ACM Gordon Bell Prize finalists**.

The two teams used the distributed Floyd–Warshall method described in our [ParallelFW paper](https://piyushsao.org/publications/parallelfw/). We measured performance by timing the APSP computation end to end, including communication between nodes. We excluded initialization and input/output.

## Algorithm Evolution

The core insight: the algebraic equivalence between Floyd-Warshall and Gaussian elimination enables importing sparse direct solver techniques to graph shortest-path computation.

```mermaid
graph TB
    subgraph Evolution[APSP Algorithm Evolution]
        direction LR
        S1[SuperFW - PPoPP 2020]
        S2[DSNAPSHOT - SC 2020]
        S2B[ParallelFW - HPDC 2021]
        S3[COAST - SC 2022]
        S4[2D-Grid MPI - EuroMPI 2023]
        S1 -->|scale out| S2
        S2 --> S2B
        S2B -->|exascale| S3
        S3 --> S4
    end

    subgraph Techniques[Sparse Solver Techniques]
        T1[Fill-reducing Ordering]
        T2[Symbolic Analysis]
        T3[Supernodal Traversal]
        T4[Elimination Tree]
    end

    Techniques --> S1

    subgraph Applications
        KG[Knowledge Graphs]
        BM[Biomedical Mining]
        DR[Drug Discovery]
    end

    S3 --> Applications

    style Evolution fill:#f0f7ff,stroke:#1a73e8,stroke-width:2px
    style Techniques fill:#e6f4ea,stroke:#137333
    style Applications fill:#fce8e6,stroke:#d93025
```

### SuperFW: Supernodal APSP (PPoPP 2020)

Applies sparse Cholesky-style techniques—nested-dissection ordering, symbolic analysis, supernodal block-sparse traversal, and elimination-tree parallelism—to Floyd–Warshall ([interactive companion]({{ '/publications/superfw/' | relative_url }})). Achieves up to **123× speedup** over blocked Floyd–Warshall and up to **52× speedup** over multithreaded Dijkstra on 32 cores.

### DSNAPSHOT on Summit (SC20)

DSNAPSHOT used GPUs to compute shortest paths on a graph with 4.43 million vertices. The run took **21.3 minutes on 4,096 Summit nodes** (24,576 GPUs), sustaining **136 PFLOP/s** at 90% parallel efficiency. The team also used the solver to study connections in the biomedical literature.

### ParallelFW on GPU clusters (HPDC 2021)

Our [interactive companion](https://piyushsao.org/publications/parallelfw/) shows how `Co-ParallelFW` overlaps communication with computation. On 256 Summit nodes, it reached **8.1 PFLOP/s** at 80% parallel efficiency. The memory-efficient version, `Me-ParallelFW`, streams tiles from host memory to the GPUs. It handled graphs 2.5 times as large as the baseline could process.

### COAST on Frontier (SC22)

We adapted the distributed solver to Frontier’s AMD GPUs. COAST computed shortest paths on a graph with 7.06 million vertices in **11.7 minutes on 9,200 Frontier nodes**, sustaining **1.004 EFLOP/s**. The team used the SPOKE biomedical knowledge graph to validate connections found in the literature.

Our EuroMPI 2023 paper describes how we organized MPI processes in a two-dimensional grid and overlapped broadcasts with computation to keep GPUs busy.

## Biomedical Applications

Applied to COVID-19 Open Research Dataset (CORD-19) and the SPOKE biomedical knowledge network for:

- Drug repurposing candidates
- Treatment pathway discovery
- Cross-discipline hypothesis generation

## Technology Transfer

**US Patent 12,417,246**: _Knowledge graph analytics kernels in high performance computing_ (2025)

The algorithms developed here have been patented and transitioned to production use, enabling real-world biomedical discovery.

## Key Publications

- P. Sao, R. Kannan, P. Gera, R. Vuduc. _A Supernodal All-Pairs Shortest Path Algorithm._ PPoPP 2020 ([Interactive page]({{ '/publications/superfw/' | relative_url }})) {% cite sao2020supernodal %}.
- R. Kannan, P. Sao, H. Lu, et al. _Scalable Knowledge Graph Analytics at 136 Petaflop/s._ SC 2020. **Gordon Bell Finalist** {% cite kannan2020scalable %}.
- P. Sao, H. Lu, R. Kannan, V. Thakkar, R. Vuduc, T. Potok. _Scalable All-pairs Shortest Paths for Huge Graphs on Multi-GPU Clusters._ HPDC 2021 ([Interactive page](https://piyushsao.org/publications/parallelfw/)) {% cite sao2020scalable %}.
- R. Kannan, P. Sao, H. Lu, et al. _Exaflops Biomedical Knowledge Graph Analytics._ SC 2022. **Gordon Bell Finalist** {% cite kannan2022exaflops %}.
- H. Lu, P. Sao, M. Matheson, R. Kannan, F. Wang, T. Potok. _Optimizing Communication in 2D Grid-Based MPI Applications at Exascale._ EuroMPI 2023 {% cite lu2023optimizing %}.
