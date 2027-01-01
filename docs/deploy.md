# Deploy trang quản trị

CI đạt thì GitHub Actions build image rồi chạy trên VPS:

| Nhánh  | Môi trường   | Bật bằng biến của repo    | Thư mục mặc định trên VPS       |
| ------ | ------------ | ------------------------- | ------------------------------- |
| `dev`  | `staging`    | `STAGING_ADMIN_ORIGIN`    | `/opt/zentrix-admin/staging`    |
| `main` | `production` | `PRODUCTION_ADMIN_ORIGIN` | `/opt/zentrix-admin/production` |

Chưa đặt biến của môi trường nào thì môi trường đó được bỏ qua.

Trang quản trị duyệt được lệnh rút tiền và ai có link cũng tới được, nên trước trang đăng nhập có **một lớp username/password riêng**:

- Container không mở cổng nào trên VPS. Đường vào duy nhất: Cloudflare Tunnel riêng → `gate` (nginx, Basic Auth) → `admin`.
- Tunnel và `admin` không chung mạng Docker, nên cấu hình hostname không thể bỏ qua `gate`.
- `scripts/deploy.sh` kiểm tra sau khi chạy: chưa nhập mật khẩu mà không nhận `401` thì tunnel bị tắt.
- Qua lớp này rồi vẫn phải đăng nhập admin như thường.

Giới hạn tần suất chỉ làm chậm việc dò, nên mật khẩu lớp ngoài phải dài và ngẫu nhiên.

## Ai đăng nhập được

Đặt trong `.env` của **backend** trên VPS rồi khởi động lại backend:

```bash
ADMIN_LOGIN_EMAILS=mot@example.com,hai@example.com
```

- Chỉ các email này là admin. Người chưa có tài khoản được tạo với quyền `SUPER_ADMIN`.
- Mỗi lần đăng nhập, mã 8 số được gửi về email, dùng một lần, hết hạn sau 10 phút.
- Mọi admin khác bị khóa và đăng xuất khi backend khởi động. Đăng nhập bằng mật khẩu bị tắt.
- Thêm hoặc bớt người: sửa danh sách rồi khởi động lại backend.
- Backend phải gửi được mail (`EMAIL_PROVIDER=smtp`), nếu không thì không ai vào được.

Ai chiếm được hộp mail thì nhận được mã, nên mỗi hộp mail phải bật xác minh 2 bước. Repo này không ghi email thật.

## Cài đặt lần đầu

Làm riêng cho từng môi trường. Ví dụ dưới là production; staging thay `admin.zentrix.cash` bằng `staging-admin.zentrix.cash` và `production` bằng `staging`.

### 1. Tên miền

Tên miền chọn cho admin, ví dụ `admin.zentrix.cash`.

### 2. Cloudflare Tunnel

Zero Trust → Networks → Tunnels → Create, tạo tunnel mới tên `zentrix-admin-production`:

- Public hostname: tên miền ở bước 1, service `http://gate:8080`.
- Lưu token của tunnel cho bước 4.

Không dùng lại tunnel của backend hay của môi trường khác: tunnel riêng chỉ nối được tới `gate` của nó.

### 3. VPS

Backend của môi trường đó phải đang chạy, vì admin dùng mạng Docker của nó (tên mạng nằm trong `scripts/deploy.sh`).

```bash
sudo mkdir -p /opt/zentrix-admin/production
sudo chown "$USER": /opt/zentrix-admin/production   # bằng user mà GitHub Actions dùng để SSH
```

Trang sao kê cần `broker-svc` của `zentrix-broker`: cổng `8084` cho production, `8085` cho staging. Không có thì các trang khác vẫn chạy.

### 4. GitHub

Tạo environment `production`, chỉ cho nhánh `main` deploy (`staging` thì chỉ nhánh `dev`), rồi đặt secret **trong environment**:

| Secret                                        | Giá trị                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------- |
| `VPS_SSH_HOST`, `VPS_SSH_USER`, `VPS_SSH_KEY` | Như `zentrix-backend-go`                                                        |
| `VPS_SSH_PORT`                                | Bỏ trống nếu là `22`                                                            |
| `VPS_SSH_KNOWN_HOSTS`                         | Kết quả `ssh-keyscan -p PORT HOST`, đối chiếu fingerprint với VPS trước khi lưu |
| `CLOUDFLARE_TUNNEL_TOKEN`                     | Token ở bước 2                                                                  |
| `ADMIN_GATE_HTPASSWD`                         | `username:hash` của lớp mật khẩu, xem lệnh bên dưới                             |

Đặt username và mật khẩu của lớp ngoài (`openssl` hỏi mật khẩu, không lưu vào lịch sử shell). Thay `TEN` bằng username:

```bash
printf 'TEN:%s' "$(openssl passwd -apr1)" | gh secret set ADMIN_GATE_HTPASSWD --env production
```

Đổi mật khẩu: chạy lại lệnh trên rồi Re-run job deploy.

Cuối cùng đặt biến **của repo** (không phải của environment) để bật deploy:

```bash
gh variable set PRODUCTION_ADMIN_ORIGIN --body https://admin.zentrix.cash
```

Thư mục trên VPS khác mặc định thì đặt thêm `PRODUCTION_DEPLOY_PATH` hoặc `STAGING_DEPLOY_PATH`.

## Vận hành

Ví dụ cho production; staging thay tên tương ứng.

- **Quay lại bản cũ:** mở lần chạy CI cũ trên nhánh đó, chọn Re-run ở job deploy. Bản mới không khỏe thì script tự quay lại bản trước.
- **Xem log:** `docker logs zentrix-admin-production`, `docker logs zentrix-admin-production-gate`, `docker logs zentrix-admin-production-tunnel`.
- **Tắt ngay:** `docker stop zentrix-admin-production-tunnel`.
- **Thu hồi quyền một người:** bỏ email khỏi `ADMIN_LOGIN_EMAILS` và khởi động lại backend, rồi đổi mật khẩu lớp ngoài.
