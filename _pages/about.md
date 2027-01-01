---
layout: about
title: about
permalink: /
subtitle: Staff Scientist at <a href="https://www.ornl.gov/staff-profile/piyush-k-sao">Oak Ridge National Laboratory</a>

profile:
  align: right
  image: avatar.jpeg
  alt: Portrait of Piyush K. Sao
  image_circular: false
  more_info: >
    <p>1 Bethel Valley Rd</p>
    <p>Oak Ridge, TN 37830</p>

news: true
selected_papers: true
social: true
---

I design parallel algorithms and lead the effort to scale them to thousands of GPUs. How much data must processors exchange to solve a large system of equations? I use mathematical bounds on that communication to design [sparse solvers]({{ '/projects/2_superlu/' | relative_url }}) that move less data.

I led development and scaling of the [shortest-path solver]({{ '/projects/6_knowledgegraphs/' | relative_url }}) used in two ACM Gordon Bell Prize finalist projects. By overlapping communication with computation, we kept GPUs working while data moved between nodes. On Frontier, the solver sustained **1.004 exaflops** across 9,200 nodes.

<div class="frontier-highlight" markdown="1">
## Frontier takes first place in Graph500

I led the end-to-end algorithm and implementation behind Frontier’s breadth-first search—from random number generation to distributed sparse collectives and GPU kernels. In collaboration with Hao Lu and Mike Matheson, we scaled the Graph500 submission across 9,856 nodes to **757.6 trillion edge traversals per second**, taking first place worldwide in November 2026.

{% include frontier_links.liquid %} · [Official results]({{ site.data.frontier.results }})

</div>

At ORNL’s [Computer Science and Mathematics Division](https://www.ornl.gov/division/csmd), I work on sparse linear algebra, graph algorithms and [machine learning optimization]({{ '/publications/amplitude-decoupling/' | relative_url }}). My algorithms are part of [SuperLU_DIST]({{ '/projects/2_superlu/' | relative_url }}) and [ArborX]({{ '/projects/3_arborx/' | relative_url }}).

I also study [the mathematics of superconductivity]({{ '/projects/10_leeyang/' | relative_url }}). In a family of finite models, I classified which pairing fields keep all the zeros of the partition function on the imaginary axis. I then constructed a [counterexample]({{ '/publications/lee-yang-fermions/#monotonicity-counterexample' | relative_url }}) showing why that property alone cannot guarantee a stronger response to cooling.

I studied at [IIT Madras](https://www.iitm.ac.in/) and earned my PhD at [Georgia Tech](https://cse.gatech.edu/), where I worked with [Richard Vuduc](https://vuduc.org/) in the [HPC Garage](https://hpcgarage.org/).

[Publications]({{ '/publications/' | relative_url }}) · [CV and résumé]({{ '/cv/' | relative_url }}) · [Google Scholar](https://scholar.google.com/citations?user={{ site.scholar_userid }})

Email me at [{{ site.email }}](mailto:{{ site.email | encode_email }}) or [{{ site.ornl_email }}](mailto:{{ site.ornl_email | encode_email }}).
