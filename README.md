# dhockings — Blog Kỹ Thuật & Phân Tích Bài Báo Robotics

Website tĩnh tối giản xây dựng bằng **Jekyll** thuần (không phụ thuộc theme ngoài, tương thích 100% plugin gốc của GitHub Pages).

- **Live URL hiện tại:** https://dhockingofthegods.github.io/dhockings.github.io/
- **Repository:** https://github.com/dhockingofthegods/dhockings.github.io

> **Lưu ý về URL:** Vì tài khoản GitHub là `dhockingofthegods` còn tên repository là `dhockings.github.io`, GitHub Pages triển khai site dưới dạng *project site* tại `/dhockings.github.io/`. Nếu sau này bạn đổi tên repo thành `dhockingofthegods.github.io` để chạy ở domain gốc `https://dhockingofthegods.github.io/`, chỉ cần sửa `baseurl: ""` trong `_config.yml`.

## Cấu trúc thư mục

```text
├── _config.yml         # Cấu hình Jekyll, collections & plugin
├── _data/
│   ├── navigation.yml  # Menu điều hướng top bar
│   └── projects.yml    # Danh sách dự án hiển thị ở Home & Projects
├── _includes/          # Head, Header, Footer, Search Dialog, Scripts
├── _layouts/           # default, home, page, post, paper
├── _papers/            # Các bài Paper Dissections
├── _posts/             # Các bài viết kỹ thuật (Writing)
├── _notes/             # Ghi chú ngắn / Digital Garden (Notes)
├── _templates/         # Mẫu Markdown để viết bài mới nhanh (excluded khi build)
├── assets/
│   ├── css/style.css   # Giao diện tối giản (Light/Dark + Rouge + Print)
│   ├── js/main.js      # Search, ToC scroll-spy, Copy code, Tag filter, KaTeX, Mermaid
│   └── favicon.svg
├── index.md            # Trang chủ
├── writing.md          # Danh sách bài viết theo năm + lọc tag
├── papers.md           # Danh sách Paper Dissections + lọc tag
├── notes.md            # Danh sách Notes + lọc tag
├── projects.md         # Danh sách dự án GitHub
├── about.md            # Trang giới thiệu
├── 404.md              # Trang báo lỗi 404
└── search.json         # Chỉ mục JSON cho hộp tìm kiếm (/)
```

## Cách đăng bài mới

### 1. Paper Dissection mới
Copy `_templates/paper-dissection.md` vào `_papers/YYYY-MM-DD-ten-paper.md`, điền thông tin bài báo và nội dung.

### 2. Bài viết kỹ thuật mới
Copy `_templates/technical-post.md` vào `_posts/YYYY-MM-DD-ten-bai-viet.md`.

### 3. Ghi chú nhanh (Digital Garden)
Copy `_templates/quick-note.md` vào `_notes/YYYY-MM-DD-ten-ghi-chu.md`.

### 4. Thêm dự án mới
Thêm một mục vào `_data/projects.yml`.

## Quy ước viết Toán (KaTeX) và Sơ đồ (Mermaid)

- **Toán học (KaTeX):** Do Jekyll sử dụng bộ phân tích `kramdown` (`math_engine: mathjax`), hãy dùng **`$$...$$`** cho cả công thức inline lẫn display (với display math, đặt công thức trên dòng riêng có dòng trống trước/sau). Cách này tránh việc Markdown hiểu nhầm dấu gạch dưới `_` thành chữ in nghiêng.
- **Sơ đồ (Mermaid):** Đặt `mermaid: true` trong front matter của bài viết và dùng block code `` ```mermaid ``. Sơ đồ tự động đồng bộ theo giao diện sáng/tối.
- **Hộp gọi ý (Callout):** thêm `markdown="1"` để Jekyll Kramdown xử lý Markdown và công thức toán inline bên trong:
  ```html
  <div class="callout callout-intuition" markdown="1">
  <span class="callout-title">Intuition</span>
  Nội dung giải thích trực giác...
  </div>
  ```
  Các biến thể có sẵn: `callout-note`, `callout-intuition`, `callout-warning`, `callout-tip`.

## Triển khai

Chỉ cần commit và push lên nhánh `main`:

```bash
git add .
git commit -m "Add new post"
git push origin main
```

GitHub Pages sẽ tự build và cập nhật website sau khoảng 30–60 giây.
