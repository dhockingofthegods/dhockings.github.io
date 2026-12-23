---
title: "Phân tích Diffusion Policy: Học chính sách điều khiển robot trong không gian hành động"
date: 2026-12-20 09:00:00 +0700
paper_title: "Diffusion Policy: Visuomotor Policy Learning via Action Diffusion"
paper_authors: "Cheng Chi, Siyuan Feng, Yilun Du, Zhenjia Xu, Eric Cousineau, Benjamin Burchfiel, Shuran Song"
paper_venue: "RSS"
paper_year: 2023
paper_arxiv: "https://arxiv.org/abs/2303.04137"
paper_code: "https://github.com/real-stanford/diffusion_policy"
tldr: "Thay vì hồi quy trực tiếp một hành động đơn lẻ bằng MSE (dễ bị trung bình hóa giữa các quỹ đạo đa phương thức), Diffusion Policy sinh chuỗi hành động tương lai qua quá trình khử nhiễu lặp kết hợp Receding Horizon Control."
tags: [Diffusion, Manipulation, Imitation, Robotics]
math: true
mermaid: true
bibtex: |
  @inproceedings{chi2023diffusionpolicy,
    title={Diffusion Policy: Visuomotor Policy Learning via Action Diffusion},
    author={Chi, Cheng and Feng, Siyuan and Du, Yilun and Xu, Zhenjia and Cousineau, Eric and Burchfiel, Benjamin and Song, Shuran},
    booktitle={Proceedings of Robotics: Science and Systems (RSS)},
    year={2023}
  }
---

## 1. Tại sao Behavior Cloning dùng MSE lại thất bại?

Giả sử ta dạy tay máy né một vật cản nằm giữa bàn: người trình diễn đi bên trái 50% số lần và đi bên phải 50% số lần. Một mạng hồi quy xác định được huấn luyện với hàm mất mát MSE sẽ tối ưu kỳ vọng có điều kiện:

$$\hat{a} = \mathbb{E}[a \mid o]$$

Kết quả là robot... lao thẳng vào giữa vật cản — một hành động không hề xuất hiện trong dữ liệu trình diễn. Hiện tượng này là **mode averaging** trên phân phối hành động đa phương thức (multimodal action distribution).

Diffusion Policy giải quyết tận gốc bằng cách học **trường gradient của log mật độ xác suất** (score function) trên không gian chuỗi hành động, sau đó lấy mẫu một mode nhất quán thay vì trung bình hóa các mode.

## 2. Sơ đồ luồng suy luận (Receding Horizon Action Chunking)

```mermaid
flowchart TD
  OBS["Observation Sequence (T_o steps)"] --> ENC["Vision & State Encoder"]
  NOISE["Gaussian Noise A_t^K"] --> DENOISE["Iterative Denoising (k = K ... 1)"]
  ENC --> DENOISE
  DENOISE --> CHUNK["Predicted Action Chunk (T_p steps)"]
  CHUNK --> EXEC["Execute First T_a Steps on Robot"]
  EXEC --> OBS
```

Có ba mốc thời gian quan trọng cần phân biệt rõ:

- $$T_o$$: số bước quan sát gần nhất (observation horizon) dùng làm điều kiện.
- $$T_p$$: độ dài chuỗi hành động được mạng dự đoán (prediction horizon).
- $$T_a$$: số bước thực thi thực sự trước khi lập kế hoạch lại (action execution horizon), luôn thỏa $$T_a \le T_p$$.

Nhờ dự đoán và thực thi theo khối (action chunking), chuyển động tay máy mượt hơn và ít bị giật so với việc dự đoán từng bước đơn lẻ.

## 3. Công thức DDPM trong không gian hành động

### 3.1. Quá trình khử nhiễu ngược

Bắt đầu từ một chuỗi hành động nhiễu Gaussian $$\mathbf{A}_t^K \sim \mathcal{N}(\mathbf{0}, \mathbf{I})$$, mạng dự đoán nhiễu $$\boldsymbol{\varepsilon}_\theta(\mathbf{O}_t, \mathbf{A}_t^k, k)$$ lặp lại $$K$$ bước để thu về chuỗi hành động sạch $$\mathbf{A}_t^0$$:

$$\mathbf{A}_t^{k-1} = \alpha \left( \mathbf{A}_t^k - \gamma \, \boldsymbol{\varepsilon}_\theta(\mathbf{O}_t, \mathbf{A}_t^k, k) + \mathcal{N}(\mathbf{0}, \sigma^2 \mathbf{I}) \right)$$

