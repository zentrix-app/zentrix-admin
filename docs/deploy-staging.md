# Deploy staging

Mỗi lần merge vào `dev` và CI đạt, GitHub Actions build image rồi chạy trên VPS staging.

- Container không mở cổng nào trên VPS. Đường vào duy nhất là một Cloudflare Tunnel riêng.
- Ai có link cũng thấy trang đăng nhập. Phía sau cần email, mật khẩu và mã TOTP; sai 5 lần thì email đó bị khóa 15 phút.
- `scripts/deploy-staging.sh` kiểm tra sau khi chạy: chưa đăng nhập mà `/` không chuyển về `/login` hoặc API không trả `401` thì tunnel bị tắt.

Chưa đặt biến `STAGING_ADMIN_ORIGIN` thì hai job staging được bỏ qua.

## Cài đặt lần đầu

### 1. Tên miền

Tên miền chọn cho admin, ví dụ `staging-admin.zentrix.cash`.

### 2. Cloudflare Tunnel

Zero Trust → Networks → Tunnels → Create, tạo tunnel mới tên `zentrix-admin-staging`:

- Public hostname: tên miền ở bước 1, service `http://admin:3001`.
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
- **Thu hồi quyền một người:** khóa tài khoản của họ ở trang Đội ngũ.
