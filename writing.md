---
layout: page
title: Writing
lead: "Các bài viết chuyên sâu về kỹ thuật robotics, mô phỏng, triển khai thực tế và ghi nhận từ quá trình làm hệ thống."
permalink: /writing/
section: writing
math: false
---

{% assign seen_tags = "|" %}
{% for post in site.posts %}
  {% for tag in post.tags %}
    {% assign token = "|" | append: tag | append: "|" %}
    {% unless seen_tags contains token %}
      {% assign seen_tags = seen_tags | append: tag | append: "|" %}
    {% endunless %}
  {% endfor %}
{% endfor %}
{% assign unique_tags = seen_tags | split: "|" | sort %}

<div class="filter-bar" data-filter-bar data-filter-target=".post-row" role="group" aria-label="Lọc bài viết theo tag">
  <button type="button" class="filter-pill is-active" data-filter-tag="all" aria-pressed="true">Tất cả</button>
  {% for tag in unique_tags %}
    {% if tag != "" %}
      <button type="button" class="filter-pill" data-filter-tag="{{ tag }}" aria-pressed="false">#{{ tag }}</button>
    {% endif %}
  {% endfor %}
</div>

{% assign posts_by_year = site.posts | group_by_exp: "post", "post.date | date: '%Y'" %}
{% for group in posts_by_year %}
<section data-year-group>
  <h2 class="year-heading">{{ group.name }}</h2>
  <ul class="post-list">
    {% for post in group.items %}
    <li class="post-row" data-tags="{{ post.tags | join: '|' }}">
      <time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%Y-%m-%d" }}</time>
      <a class="post-row-title" href="{{ post.url | relative_url }}">{{ post.title }}</a>
      <span class="row-kind">Post</span>
    </li>
    {% endfor %}
  </ul>
</section>
{% endfor %}

<p class="empty-filter-msg" data-filter-empty hidden>Chưa có bài viết nào thuộc tag này.</p>
