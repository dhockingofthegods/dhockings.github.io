---
title: "Phân tích FAST-LIO2: Direct LiDAR-Inertial Odometry tốc độ cao với ikd-Tree"
date: 2026-12-22 09:00:00 +0700
paper_title: "FAST-LIO2: Fast Direct LiDAR-Inertial Odometry"
paper_authors: "Wei Xu, Yixi Cai, Dongjiao He, Jiarong Lin, Fu Zhang"
paper_venue: "IEEE T-RO"
paper_year: 2022
paper_arxiv: "https://arxiv.org/abs/2107.06829"
paper_code: "https://github.com/hku-mars/FAST_LIO"
tldr: "FAST-LIO2 loại bỏ bước trích xuất đặc trưng cạnh/mặt và đăng ký trực tiếp điểm LiDAR thô vào bản đồ bằng IEKF trên đa tạp kết hợp cấu trúc ikd-Tree, đưa độ phức tạp cập nhật Kalman từ O(m³) xuống O(n³) và chạy thời gian thực tới 100 Hz trên CPU nhúng."
tags: [SLAM, LIO, IEKF, Robotics]
math: true
mermaid: true
bibtex: |
  @article{xu2022fastlio2,
    title={FAST-LIO2: Fast Direct LiDAR-Inertial Odometry},
    author={Xu, Wei and Cai, Yixi and He, Dongjiao and Lin, Jiarong and Zhang, Fu},
    journal={IEEE Transactions on Robotics},
    volume={38},
    number={4},
    pages={2053--2073},
    year={2022},
    publisher={IEEE}
  }
---

## 1. Động cơ & Vấn đề cốt lõi

Các pipeline LiDAR-Inertial Odometry (LIO) truyền thống kiểu LOAM thường tách rời hai bước:

1. **Feature extraction** (tính độ cong để lọc điểm cạnh/mặt), sau đó mới đăng ký điểm đặc trưng vào bản đồ. Cách làm này phụ thuộc chặt vào kiểu quét của cảm biến (mechanical spinning vs solid-state như Livox) và bỏ rơi lượng lớn thông tin hình học tinh tế ở môi trường ít góc cạnh.
2. **Chi phí cập nhật bộ lọc**: với hàng nghìn điểm LiDAR đồng thời ($$m \gg n$$, trong đó $$m$$ là số phép đo và $$n$$ là chiều vector trạng thái), phép nghịch đảo ma trận đổi mới Kalman thông thường tốn $$O(m^3)$$, khiến tần số cập nhật nhanh chóng nghẽn trên máy tính nhúng của robot.

FAST-LIO2 đặt ra hai cải tiến gọn nhưng cực kỳ hiệu quả: đăng ký **trực tiếp (direct)** điểm LiDAR thô sau bước downsample mà không cần rút trích đặc trưng, và duy trì bản đồ động bằng **ikd-Tree** hỗ trợ chèn, xóa và tái cân bằng cục bộ theo từng vùng.

## 2. Kiến trúc tổng thể

```mermaid
flowchart TD
  subgraph Sensors["Input"]
    IMU["IMU (200-500 Hz)"]
    LIDAR["LiDAR Raw Points"]
  end
  IMU --> PROP["Forward Propagation & Back-propagation"]
  LIDAR --> DS["Voxel Downsample"]
  DS --> UNDIST["Motion Undistortion"]
  PROP --> UNDIST
  UNDIST --> KNN["k-NN on ikd-Tree"]
  MAP["ikd-Tree Local Map"] <--> KNN
  KNN --> IEKF["Iterated EKF Update (Woodbury Identity)"]
  IEKF --> ODOM["Pose, Velocity & Bias"]
  IEKF --> UPDATE["Incremental Insert & Box-Delete"]
  UPDATE --> MAP
```

Nhờ bỏ bước feature extraction, cùng một lõi xử lý dùng được cho cả LiDAR quay cơ học (Ouster, Velodyne) lẫn LiDAR quét không lặp (Livox Avia/Mid-360) chỉ bằng cách thay đổi cấu hình downsample và ngoại tham cảm biến.

