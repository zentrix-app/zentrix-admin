# Zentrix Admin Console (Internal LAN)

Bảng điều khiển quản trị trung tâm độc lập (**Super Admin Console**) dành cho đội ngũ vận hành hệ thống Zentrix. Ứng dụng được thiết kế chạy biệt lập trong mạng nội bộ (**Internal LAN / Private VPN**), bảo vệ 100% tài nguyên nhạy cảm (Hot Wallet EVM, Payout Queue, Tenant Commission Tree).

---

## 1. Kiến Trúc & Tính Biệt Lập (Zero-Trust Air-Gapping)

Hệ thống được tách biệt vật lý hoàn toàn khỏi cổng Client Portal (`zentrix-frontend`):

- **Origin Độc Lập**: Mặc định chạy trên Port **`3001`**, không chia sẻ phiên hay cookie với Client Portal (Port 3000).
- **Phân Định Token Chặt Chẽ**: Sử dụng `zentrix_admin_access_token` và `zentrix_admin_refresh_token` với claim `token_type === 'admin_access'`. Tài khoản người dùng thông thường (`F2`, `F1`, `F0`) bị chặn ngay tại Proxy Middleware.
- **BFF Gateway Forwarding**: Chuyển tiếp an toàn qua backend Go monolith (`http://localhost:8080`) với xác thực `RequireAdmin()` và `RequireAdminToken()`.

---

## 2. Các Module Quản Trị Chính

| Tuyến Đường    | Chức Năng Nghiệp Vụ                                                                                                                                   | Quyền Hạn        |
| :------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| **`/login`**   | Đăng nhập Super Admin với bảo vệ TokenStore                                                                                                           | Công khai nội bộ |
| **`/`**        | Trung tâm điều hành: Giám sát quỹ Hot Wallet USDT, phí Gas BNB on-chain, sức khỏe 5 microservices Go                                                  | `SUPER_ADMIN`    |
| **`/payouts`** | Quản lý thanh khoản & giải ngân: Duyệt lệnh rút (`ConfirmWithdrawal`), từ chối & hoàn tiền (`FailWithdrawal`), phát sóng lại on-chain (`RetryPayout`) | `SUPER_ADMIN`    |
| **`/tenants`** | Quản trị sàn đối tác: Cấu hình Broker (Sim, Binance, OKX), gán Master IB đầu nhánh F0 (`POST /api/wallet/tree/f0`)                                    | `SUPER_ADMIN`    |
| **`/tree`**    | Thanh tra cây hoa hồng toàn hệ thống: Tra cứu cấu trúc mạng lưới đại lý đa tầng không giới hạn phạm vi                                                | `SUPER_ADMIN`    |

---

## 3. Tài Khoản Khởi Tạo Mặc Định (Seed Account)

- **Email**: `admin@sim.local`
- **Password**: `b36d7319c2e34c839fb22da0`

---

## 4. Hướng Dẫn Cài Đặt & Phát Triển

### Yêu Cầu

- [Bun](https://bun.sh) >= 1.2
- Node.js >= 20
- Backend Go monolith đang chạy tại `http://localhost:8080`

### Chạy Môi Trường Development

```bash
# Cài đặt thư viện
bun install

# Khởi chạy dev server (Port 3001)
bun run dev
```

Truy cập: `http://localhost:3001`

### Kiểm Thử & Kiểm Tra Mã Nguồn

```bash
# Chạy Unit Tests
bun test

# Kiểm tra linting
bun run lint
```

### Biên Dịch Production

```bash
bun run build
bun run start
```

---

## 5. Triển Khai Mạng Nội Bộ Với Docker

Khởi chạy nhanh ứng dụng trong mạng LAN bằng Docker Compose:

```bash
docker compose -f docker-compose.lan.yml up -d --build
```

Ứng dụng sẽ tự động khởi tạo trên cổng `3001` và kết nối với Backend Go.
