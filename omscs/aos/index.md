---
layout: page
title: Advanced Operating Systems
nav_exclude: true
---

<ul>
{%- assign notes = site.static_files | where_exp: "f", "f.path contains '/omscs/aos/'" | where: "extname", ".html" | sort: "path" -%}
{%- for note in notes %}
  <li><a href="{{ note.path | relative_url }}">{{ note.basename | replace: "-", " " | capitalize }}</a></li>
{%- endfor %}
</ul>