## 3. Công thức toán học cốt lõi

### 3.1. Vector trạng thái trên đa tạp

Trạng thái tại thời điểm $$k$$ sống trên đa tạp $$SO(3) \times \mathbb{R}^{15}$$ (hoặc mở rộng thêm ngoại tham $$({}^I\mathbf{R}_L, {}^I\mathbf{p}_L)$$ nếu bật online extrinsic calibration):

$$\mathbf{x} = \left( \mathbf{R}, \, \mathbf{p}, \, \mathbf{v}, \, \mathbf{b}_\omega, \, \mathbf{b}_a, \, \mathbf{g} \right)$$

Trong đó:

- $$\mathbf{R} \in SO(3)$$: ma trận quay từ khung thân IMU ($$I$$) sang khung toàn cục ($$G$$).
- $$\mathbf{p}, \mathbf{v} \in \mathbb{R}^3$$: vị trí và vận tốc thân robot trong khung toàn cục.
- $$\mathbf{b}_\omega, \mathbf{b}_a \in \mathbb{R}^3$$: bias của con quay hồi chuyển và gia tốc kế.
- $$\mathbf{g} \in \mathbb{R}^3$$: vector trọng trường ước lượng trực tiếp (hoặc trên mặt cầu $$S^2$$).

### 3.2. Phần dư Point-to-Plane

Với mỗi điểm LiDAR đã khử méo chuyển động $${}^L\mathbf{p}_j$$, ta biến đổi sang khung toàn cục bằng ước lượng hiện tại $$\hat{\mathbf{x}}_k^\kappa$$ ở vòng lặp IEKF thứ $$\kappa$$:

$${}^G\mathbf{p}_j^\kappa = \hat{\mathbf{R}}_k^\kappa \left( {}^I\mathbf{R}_L {}^L\mathbf{p}_j + {}^I\mathbf{p}_L \right) + \hat{\mathbf{p}}_k^\kappa$$

Từ 5 điểm lân cận gần nhất truy vấn trên `ikd-Tree`, ta khớp một mặt phẳng cục bộ với vector pháp tuyến đơn vị $$\mathbf{u}_j$$ và một điểm đại diện $$\mathbf{q}_j$$ trên mặt phẳng. Phần dư đo lường là khoảng cách có dấu từ điểm tới mặt phẳng:

$$z_j^\kappa = \mathbf{u}_j^T \left( {}^G\mathbf{p}_j^\kappa - \mathbf{q}_j \right)$$

Nếu phép đo đúng và mặt phẳng đáng tin cậy, kỳ vọng $$z_j^\kappa \approx 0$$.

### 3.3. Thủ thuật Sherman-Morrison-Woodbury giảm độ phức tạp

Ở công thức EKF chuẩn, ma trận lợi ích Kalman là:

$$\mathbf{K} = \mathbf{P} \mathbf{H}^T \left( \mathbf{H} \mathbf{P} \mathbf{H}^T + \mathbf{R}_m \right)^{-1}$$

Khi $$m \approx 1000\text{--}3000$$ điểm và chiều trạng thái $$n = 18$$ (hoặc $$24$$ khi có ngoại tham), nghịch đảo ma trận kích thước $$m \times m$$ là nút thắt lớn nhất. Áp dụng đồng nhất thức Woodbury (dạng thông tin tương đương):

$$\mathbf{K} = \left( \mathbf{H}^T \mathbf{R}_m^{-1} \mathbf{H} + \mathbf{P}^{-1} \right)^{-1} \mathbf{H}^T \mathbf{R}_m^{-1}$$

<div class="callout callout-intuition" markdown="1">
<span class="callout-title">Intuition</span>
Ma trận cần nghịch đảo thu nhỏ từ kích thước **số điểm quét** ($$m \times m$$) về kích thước **vector trạng thái** ($$n \times n$$). Hơn nữa, vì nhiễu từng điểm LiDAR độc lập nên $$\mathbf{R}_m$$ là ma trận đường chéo — phép tính $$\mathbf{H}^T \mathbf{R}_m^{-1} \mathbf{H}$$ chỉ là phép cộng dồn từng dòng Jacobian, dễ song song hóa trên CPU.
</div>

