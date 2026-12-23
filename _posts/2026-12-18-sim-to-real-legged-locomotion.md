---
title: "Thu hẹp khoảng cách Sim-to-Real cho robot chân: Checklist thực chiến"
subtitle: "Những nguyên nhân thực sự khiến policy hoạt động hoàn hảo trong Isaac Gym/MuJoCo nhưng ngã ngay khi đặt lên sàn thật."
date: 2026-12-18 10:00:00 +0700
tldr: "Khoảng cách Sim-to-Real trên robot chân hiếm khi đến từ một lỗi duy nhất mà là cộng dồn của độ trễ vòng lặp, mô hình cơ cấu chấp hành thiếu sát thực, sai lệch khối lượng/ma sát và nhiễu ước lượng trạng thái."
tags: [Sim-to-Real, Locomotion, Control, Robotics]
math: true
mermaid: true
---

Một policy RL đạt phần thưởng rất cao trong mô phỏng song song vẫn rất dễ rung lắc, nóng động cơ hoặc mất thăng bằng khi nạp lên robot thật. Ghi chú này tổng hợp các nguồn sai lệch cốt lõi và quy trình kiểm tra tối thiểu trước mỗi lần deploy phần cứng.

## 1. Sơ đồ các điểm rò rỉ giữa Sim và Real

```mermaid
flowchart TD
  OBS["Real Sensors (IMU, Encoders)"] --> LAT["Pipeline Delay (5-25 ms)"]
  LAT --> POL["Policy Network (50 Hz)"]
  POL --> CMD["Target Joint Pos / Torque"]
  CMD --> ACT["Actuator Model (Backlash, Friction, Torque Limit)"]
  ACT --> PHY["Real Ground Contact & Flex"]
  PHY --> OBS
```

Hầu hết mô phỏng lý tưởng hóa hai mắt xích ở giữa: **độ trễ** và **mô hình động cơ (actuator)**.

## 2. Bốn nguồn sai lệch lớn nhất

### 2.1. Động lực học cơ cấu chấp hành (Actuator Dynamics)

Ở mô phỏng mặc định, mô-men xoắn lý tưởng được cấp ngay lập tức theo luật PD:

$$\tau = K_p \left( q_{\text{des}} - q \right) - K_d \dot{q}$$

Trên phần cứng thật, bạn luôn gặp:

- **Độ bão hòa mô-men theo tốc độ** (torque–speed curve của động cơ BLDC + hộp số).
- **Ma sát tĩnh, ma sát nhớt và độ rơ hộp số (backlash)**.
- **Sụt áp nguồn pin** khiến mô-men cực đại giảm dần khi pin yếu.

<div class="callout callout-tip" markdown="1">
<span class="callout-title">Kinh nghiệm thực tế</span>
Đừng chỉ random mỗi `Kp`/`Kd`. Hãy đo đường cong đáp ứng bước (step response) của đúng một khớp thật trên bàn thử, khớp lại mô hình actuator (hoặc Actuator Network) rồi mới huấn luyện policy.
</div>

### 2.2. Độ trễ điều khiển & Đồng bộ thời gian

Độ trễ từ lúc đọc encoder/IMU, truyền qua bus CAN/EtherCAT, chạy suy luận policy, cho tới lúc lệnh tới bộ điều khiển động cơ thường nằm trong khoảng **5–25 ms**. Với vòng điều khiển policy 50 Hz (chu kỳ 20 ms), chỉ cần trễ thêm 1 chu kỳ không được mô phỏng đã đủ kích thích dao động tự kích ở khớp hông và cổ chân.

Cách khắc phục gọn: trong mô phỏng, đưa lệnh hành động qua một **FIFO delay buffer** ngẫu nhiên hóa từ 0 đến 2 bước điều khiển thay vì áp dụng ngay lập tức.

### 2.3. Domain Randomization có kỷ luật

Randomize quá rộng khiến policy trở nên cực kỳ bảo thủ và bước đi nặng nề. Nên tập trung đúng vào các tham số có độ bất định cao nhất:

| Tham số | Khoảng randomize gợi ý | Mục tiêu |
| :--- | :--- | :--- |
| Ma sát mặt sàn | $$0.35 \text{--} 1.25$$ | Tránh trượt ngã khi đổi từ gạch men sang thảm/bê tông |
| Lệch khối lượng thân | $$\pm 15\% \text{--} 20\%$$ | Bù sai số CAD so với robot thực tế có dây điện, pin, cảm biến |
| Vị trí trọng tâm (CoM) | $$\pm 3 \text{--} 5\text{ cm}$$ | Bù phân bố khối lượng khi gắn thêm LiDAR/compute box |
| Nhiễu vận tốc góc IMU | $$\sigma \approx 0.05 \text{--} 0.15\text{ rad/s}$$ | Tăng khả năng chịu rung cơ khí |
| Ngoại lực đẩy ngẫu nhiên | Impulse định kỳ mỗi 5–10 s | Rèn phản xạ bước phục hồi thăng bằng |

### 2.4. Sai số ước lượng trạng thái (State Estimation)

Policy trong môi trường privileged simulation luôn nhìn thấy vận tốc tuyến tính thật của thân robot. Khi deploy thật, nếu dùng **blind locomotion** không có camera/LiDAR, vận tốc thân chỉ có thể suy từ động học chân tiếp đất và IMU — rất dễ trôi khi trượt chân. Giải pháp phổ biến hiện nay là loại bỏ vận tốc thân trực tiếp khỏi đầu vào actor và dùng lịch sử quan sát (proprioceptive history) hoặc teacher–student distillation (RMA).

## 3. Checklist trước khi bật mô-men trên sàn thật

1. **Treo robot trên giá nâng (gantry test)**: kiểm tra dấu quy ước chiều quay của từng khớp (joint sign & zero offset) với lệnh `Kp` rất nhỏ.
2. **Kiểm tra giới hạn vận tốc & công suất**: kẹp cứng `clip(action)` ở tầng low-level C++ (không chỉ ở phía Python policy).
3. **Thử chuyển giao giữa Sim-to-Sim trước**: huấn luyện trên Isaac Gym/Lab rồi chạy kiểm chứng lại trên MuJoCo trước khi mang xuống phần cứng thật — bước này bắt được khoảng 70% lỗi quy ước hệ tọa độ và URDF.
4. **Nút dừng khẩn (E-stop) và cơ chế damping fallback**: nếu mất gói tin policy quá 100 ms, tự động chuyển về chế độ giảm chấn an toàn (`Kp = 0`, `Kd > 0`) thay vì giữ cứng góc khớp cũ.
