---
layout: about
title: about
permalink: /
subtitle: Algorithms, Machine Learning Stability, and Mathematical Physics

profile:
  align: right
  image: avatar.jpeg
  alt: Portrait of Piyush K. Sao
  image_circular: false
  more_info: >
    <p>Staff Scientist, CSMD · ORNL</p>
    <p>1 Bethel Valley Rd</p>
    <p>Oak Ridge, TN 37830</p>

news: true
selected_papers: true
social: true
---

<p class="home-thesis">
  I study the algebraic and analytic structure behind hard computational and physical systems, translating exact mathematical insight into both rigorous
  proofs and leadership-scale software.
</p>

Deep mathematical structure and hardware-level execution rarely live in the same workflow. I work directly at their intersection. Whether diagnosing why a neural network destabilizes mid-training, removing communication bottlenecks across ten thousand GPUs, or proving finite-temperature phase behavior in a quantum lattice, I isolate the underlying operator or complex-analytic mechanism first and build exact methods from there.

I conduct this research in the [Computer Science and Mathematics Division](https://www.ornl.gov/division/csmd) at [Oak Ridge National Laboratory](https://www.ornl.gov/staff-profile/piyush-k-sao), following my PhD at [Georgia Tech](https://cse.gatech.edu/). Looking ahead, my work focuses on closing the gap between provable mathematical guarantees and large-scale execution for next-generation AI and scientific computing.

<section class="home-section" aria-labelledby="research-pillars-heading">
  <h2 id="research-pillars-heading">Research Pillars</h2>
  <div class="research-pillars">
    <div class="pillar-card">
      <h3>Extreme-Scale Numerical Algorithms &amp; HPC</h3>
      <p>
        Data movement, not raw arithmetic, limits modern supercomputers. I design
        <a href="{{ '/projects/2_superlu/' | relative_url }}">communication-avoiding sparse solvers</a>, exact matrix kernels, and
        <a href="{{ '/projects/6_knowledgegraphs/' | relative_url }}">distributed graph algorithms</a> matched to real hardware hierarchies, from
        single-GPU registers to nearly ten thousand nodes. These methods turn network- and memory-bound workloads into scalable scientific tools.
      </p>
    </div>
    <div class="pillar-card">
      <h3>Analytic Foundations of Machine Learning</h3>
      <p>
        Modern training pipelines often fail in ways that standard real-valued optimization theory cannot predict. I apply complex analysis and exact
        algebraic decompositions to locate the <a href="https://piyushsao.org/ghosts-of-softmax/">singularities behind training collapse</a>,
        gradient instability, and <a href="{{ '/publications/amplitude-decoupling/' | relative_url }}">ill-conditioned kernel evaluations</a>.
        Removing these pathologies at their mathematical source yields faster, more reliable training without fragile tuning.
      </p>
    </div>
    <div class="pillar-card">
      <h3>Mathematical Physics &amp; Spectral Theory</h3>
      <p>
        Strongly correlated quantum systems resist brute-force simulation because their phase behavior depends on subtle finite-temperature spectral
        properties. I develop <a href="https://piyushsao.org/ramanujan-pairing/">resolvent certificates, spectral bounds</a>, and
        <a href="{{ '/publications/lee-yang-fermions/' | relative_url }}">complex-plane zero theorems</a> to establish pairing and phase order
        rigorously, providing analytical ground truth where numerical approximations break down.
      </p>
    </div>
  </div>
</section>

<section class="home-section" aria-labelledby="selected-impact-heading">
  <h2 id="selected-impact-heading">Selected Impact</h2>
  <ul class="impact-list">
    <li>
      <strong>#1 World Record, Graph500 (Nov 2026):</strong> Led the algorithm design and implementation behind Frontier's 757,616 GTEPS BFS record
      (nearly double the previous top score), partnering with OLCF's Hao Lu and Mike Matheson on exascale benchmarking and official submission.
      ({% include frontier_links.liquid %} · <a href="{{ site.data.frontier.results }}">Official results</a>)
    </li>
    <li>
      <strong>SIAM SIAG/Supercomputing Best Paper Prize (2022):</strong> First-authored the prize-winning 3D communication-avoiding sparse LU
      algorithm in <a href="{{ '/projects/2_superlu/' | relative_url }}"><code>SuperLU_DIST</code></a> (with Xiaoye S. Li and Richard Vuduc),
      delivering up to 27× speedups over prior 2D solvers across production scientific codes.
    </li>
    <li>
      <strong>2× ACM Gordon Bell Prize Finalist (SC20, SC22):</strong> Led the
      <a href="{{ '/projects/6_knowledgegraphs/' | relative_url }}">all-pairs shortest-path solver</a> design and exascale scalability (DSNAPSHOT,
      COAST) for biomedical knowledge graph analytics—scaling from 136 PF/s on Summit to 1 exaflop on Frontier (with application lead Ramakrishnan
      Kannan).
    </li>
    <li>
      <strong>Quantum Many-Body Physics:</strong> Proved a
      <a href="{{ '/publications/lee-yang-fermions/' | relative_url }}">pairing-source Lee–Yang theorem</a> for the attractive Hubbard model—resolving
      a fermionic Lee–Yang problem open for 50 years—alongside a
      <a href="{{ '/projects/11_ramanujan_pairing/' | relative_url }}">sufficient spectral condition</a> for finite-temperature pairing order
      <em>(preprints, 2026)</em>.
    </li>
    <li>
      <strong>Machine Learning Stability (NeurIPS 2026 &amp; <em>Ghosts of Softmax</em>):</strong> Derived
      <a href="{{ '/publications/amplitude-decoupling/' | relative_url }}">exact pole-canceling amplitude decoupling</a> for evaluation-efficient
      Gaussian process training (NeurIPS 2026) and identified the
      <a href="https://piyushsao.org/ghosts-of-softmax/">complex ghost singularities</a> behind stability limits in softmax cross-entropy.
    </li>
  </ul>
</section>

<p class="home-links">
  <a href="{{ '/publications/' | relative_url }}">Publications</a> · <a href="{{ '/projects/' | relative_url }}">Projects</a> ·
  <a href="{{ '/cv/' | relative_url }}">CV and résumé</a> ·
  <a href="https://scholar.google.com/citations?user={{ site.scholar_userid }}">Google Scholar</a>
</p>

Email me at [{{ site.email }}](mailto:{{ site.email | encode_email }}) or [{{ site.ornl_email }}](mailto:{{ site.ornl_email | encode_email }}).
