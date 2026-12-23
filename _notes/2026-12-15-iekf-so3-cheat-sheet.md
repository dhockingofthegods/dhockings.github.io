---
title: "SO(3) & Toán tử Boxplus/Boxminus cho IEKF — Cheat Sheet"
date: 2026-12-15 18:00:00 +0700
tldr: "Tổng hợp nhanh công thức ánh xạ mũ Rodrigues, đạo hàm phải (right Jacobian) và toán tử cộng/trừ trên đa tạp quay SO(3) dùng trong SLAM và ước lượng trạng thái."
tags: [SO3, LieGroups, IEKF, Math]
math: true
toc: false
---

Ghi chú tra cứu nhanh khi đọc hoặc cài đặt bộ lọc Kalman mở rộng lặp (IEKF) trên đa tạp quay $$SO(3)$$.

## 1. Toán tử Skew-symmetric

Với vector $$\boldsymbol{\omega} = [\omega_x, \omega_y, \omega_z]^T \in \mathbb{R}^3$$, ma trận phản đối xứng $$\lfloor \boldsymbol{\omega} \rfloor_\times \in \mathfrak{so}(3)$$ thỏa mãn $$\lfloor \boldsymbol{\omega} \rfloor_\times \mathbf{v} = \boldsymbol{\omega} \times \mathbf{v}$$ và $$\lfloor \boldsymbol{\omega} \rfloor_\times^T = -\lfloor \boldsymbol{\omega} \rfloor_\times$$.

Với hai vector $$\mathbf{a}, \mathbf{b} \in \mathbb{R}^3$$, hai đồng nhất thức thường xuyên xuất hiện khi lấy Jacobian:

$$\lfloor \mathbf{a} \rfloor_\times \mathbf{b} = -\lfloor \mathbf{b} \rfloor_\times \mathbf{a}$$

$$\mathbf{R} \lfloor \mathbf{a} \rfloor_\times \mathbf{R}^T = \lfloor \mathbf{R} \mathbf{a} \rfloor_\times$$

## 2. Ánh xạ mũ (Công thức Rodrigues)

Với vector quay $$\boldsymbol{\phi} = \theta \mathbf{u} \in \mathbb{R}^3$$ (góc $$\theta = \|\boldsymbol{\phi}\|$$, trục đơn vị $$\mathbf{u}$$):

$$\operatorname{Exp}(\boldsymbol{\phi}) = \mathbf{I} + \frac{\sin \theta}{\theta} \lfloor \boldsymbol{\phi} \rfloor_\times + \frac{1 - \cos \theta}{\theta^2} \lfloor \boldsymbol{\phi} \rfloor_\times^2$$

Khi $$\theta \to 0$$ (ví dụ $$\theta < 10^{-5}$$), luôn dùng xấp xỉ Taylor để tránh chia cho 0:

$$\operatorname{Exp}(\boldsymbol{\phi}) \approx \mathbf{I} + \lfloor \boldsymbol{\phi} \rfloor_\times$$

## 3. Toán tử Boxplus ($$\boxplus$$) và Boxminus ($$\boxminus$$)

Trên $$SO(3)$$ với phép nhiễu cục bộ (local / right perturbation):

$$\mathbf{R} \boxplus \delta \boldsymbol{\theta} = \mathbf{R} \, \operatorname{Exp}(\delta \boldsymbol{\theta})$$

$$\mathbf{R}_2 \boxminus \mathbf{R}_1 = \operatorname{Log}\!\left( \mathbf{R}_1^T \mathbf{R}_2 \right)$$

## 4. Jacobian khi lấy vi phân phép quay tác động lên điểm

Khi sai số được định nghĩa theo nhiễu phải $$\mathbf{R} \operatorname{Exp}(\delta \boldsymbol{\theta})$$:

$$\frac{\partial \left( \mathbf{R} \mathbf{p} \right)}{\partial \delta \boldsymbol{\theta}} = -\mathbf{R} \lfloor \mathbf{p} \rfloor_\times$$

Kiểm tra nhanh bằng khai triển bậc nhất:

$$\mathbf{R} \operatorname{Exp}(\delta \boldsymbol{\theta}) \mathbf{p} \approx \mathbf{R} (\mathbf{I} + \lfloor \delta \boldsymbol{\theta} \rfloor_\times) \mathbf{p} = \mathbf{R} \mathbf{p} - \mathbf{R} \lfloor \mathbf{p} \rfloor_\times \delta \boldsymbol{\theta}$$

Dấu trừ này là nguồn lỗi phổ biến nhất khi tự cài đặt IEKF hoặc các factor trong Ceres/GTSAM.
