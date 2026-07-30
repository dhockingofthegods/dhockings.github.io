---
layout: page
title: Blog
permalink: /blog/
published: false
---

{% for post in site.posts %}
- [{{ post.title }}]({{ post.url | relative_url }}) — {{ post.date | date: "%d/%m/%Y" }}
{% endfor %}

{% if site.posts.size == 0 %}
Chưa có bài viết nào.
{% endif %}
