# Personal Site + Blog (Chirpy)

Template hiện tại dùng **Chirpy** (Jekyll theme) cho GitHub Pages.

## Viết bằng ngôn ngữ gì?
- **Nội dung**: Markdown (`.md`)
- **Cấu hình**: YAML (`_config.yml`)
- **Template**: Liquid (Jekyll)

## Cấu trúc chính
- `_config.yml`: cấu hình website
- `_posts/*.md`: bài blog
- `_tabs/about.md`: tab About
- `_tabs/projects.md`: tab Projects
- `.github/workflows/pages.yml`: build/deploy tự động lên GitHub Pages

## Cách xem trên web (GitHub Pages)
1. Tạo repo public tên `your-username.github.io`.
2. Push toàn bộ source này lên nhánh `main`.
3. Vào **Settings > Pages**.
4. Ở **Build and deployment**, chọn **Source: GitHub Actions**.
5. Chờ workflow chạy xong, mở `https://your-username.github.io`.

## Cách đăng bài mới
Tạo file trong `_posts` với format:

`YYYY-MM-DD-ten-bai-viet.md`

Ví dụ:

`2026-08-01-gioi-thieu-du-an.md`

Front matter mẫu:

```md
---
title: "Giới thiệu dự án"
date: 2026-08-01 09:00:00 +0700
categories: [project]
tags: [jekyll, github-pages]
---

Nội dung markdown ở đây...
```

## Làm việc hằng ngày
- Sửa nội dung Markdown ở máy cá nhân.
- `git add .`
- `git commit -m "update content"`
- `git push`

Mỗi lần push, GitHub sẽ tự build và cập nhật site.
