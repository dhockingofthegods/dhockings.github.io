# Personal Site + Blog (GitHub Pages)

Template tối giản dùng **Jekyll** (được GitHub Pages hỗ trợ sẵn).

## Viết bằng ngôn ngữ gì?
- **Nội dung**: Markdown (`.md`)
- **Cấu hình**: YAML (`_config.yml`)
- **Template**: Liquid (cú pháp `{% ... %}`, `{{ ... }}`)

## Cấu trúc
- `index.md`: Trang chủ
- `projects.md`: Danh sách dự án
- `blog.md`: Danh sách bài viết
- `_posts/*.md`: Bài blog
- `_config.yml`: Cấu hình site

## Cách đăng bài mới
Tạo file trong `_posts` theo format:

`YYYY-MM-DD-ten-bai-viet.md`

Ví dụ:
`2026-08-01-gioi-thieu-du-an.md`

Và thêm front matter:

```md
---
layout: post
title: "Giới thiệu dự án"
date: 2026-08-01 09:00:00 +0700
categories: [project]
---

Nội dung markdown ở đây...
```

## Deploy lên GitHub Pages
1. Tạo repo public tên: `your-username.github.io`
2. Upload toàn bộ file này lên repo
3. Vào **Settings > Pages**
4. Ở **Build and deployment**, chọn **Deploy from a branch**
5. Branch: `main` / folder: `/ (root)`
6. Chờ 1-2 phút, truy cập: `https://your-username.github.io`

## Làm việc hằng ngày (local -> git push)
- Sửa file `.md` ở máy cá nhân
- `git add .`
- `git commit -m "update content"`
- `git push`

Mỗi lần push, site sẽ tự cập nhật.
