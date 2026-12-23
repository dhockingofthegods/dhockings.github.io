---
layout: page
title: About
lead: "Một góc ghi chép tối giản, không quảng cáo, tập trung vào bản chất kỹ thuật."
permalink: /about/
section: about
math: false
---

Xin chào, mình là **{{ site.author.name }}** (`@{{ site.author.handle }}`).

Trang này là nơi mình hệ thống hóa kiến thức, bóc tách các bài báo khoa học quan trọng và ghi lại kinh nghiệm triển khai thực tế xoay quanh:

- **Legged Robotics & Locomotion**: ước lượng trạng thái, điều khiển cân bằng, và chuyển giao từ mô phỏng sang phần cứng thật (Sim-to-Real).
- **SLAM & State Estimation**: LiDAR-Inertial Odometry, lọc Kalman trên đa tạp (IEKF / Lie Groups), đối phó suy biến hình học (degeneracy).
- **Robot Learning & Manipulation**: các chính sách điều khiển thị giác–động tác hiện đại (Diffusion Policy, Action Chunking, VLA).
- **Applied Perception**: phát hiện vật thể công nghiệp, siêu phân giải ảnh và tối ưu độ trễ suy luận.

## Cấu trúc nội dung

- **[Paper Dissections]({{ '/papers/' | relative_url }})** — phân tích dài hạn từng bài báo gốc theo khung chuẩn: động cơ, kiến trúc, công thức toán được giải nghĩa từng biến, đoạn code tối giản, đánh giá thí nghiệm/ablation và phản biện giới hạn.
- **[Writing]({{ '/writing/' | relative_url }})** — bài viết kỹ thuật tổng hợp từ quá trình thiết kế và vận hành hệ thống.
- **[Notes]({{ '/notes/' | relative_url }})** — digital garden lưu công thức tra cứu nhanh, ghi chú nhỏ và cheat sheet.
- **[Projects]({{ '/projects/' | relative_url }})** — tổng hợp các repository tiêu biểu trên GitHub.

## Nguyên tắc viết

1. Giải thích trực giác trước khi đưa công thức, và giải nghĩa từng ký hiệu ngay sau phương trình.
2. Luôn đi kèm góc nhìn kỹ sư: độ trễ (Hz), độ nhạy tham số, điều kiện thất bại và chi phí tính toán.
3. Gắn trích dẫn trực tiếp về bài báo và mã nguồn gốc để người đọc tự kiểm chứng.

## Liên hệ

- GitHub: [github.com/{{ site.author.github }}](https://github.com/{{ site.author.github }})
- Email: [{{ site.author.email }}](mailto:{{ site.author.email }})
- RSS Feed: [feed.xml]({{ '/feed.xml' | relative_url }})
