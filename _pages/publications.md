---
layout: page
permalink: /publications/
title: publications
seo_title: Research Publications and Preprints
description: Research publications and preprints in reverse chronological order.
nav: true
nav_order: 2
---

{% capture bibliography_markup %}{% bibliography %}{% endcapture %}
{% assign archive = bibliography_markup | publication_archive %}

{% include bib_search.liquid %}

<div class="publication-archive">
  <nav class="paper-years" aria-label="Jump to publication year">
    <strong>Year</strong>
    {% for year in archive.years %}
      <a href="#year-{{ year }}">{{ year }}</a>
    {% endfor %}
    <a class="return-filters" href="#paper-filters" hidden>Filters ↑</a>
  </nav>
  <div class="publications" id="paper-list">
    {{ archive.html }}
  </div>
</div>
