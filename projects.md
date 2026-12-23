---
layout: page
title: Projects
lead: "Một số dự án mã nguồn mở tiêu biểu về robot chân, SLAM, điều hướng và thị giác máy tính."
permalink: /projects/
section: projects
math: false
---

<div class="project-grid">
  {% for project in site.data.projects %}
  <a class="project-card" href="{{ project.repo }}" target="_blank" rel="noopener noreferrer">
    <div class="project-card-head">
      <span class="project-name">{{ project.name }}</span>
      <span class="project-lang">{{ project.language }}</span>
    </div>
    <p class="project-summary">{{ project.summary }}</p>
    {% if project.tags and project.tags.size > 0 %}
      <div class="project-tags">
        {% for tag in project.tags %}
          <span class="mini-tag">#{{ tag }}</span>
        {% endfor %}
      </div>
    {% endif %}
  </a>
  {% endfor %}
</div>

<p style="margin-top: 28px; color: var(--text-muted); font-size: 0.92rem;">
  Xem toàn bộ repositories trên <a href="https://github.com/{{ site.author.github }}" target="_blank" rel="noopener noreferrer">github.com/{{ site.author.github }} ↗</a>.
</p>
