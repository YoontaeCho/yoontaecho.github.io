---
layout: page
title: projects
permalink: /projects/
nav: true
nav_order: 2
---

<link rel="stylesheet" href="{{ '/assets/projects/projects.css' | relative_url | bust_file_cache }}">

<ul class="project-list">
  {% assign sorted_projects = site.projects | where_exp: "project", "project.listed != false" | sort: "importance" %}
  {% for project in sorted_projects %}
    <li>
      <a class="project-entry" href="{{ project.project_link | default: project.url | relative_url }}">
        <img src="{{ project.img | relative_url }}" alt="">
        <div>
          <h2>{{ project.title | escape }}{% if project.subtitle %} <span>{{ project.subtitle | escape }}</span>{% endif %}</h2>
          <p class="project-meta">{{ project.description | escape }}</p>
          {% if project.summary %}<p>{{ project.summary | escape }}</p>{% endif %}
        </div>
      </a>
    </li>
  {% endfor %}
</ul>
