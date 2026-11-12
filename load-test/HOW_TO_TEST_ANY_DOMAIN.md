# 📘 SỔ TAY HƯỚNG DẪN TEST TẢI CHO MỘT DOMAIN BẤT KỲ
## (Standard Operating Procedure: Load Testing Any Arbitrary Domain)

> **Mục tiêu:** Cung cấp quy trình chuẩn (SOP - Standard Operating Procedure) từng bước để kiểm thử tải (Load/Stress Testing) và đánh giá năng lực chịu tải của **bất kỳ website / domain nào** (khách hàng doanh nghiệp, cơ quan chính phủ, sàn thương mại điện tử) trên cụm công cụ **Locust + Prometheus + Grafana**.

---

## 📑 MỤC LỤC
1. [Sơ Đồ Quyết Định Xử Lý (Decision Flowchart)](#1-sơ-đồ-quyết-định-xử-lý-decision-flowchart)
2. [Bước 1: Khảo Sát Nhanh Mục Tiêu (Target Reconnaissance)](#bước-1-khảo-sát-nhanh-mục-tiêu-target-reconnaissance)
3. [Bước 2: Xử Lý Định Tuyến Mạng (Routing & DNS Staging)](#bước-2-xử-lý-định-tuyến-mạng-routing--dns-staging)
   * [Trường hợp A: Domain ĐÃ trỏ DNS công khai về WAF / CDN](#trường-hợp-a-domain-đã-trỏ-dns-công-khai-về-waf--cdn)
   * [Trường hợp B: Domain CHƯA trỏ DNS (Test cục bộ / Pre-migration)](#trường-hợp-b-domain-chưa-trỏ-dns-test-cục-bộ--pre-migration)
   * [Trường hợp C: Hệ thống có 2 hoặc nhiều IP WAF (Cân bằng tải IP)](#trường-hợp-c-hệ-thống-có-2-hoặc-nhiều-ip-waf-cân-bằng-tải-ip)
4. [Bước 3: Soạn Kịch Bản Test Trong `locustfile.py`](#bước-3-soạn-kịch-bản-test-trong-locustfilepy)
5. [Bước 4: Bắn Tải & Giám Sát Telemetry Thời Gian Thực](#bước-4-bắn-tải--giám-sát-telemetry-thời-gian-thực)
6. [7 Bẫy Kỹ Thuật Thường Gặp & Cách Khắc Phục (Gotchas & Troubleshooting)](#6-7-bẫy-kỹ-thuật-thường-gặp--cách-khắc-phục-gotchas--troubleshooting)

---

## 1. Sơ Đồ Quyết Định Xử Lý (Decision Flowchart)

```mermaid
flowchart TD
    Start["Nhận yêu cầu test domain mới\n(ví dụ: customer.com.vn)"] --> CheckDNS{"Domain đã trỏ DNS về\nWAF / CDN chưa?"}
    
    CheckDNS -- "ĐÃ TRỎ RỒI\n(Public DNS sẵn sàng)" --> PublicMode["Không cần chỉnh DNS Docker!\nChỉ cần nhập URL vào Locust"]
    CheckDNS -- "CHƯA TRỎ\n(Pre-migration / Nghiệm thu)" --> CheckIPCount{"Hệ thống đích có mấy\nIP WAF / Origin?"}
    
    CheckIPCount -- "1 IP duy nhất" --> SingleIP["Thêm extra_hosts vào docker-compose.yml\n'customer.com.vn:IP_WAF'"]
    CheckIPCount -- "Nhiều IP (Cân bằng tải)" --> MultiIP["Thêm nhiều extra_hosts + Bật socket\nRound-Robin trong locustfile.py"]
    
    PublicMode --> CreateUser["Tạo Class User mới trong locustfile.py\n(Định nghĩa các route GET/POST thực tế)"]
    SingleIP --> CreateUser
    MultiIP --> CreateUser
    
    CreateUser --> Launch["Khởi động cụm Docker:\ndocker compose up -d"]
    Launch --> Execute["Mở http://localhost:8089\nBắn tải & Soi biểu đồ Grafana:3000"]
```

---

## 2. Bước 1: Khảo Sát Nhanh Mục Tiêu (Target Reconnaissance)

Trước khi bắn tải, bạn cần trả lời 3 câu hỏi kỹ thuật:

1. **Website chạy giao thức gì?**
   * HTTP cổng `80` hay HTTPS cổng `443`? (99% hiện tại là HTTPS).
2. **Chứng chỉ SSL có hợp lệ không?**
   * Mở terminal kiểm tra nhanh:
     ```bash
     curl -Iv https://<target-domain>/
     ```
   * Nếu domain dùng cert staging/nội bộ hoặc tự ký, trong Locust cần thêm `verify=False` để tránh lỗi `SSLCertVerificationError`.
3. **Các URL / Endpoint tiêu biểu của website là gì?**
   * Mở trình duyệt F12 $\rightarrow$ tab **Network** và lướt web bình thường.
   * Chọn ra **5 – 8 URL quan trọng nhất** đại diện cho hành vi người dùng:
     * `Trang chủ`: `/`
     * `Trang danh mục / Danh sách`: `/san-pham`, `/tin-tuc`, `/place`
     * `Trang chi tiết`: `/san-pham/123`, `/chi-tiet`
     * `Trang tìm kiếm / Lọc`: `/search?q=hanoi`
     * `API động`: `/api/v1/...`

---

## 3. Bước 2: Xử Lý Định Tuyến Mạng (Routing & DNS Staging)

### Trường hợp A: Domain ĐÃ trỏ DNS công khai về WAF / CDN
* Bạn **không cần sửa bất cứ dòng nào** trong file `docker-compose.yml`.
* Vào thẳng giao diện Locust [http://localhost:8089](http://localhost:8089), nhập URL và bấm chạy!

---

### Trường hợp B: Domain CHƯA trỏ DNS (Test nội bộ / Nghiệm thu - Như case HanoiGo)
Khách hàng chưa đổi CNAME công khai, nhưng bạn cần kiểm thử qua WAF có IP là `101.99.57.35`.

* **Cách làm:** Mở file `load-test/docker-compose.yml`, tìm đến 2 service `locust-master` và `locust-worker`, thêm khối `extra_hosts`:
  ```yaml
  services:
    locust-master:
      ...
      extra_hosts:
        - "target-domain.com.vn:101.99.57.35"
      environment:
        - LOCUST_HOST=https://target-domain.com.vn

    locust-worker:
      ...
      extra_hosts:
        - "target-domain.com.vn:101.99.57.35"
      environment:
        - LOCUST_HOST=https://target-domain.com.vn
  ```
* **Khởi động lại cụm:**
  ```powershell
  docker compose down; docker compose up -d
  ```

---

### Trường hợp C: Hệ thống có 2 hoặc nhiều IP WAF (Cân bằng tải IP)
Nếu cụm WAF có 2 IP (ví dụ: `101.99.57.35` và `183.91.24.24`), để client Locust chia tải đều sang cả 2 IP:

1. **Khai báo trong `docker-compose.yml`:**
   ```yaml
   extra_hosts:
     - "target-domain.com.vn:101.99.57.35"
     - "target-domain.com.vn:183.91.24.24"
   ```
2. **Khai báo danh sách IP trong `locustfile.py`:**
   ```python
   TARGET_WAF_IPS = ["101.99.57.35", "183.91.24.24"]

   orig_create_connection = connection.create_connection
   def custom_create_connection(address, *args, **kwargs):
       host, port = address
       if host == "target-domain.com.vn":
           chosen_ip = random.choice(TARGET_WAF_IPS)
           return orig_create_connection((chosen_ip, port), *args, **kwargs)
       return orig_create_connection(address, *args, **kwargs)

   connection.create_connection = custom_create_connection
   ```

---

## 4. Bước 3: Soạn Kịch Bản Test Trong `locustfile.py`

Đây là **Template Chuẩn Mẫu (Boilerplate)** để bạn copy và paste cho bất kỳ website mới nào:

```python
import os
import random
from locust import HttpUser, task, between, tag

class CustomTargetUser(HttpUser):
    """
    Kịch bản mô phỏng người dùng duyệt website mục tiêu.
    """
    # Thời gian nghỉ ngẫu nhiên giữa 2 request (tính bằng giây)
    wait_time = between(0.3, 1.2)
    weight = 10

    @task(5)
    def test_homepage(self):
        # Luôn đặt name="..." để Prometheus/Grafana gom nhóm gọn gàng!
        with self.client.get("/", name="/ (Trang chu)", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}")

    @task(3)
    def test_category_page(self):
        with self.client.get("/danh-muc", name="/danh-muc", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}")

    @task(2)
    def test_detail_page(self):
        # Nếu có ID ngẫu nhiên, vẫn dùng chung 1 nhãn name='/san-pham/[id]'
        item_id = random.randint(1, 100)
        with self.client.get(f"/san-pham/{item_id}", name="/san-pham/[id]", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}")

    @task(1)
    def test_search_query(self):
        keywords = ["hanoi", "du-lich", "khach-san", "tin-tuc"]
        kw = random.choice(keywords)
        with self.client.get(f"/search?q={kw}", name="/search?q=[kw]", catch_response=True) as resp:
            if resp.status_code == 200:
                resp.success()
            else:
                resp.failure(f"HTTP {resp.status_code}")
```

---

## 5. Bước 4: Bắn Tải & Giám Sát Telemetry Thời Gian Thực

1. **Khởi động lại cụm Locust Master-Worker:**
   ```powershell
   cd c:\CMC\WAF\WebForWAF&CDN\load-test
   docker compose down
   docker compose up -d
   ```
2. **Mở giao diện Web UI:**
   * **Locust:** [http://localhost:8089](http://localhost:8089)
   * **Grafana:** [http://localhost:3000](http://localhost:3000) (`admin` / `admin`)
   * **Prometheus:** [http://localhost:9090/targets](http://localhost:9090/targets)
3. **Gợi ý thông số bắn tải an toàn theo từng cấp độ:**
   * **Giai đoạn 1 (Smoke Test - Thử nghiệm thông luồng):**
     * Users: `10` | Ramp-up: `2` | Thời gian: `1 phút`
     * *Mục tiêu:* Kiểm tra xem các endpoint có trả về `200 OK` không, có bị chặn IP không.
   * **Giai đoạn 2 (Load Test - Tải trung bình):**
     * Users: `50 - 100` | Ramp-up: `10` | Thời gian: `3 - 5 phút`
     * *Mục tiêu:* Đánh giá khả năng cân bằng tải (Round Robin) và độ trễ trung bình.
   * **Giai đoạn 3 (Stress Test - Ép tải cực hạn):**
     * Users: `300 - 500+` | Ramp-up: `20` | Thời gian: `5 phút`
     * *Mục tiêu:* Tìm ngưỡng nghẽn (Bottleneck) của CPU máy chủ gốc hoặc băng thông mạng.

---

## 6. 7 Bẫy Kỹ Thuật Thường Gặp & Cách Khắc Phục (Gotchas & Troubleshooting)

| STT | Hiện tượng lỗi | Nguyên nhân gốc rễ | Cách xử lý dứt điểm |
| :---: | :--- | :--- | :--- |
| **1** | Bắn tải nhưng WAF/Server không thấy request nào | Locust trong Docker vẫn phân giải theo DNS công khai cũ | Thêm `extra_hosts` vào `docker-compose.yml` trỏ domain về IP WAF. |
| **2** | Nhận toàn bộ mã lỗi `HTTP 429 Too Many Requests` | WAF hoặc Nginx kích hoạt luật Rate Limiting chặn IP máy test | Giảm tốc độ bắn tải, hoặc liên hệ quản trị WAF tạm thời whitelist IP máy test. |
| **3** | Grafana bị đơ / Prometheus báo lỗi `High Cardinality` | Đặt URL có chứa Query ID biến thiên (`/item?id=123`) mà không dùng `name="..."` | Luôn khai báo tham số `name="/item?id=[id]"` trong `self.client.get()`. |
| **4** | Lỗi `SSLCertVerificationError` khi test HTTPS | Domain test dùng chứng chỉ SSL nội bộ hoặc tự ký | Trong `locustfile.py`, đặt `self.client.verify = False` hoặc cấu hình cert bundle. |
| **5** | Đồ thị Latency vọt lên 10s - 30s dù CPU server < 10% | Băng thông tải xuống (Downlink) máy local bị bão hòa do kéo file ảnh/video nặng | Thêm header `Range: bytes=0-1024` và `Accept-Encoding: identity`. |
| **6** | Lỗi `TLSV1_UNRECOGNIZED_NAME` khi dùng Python requests | Gửi request thẳng vào IP (`https://101.99.57.35/`) khiến TLS SNI gửi lên là IP chứ không phải Domain | Dùng domain trong URL kết hợp sửa `/etc/hosts` hoặc patch socket để gửi đúng SNI. |
| **7** | Muốn tự mở trình duyệt máy tính lướt web test qua WAF | Trình duyệt Windows không đọc cấu hình `extra_hosts` của Docker | Mở `C:\Windows\System32\drivers\etc\hosts` bằng Admin, thêm dòng: `<IP_WAF> <domain>`. |
