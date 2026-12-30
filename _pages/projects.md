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
  <a id="{{ category }}" href=".#{{ category }}">
    <h2 class="category">{{ category }}</h2>
  </a>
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
        <div class="card h-100">
          <div class="card-body">
            <h2 class="card-title">Graph500 on Frontier</h2>
            <p class="card-text">Frontier ranked first in the November 2026 breadth-first search benchmark.</p>
            <p class="frontier-coverage mb-0">{% include frontier_links.liquid stacked=true %}</p>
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
  <p class="mt-3">
    <strong>Code on GitHub</strong><br>
    {% for repo in site.data.repositories.github_repos %}
    <a href="{{ repo | prepend: 'https://github.com/' | escape }}">{{ repo | split: '/' | last | escape }}</a>{% unless forloop.last %} · {% endunless %}
    {% endfor %}
  </p>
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
