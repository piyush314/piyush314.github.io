---
layout: page
title: projects
seo_title: High-Performance Computing Research Projects
permalink: /projects/
description: Research projects in high-performance computing, numerical algorithms, graph analytics, and scientific software.
nav: true
nav_order: 3
display_categories: [software, research]
horizontal: false
---

<!-- pages/projects.md -->
<div class="projects">
{% if site.enable_project_categories and page.display_categories %}
  <!-- Display categorized projects -->
  {% for category in page.display_categories %}
  <h2 class="category" id="{{ category }}">{{ category }}</h2>
  {% assign categorized_projects = site.projects | where: "category", category %}
  {% assign sorted_projects = categorized_projects | sort: "importance" %}
  <!-- Generate cards for each project -->
  {% if page.horizontal %}
  <div class="container">
    <div class="row row-cols-2">
    {% for project in sorted_projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
    </div>
  </div>
  {% else %}
  <div class="grid">
    {% if category == 'research' %}
      <div class="grid-item">
        <div class="card h-100 hoverable frontier-card">
          <div class="card-body">
            <h2 class="card-title">Graph500 on Frontier</h2>
            <p class="card-text">Frontier ranked first in the November 2026 breadth-first search benchmark.</p>
            <p class="frontier-coverage">
              <a class="frontier-primary" href="{{ site.data.frontier.olcf }}">OLCF announcement</a>
              <a href="{{ site.data.frontier.hpcwire }}">HPCwire</a>
            </p>
          </div>
        </div>
      </div>
    {% endif %}
    {% for project in sorted_projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
  {% endif %}
  {% if category == 'software' and site.data.repositories.github_repos.size > 0 %}
  {% include repository/links.liquid %}
  {% endif %}
  {% endfor %}

{% else %}

<!-- Display projects without categories -->

{% assign sorted_projects = site.projects | sort: "importance" %}

  <!-- Generate cards for each project -->

{% if page.horizontal %}

  <div class="container">
    <div class="row row-cols-2">
    {% for project in sorted_projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
    </div>
  </div>
  {% else %}
  <div class="grid">
    {% for project in sorted_projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
  {% endif %}
{% endif %}
</div>
