---
layout: page
title: Graph500 on Frontier
description: How reusing one map of a graph helped Frontier rank first in the November 2026 breadth-first search benchmark.
importance: 0
category: research
---

How much of the work of one graph search can we reuse in the next? I spent nearly two years exploring that question at Oak Ridge National Laboratory, where I co-led the effort with Hao Lu and Mike Matheson.

## One graph, 64 starting points

Imagine a network of cities joined by roads. A breadth-first search tells you the fewest roads you must take to reach each city from a particular starting point. Change the starting point and the answers change, even though the roads stay the same.

Graph500 asks for searches from 64 randomly chosen starting points. On Frontier, our graph had about **1.1 trillion vertices and 17.6 trillion edges**. Even a single search can require thousands of processors to exchange information.

## What we changed

Our algorithm first builds a map of distances from a well-connected hub. Each new search reuses that map and focuses its work on finding shorter routes. Reducing the amount of information we need to move matters on a machine where processors often wait for data from memory or from other nodes.

## The November 2026 result

Frontier placed **first** on the [Graph500 breadth-first search list](https://graph500.org/?page_id=1477). The benchmark measures the rate of edge traversal in billions of traversed edges per second (GTEPS).

<figure class="graph500-comparison">
  <figcaption>Graph500 BFS throughput in GTEPS</figcaption>
  <div>Frontier <strong>757,616</strong></div>
  <div class="graph500-bar" aria-hidden="true"></div>
  <div>eos-dfw <strong>410,267</strong></div>
  <div class="graph500-bar" style="width: 54.15%" aria-hidden="true"></div>
</figure>

Frontier’s score was about 85% higher than the previous leader’s. These are scores for two different systems and graph sizes. They measure the combined performance of the machine and the algorithm.

[Read ORNL’s account of the team’s work](https://www.olcf.ornl.gov/2026/12/08/does-frontier-supercomputer-sets-record-with-new-algorithm-for-data-intensive-problems/)
