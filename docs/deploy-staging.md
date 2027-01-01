# Deploy staging

> Không còn dùng. Staging chạy trên Cloudflare Workers, xem mục "Staging deployment" trong `README.md`. Tài liệu này mô tả cách chạy cũ trên VPS.

Mỗi lần merge vào `dev` và CI đạt, GitHub Actions build image rồi chạy trên VPS staging. Trang quản trị duyệt được lệnh rút tiền nên **chỉ vào được qua Cloudflare Access**:

- Container không mở cổng nào trên VPS. Đường vào duy nhất là một Cloudflare Tunnel riêng.
- `scripts/deploy-staging.sh` kiểm tra Access trước và sau khi chạy. Tên miền chưa được Access chặn thì không deploy và tunnel bị tắt.
- Qua Access rồi vẫn phải đăng nhập bằng mật khẩu và mã TOTP như thường.

Chưa đặt biến `STAGING_ADMIN_ORIGIN` thì hai job staging được bỏ qua.

## Cài đặt lần đầu

Làm đúng thứ tự: Access phải có **trước** khi mở tunnel.

### 1. Cloudflare Access

Zero Trust → Access → Applications → Add → Self-hosted:

- Domain: tên miền chọn cho admin, ví dụ `staging-admin.zentrix.cash`. Để trống path để chặn toàn bộ.
- Policy: `Allow`, Include → Emails, điền email từng người. Không dùng `Everyone` hay `Bypass`.

Danh sách email chỉ nằm ở Cloudflare. Repo này public, đừng ghi vào đây.

### 2. Cloudflare Tunnel

Zero Trust → Networks → Tunnels → Create, tạo tunnel mới tên `zentrix-admin-staging`:

- Public hostname: tên miền ở bước 1, service `http://admin:3001`.
- Trong phần Access của hostname, bật kiểm tra Access JWT và chọn ứng dụng ở bước 1. Khi đó tunnel cũng từ chối request không qua Access.
- Lưu token của tunnel cho bước 4.

Không dùng lại tunnel của backend: tunnel riêng chỉ nối được tới container admin.

### 3. VPS

Backend staging phải đang chạy, vì admin dùng mạng Docker `zentrix-staging_zentrix-staging-net` của nó.

```bash
sudo mkdir -p /opt/zentrix-admin/staging
sudo chown "$USER": /opt/zentrix-admin/staging   # bằng user mà GitHub Actions dùng để SSH
```

Trang sao kê cần `broker-svc-staging` của `zentrix-broker` ở cổng `8085`. Không có thì các trang khác vẫn chạy.

### 4. GitHub

Tạo environment `staging`, chỉ cho nhánh `dev` deploy, rồi đặt secret **trong environment**:

| Secret                                        | Giá trị                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------- |
| `VPS_SSH_HOST`, `VPS_SSH_USER`, `VPS_SSH_KEY` | Như `zentrix-backend-go`                                                        |
| `VPS_SSH_PORT`                                | Bỏ trống nếu là `22`                                                            |
| `VPS_SSH_KNOWN_HOSTS`                         | Kết quả `ssh-keyscan -p PORT HOST`, đối chiếu fingerprint với VPS trước khi lưu |
| `CLOUDFLARE_TUNNEL_TOKEN`                     | Token ở bước 2                                                                  |

Cuối cùng đặt biến **của repo** (không phải của environment) để bật deploy:

```bash
gh variable set STAGING_ADMIN_ORIGIN --body https://staging-admin.zentrix.cash
```

Thư mục trên VPS khác mặc định thì đặt thêm biến `STAGING_DEPLOY_PATH`.

## Vận hành

- **Quay lại bản cũ:** mở lần chạy CI cũ trên `dev`, chọn Re-run ở job "Deploy to staging". Bản mới không khỏe thì script tự quay lại bản trước.
- **Xem log:** `docker logs zentrix-admin-staging`, `docker logs zentrix-admin-staging-tunnel`.
- **Tắt ngay:** `docker stop zentrix-admin-staging-tunnel`.
- **Thu hồi quyền một người:** xóa email khỏi policy và thu hồi phiên của họ trong Access.
