---
layout: page
title: Paper Dissections
lead: "Phân tích có cấu trúc các bài báo robotics & AI: động cơ, kiến trúc, công thức toán cốt lõi, code tối giản, ablation và điểm yếu thực tế."
permalink: /papers/
section: papers
math: false
---

{% assign papers_sorted = site.papers | sort: "date" | reverse %}
{% assign seen_tags = "|" %}
{% for item in papers_sorted %}
  {% for tag in item.tags %}
    {% assign token = "|" | append: tag | append: "|" %}
    {% unless seen_tags contains token %}
      {% assign seen_tags = seen_tags | append: tag | append: "|" %}
    {% endunless %}
  {% endfor %}
{% endfor %}
{% assign unique_tags = seen_tags | split: "|" | sort %}

<div class="filter-bar" data-filter-bar data-filter-target=".paper-row" role="group" aria-label="Lọc bài phân tích theo tag">
  <button type="button" class="filter-pill is-active" data-filter-tag="all" aria-pressed="true">Tất cả</button>
  {% for tag in unique_tags %}
    {% if tag != "" %}
      <button type="button" class="filter-pill" data-filter-tag="{{ tag }}" aria-pressed="false">#{{ tag }}</button>
    {% endif %}
  {% endfor %}
</div>

<ul class="paper-list">
  {% for item in papers_sorted %}
  <li class="paper-row" data-tags="{{ item.tags | join: '|' }}">
    <div class="paper-row-meta">
      <time datetime="{{ item.date | date_to_xmlschema }}">{{ item.date | date: "%Y-%m-%d" }}</time>
      {% if item.paper_venue %}
        <span class="venue-badge">{{ item.paper_venue }}{% if item.paper_year %} {{ item.paper_year }}{% endif %}</span>
      {% endif %}
    </div>
    <a class="paper-row-title" href="{{ item.url | relative_url }}">{{ item.title }}</a>
    {% if item.tldr %}
      <p class="paper-row-tldr">{{ item.tldr }}</p>
    {% endif %}
    {% if item.tags and item.tags.size > 0 %}
      <div class="paper-row-tags">
        {% for tag in item.tags %}
          <span class="mini-tag">#{{ tag }}</span>
        {% endfor %}
      </div>
    {% endif %}
  </li>
  {% endfor %}
</ul>

<p class="empty-filter-msg" data-filter-empty hidden>Chưa có bài phân tích nào thuộc tag này.</p>
