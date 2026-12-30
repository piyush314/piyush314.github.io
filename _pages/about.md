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

I design algorithms for supercomputers. I study how to solve large systems of equations, search graphs and train machine learning models with less computation and less data movement.

<div class="frontier-highlight" markdown="1">
## Frontier takes first place in Graph500

I led the end-to-end algorithm and implementation behind Frontier’s breadth-first search—from random number generation to distributed sparse collectives and GPU kernels. In collaboration with Hao Lu and Mike Matheson, we scaled the Graph500 submission across 9,856 nodes to **757.6 trillion edge traversals per second**, taking first place worldwide in November 2026.

{% include frontier_links.liquid %} · [Official results]({{ site.data.frontier.results }})

</div>

At ORNL’s [Computer Science and Mathematics Division](https://www.ornl.gov/division/csmd), I work on sparse linear solvers, graph traversal, shortest paths and clustering. My algorithms are part of [SuperLU_DIST]({{ '/projects/2_superlu/' | relative_url }}) and [ArborX]({{ '/projects/3_arborx/' | relative_url }}).

I studied at [IIT Madras](https://www.iitm.ac.in/) and earned my PhD at [Georgia Tech](https://cse.gatech.edu/), where I worked with [Richard Vuduc](https://vuduc.org/) in the [HPC Garage](https://hpcgarage.org/).

[Publications]({{ '/publications/' | relative_url }}) · [CV and résumé]({{ '/cv/' | relative_url }}) · [Google Scholar](https://scholar.google.com/citations?user={{ site.scholar_userid }})

Email me at [{{ site.email }}](mailto:{{ site.email | encode_email }}) or [{{ site.ornl_email }}](mailto:{{ site.ornl_email | encode_email }}).