Trong đó $$\alpha, \gamma, \sigma$$ là các hệ số phụ thuộc lịch nhiễu (noise schedule, thường dùng cosine schedule `squaredcos_cap_v2`).

### 3.2. Hàm mục tiêu huấn luyện

Huấn luyện hoàn toàn ổn định và giống hệt DDPM tiêu chuẩn — lấy mẫu ngẫu nhiên một bước nhiễu $$k$$, cộng nhiễu $$\boldsymbol{\varepsilon}^k$$ vào chuỗi hành động chuẩn $$\mathbf{A}_t^0$$, rồi tối thiểu hóa sai số dự đoán nhiễu:

$$\mathcal{L}(\theta) = \mathbb{E} \left[ \left\| \boldsymbol{\varepsilon}^k - \boldsymbol{\varepsilon}_\theta \left( \mathbf{O}_t, \, \mathbf{A}_t^0 + \boldsymbol{\varepsilon}^k, \, k \right) \right\|^2 \right]$$

<div class="callout callout-note" markdown="1">
<span class="callout-title">Tại sao ổn định hơn Energy-Based Models (IBC)?</span>
Thay vì phải lấy mẫu âm (negative sampling) rất nhạy cảm như Implicit Behavior Cloning, Diffusion học trực tiếp trên dự đoán nhiễu với hàm mất mát MSE đơn giản — ổn định trong cả không gian hành động chiều cao (nhiều khớp, bimanual).
</div>

## 4. Minh họa vòng lặp suy luận tối giản (PyTorch)

```python
import torch

@torch.no_grad()
def sample_action_chunk(noise_pred_net, scheduler, obs_cond, horizon, action_dim, device):
    """Run iterative denoising to sample a consistent action chunk."""
    noisy_action = torch.randn((1, horizon, action_dim), device=device)

    for k in scheduler.timesteps:
        noise_pred = noise_pred_net(
            sample=noisy_action,
            timestep=k,
            global_cond=obs_cond,
        )
        noisy_action = scheduler.step(
            model_output=noise_pred,
            timestep=k,
            sample=noisy_action,
        ).prev_sample

    # Output shape: (1, T_p, action_dim); execute first T_a steps
    return noisy_action
```

## 5. Chi tiết triển khai & Đánh đổi độ trễ (Hz)

- **CNN-based vs Transformer-based backbone**: 1D temporal U-Net với FiLM conditioning dễ hội tụ và ít phải tinh chỉnh siêu tham số hơn trên tác vụ thao tác đơn giản; Transformer tỏ ra vượt trội khi hành động đổi tần số nhanh hoặc có nhiều chuyển pha đột ngột.
- **Tốc độ suy luận**: chạy đủ 100 bước DDPM khá chậm cho vòng điều khiển đóng. Khi triển khai thật trên GPU biên (ví dụ RTX / Jetson Orin), sử dụng **DDIM** với 10–16 bước khử nhiễu (hoặc kết hợp thực thi song song theo chunk $$T_a = 4\text{--}8$$ bước) giúp duy trì nhịp điều khiển mượt 10–20 Hz.
- **Chuẩn hóa hành động**: bắt buộc scale action về đoạn $$[-1, 1]$$ và dùng **position control** thay vì velocity control (bài báo cho thấy position control chống trôi tích lũy tốt hơn rõ rệt khi dự đoán chuỗi dài).

## 6. Phản biện & Giới hạn

- **Rủi ro nhảy mode giữa hai chunk**: nếu mỗi lần re-plan rơi đúng vùng biên giữa hai mode đối xứng (trái/phải), robot có thể dao động qua lại. Kỹ thuật **temporal ensembling** cần thận trọng vì trộn hai mode lại quay về trung bình hóa!
- **Phụ thuộc vào dữ liệu trình diễn chất lượng cao**: diffusion giữ lại cả đa phương thức tốt lẫn nhiễu xấu nếu người thu dữ liệu dừng chờ hoặc thao tác lưỡng lự.
- **Không tự có khả năng tổng quát hóa ngữ nghĩa rộng**: so với các mô hình VLA tiền huấn luyện lớn, Diffusion Policy thuần túy vẫn cần dữ liệu riêng cho từng tác vụ mới.