Độ phức tạp cập nhật giảm từ $$O(m^3)$$ xuống $$O(m n^2 + n^3)$$. Với $$n \le 24$$, $$n^3$$ gần như tức thời.

## 4. Cài đặt tối giản bước cập nhật IEKF (NumPy)

Đoạn mã minh họa phần lõi cập nhật trạng thái bằng dạng Woodbury (giả sử Jacobian $$\mathbf{H}$$ và phần dư $$\mathbf{z}$$ đã được tính từ bước point-to-plane):

```python
import numpy as np

def iekf_woodbury_update(P, H, z, r_var):
    """Compute IEKF state delta and updated covariance via Woodbury form.

    P: (n, n) prior covariance projected to tangent space
    H: (m, n) stacked point-to-plane Jacobians
    z: (m,)   point-to-plane residuals
    r_var:    scalar measurement variance per LiDAR point
    """
    n = P.shape[0]
    inv_r = 1.0 / r_var

    # Build n x n information matrix instead of m x m innovation matrix
    HTH = (H.T @ H) * inv_r
    P_inv = np.linalg.inv(P)
    info = HTH + P_inv
    info_inv = np.linalg.inv(info)

    # Optimal correction in tangent space
    HTz = (H.T @ z) * inv_r
    K_H = info_inv @ HTH
    dx = -info_inv @ HTz
    P_new = (np.eye(n) - K_H) @ P
    return dx, P_new
```

Trong C++ thực tế (`FAST_LIO`), `HTH` chỉ được tích lũy ở các cột khác 0 (vì mỗi điểm chỉ phụ thuộc trực tiếp vào vị trí, góc quay và ngoại tham, không phụ thuộc vận tốc hay bias), và các vòng lặp $$k$$-NN trên `ikd-Tree` chạy song song bằng OpenMP.

## 5. Thực nghiệm & Lưu ý khi triển khai trên Robot chân

| Khía cạnh | Quan sát thực tế trên robot chân (quadruped / humanoid) |
| :--- | :--- |
| **Tần số chạy** | Dễ đạt 10–100 Hz tùy cấu hình voxel leaf size và số điểm tối đa sau downsample. |
| **Rung động cơ khí** | Va chạm chân (footstep impact) gây nhiễu gia tốc lớn trên IMU; cần tăng `acc_cov` và gắn đệm giảm chấn hoặc lọc thông thấp phù hợp nếu khung thân rung mạnh. |
| **Ngoại tham LiDAR-IMU** | Rất nhạy với độ lệch thời gian (`time_offset_lidar_to_imu`) và góc quay ngoại tham khi robot xoay nhanh; nên hiệu chuẩn trước rồi mới bật tinh chỉnh trực tuyến. |
| **Hành lang suy biến** | Trong hành lang phẳng dài hoặc bãi trống không có tường vuông góc, phần dư point-to-plane thiếu ràng buộc dọc trục di chuyển dẫn đến trượt odometry. |

## 6. Phản biện & Câu hỏi mở

- **Không có Loop Closure tích hợp sẵn**: FAST-LIO2 là **odometry** cục bộ thuần túy. Khi chạy diện rộng hoặc nhiều tầng, độ trôi tích lũy theo quãng đường vẫn cần tầng backend (như PGO, Scan Context, hoặc relocalization trên prior map).
- **Khử méo chuyển động giả định IMU chính xác**: nếu IMU bão hòa khi va chạm mạnh hoặc đồng bộ thời gian NTP/PTP lệch vài mili-giây giữa LiDAR và IMU, bước back-propagation sẽ làm mờ bản đồ thay vì làm nét.
- **Định hướng tiếp theo**: kết hợp ràng buộc vận tốc chân (kinematic odometry / contact-aided factor) khi robot di chuyển qua môi trường ít đặc trưng hình học để khử trượt dọc trục hành lang.
