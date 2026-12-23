---
layout: page
title: Notes
lead: "Digital garden chứa các ghi chú ngắn gọn, công thức tra cứu nhanh (cheat sheet), nhóm Lie, toán ước lượng và mẹo triển khai."
permalink: /notes/
section: notes
math: false
---

{% assign notes_sorted = site.notes | sort: "date" | reverse %}
{% assign seen_tags = "|" %}
{% for item in notes_sorted %}
  {% for tag in item.tags %}
    {% assign token = "|" | append: tag | append: "|" %}
    {% unless seen_tags contains token %}
      {% assign seen_tags = seen_tags | append: tag | append: "|" %}
    {% endunless %}
  {% endfor %}
{% endfor %}
{% assign unique_tags = seen_tags | split: "|" | sort %}

<div class="filter-bar" data-filter-bar data-filter-target=".post-row" role="group" aria-label="Lọc ghi chú theo tag">
  <button type="button" class="filter-pill is-active" data-filter-tag="all" aria-pressed="true">Tất cả</button>
  {% for tag in unique_tags %}
    {% if tag != "" %}
      <button type="button" class="filter-pill" data-filter-tag="{{ tag }}" aria-pressed="false">#{{ tag }}</button>
    {% endif %}
  {% endfor %}
</div>

<ul class="post-list">
  {% for item in notes_sorted %}
  <li class="post-row" data-tags="{{ item.tags | join: '|' }}">
    <time datetime="{{ item.date | date_to_xmlschema }}">{{ item.date | date: "%Y-%m-%d" }}</time>
    <a class="post-row-title" href="{{ item.url | relative_url }}">{{ item.title }}</a>
    <span class="row-kind row-kind-note">Note</span>
  </li>
  {% endfor %}
</ul>

<p class="empty-filter-msg" data-filter-empty hidden>Chưa có ghi chú nào thuộc tag này.</p>
