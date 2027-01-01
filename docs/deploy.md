# Deploy trang quản trị

`.github/workflows/deploy-cloudflare.yml` build bằng OpenNext rồi deploy lên Cloudflare Workers:

| Nhánh  | Môi trường   | Worker                     | Địa chỉ                              |
| ------ | ------------ | -------------------------- | ------------------------------------ |
| `dev`  | `staging`    | `zentrix-admin-staging`    | `https://staging-admin.zentrix.cash` |
| `main` | `production` | `zentrix-admin-production` | `https://admin.zentrix.cash`         |

- Cấu hình nằm trong `wrangler.jsonc`. Biến thường đặt ở `vars`, không đặt secret ở đó vì repo này public.
- Bản ghi DNS và chứng chỉ do Cloudflare tạo ở lần deploy đầu (`custom_domain`). Không tạo tay: tên miền đã có bản ghi khác thì deploy lỗi.
- Worker chỉ mở qua tên miền trên, `workers.dev` và preview URL đã tắt.
- Không có Cloudflare Access ở trước: lớp bảo vệ duy nhất là đăng nhập của admin.
- HSTS đặt trong `next.config.ts` (1 năm), nhưng cài đặt HSTS của zone `zentrix.cash` trên Cloudflare ghi đè nó. Kiểm tra bằng `curl -sI https://admin.zentrix.cash/login`: còn `max-age=0` là đang bị ghi đè, sửa ở SSL/TLS → Edge Certificates → HSTS.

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

Ví dụ cho production; staging thay `main` bằng `dev` và `production` bằng `staging`.

### 1. GitHub

Tạo environment `production`, chỉ cho nhánh `main` deploy, rồi đặt secret **trong environment**:

```bash
gh secret set CLOUDFLARE_ACCOUNT_ID --env production
gh secret set CLOUDFLARE_API_TOKEN --env production
```

Token cần quyền sửa Workers Scripts của tài khoản và Workers Routes của zone `zentrix.cash`.

### 2. Đường tới broker-svc

Trang sao kê gọi `broker-svc` của `zentrix-broker` qua `BROKER_SERVICE_URL`. Ở production, `broker-origin.zentrix.cash` đang trỏ tới `broker-sim`, nên tunnel cần thêm một rule đứng **trước** rule đó:

| Hostname                     | Path               | Service                                     |
| ---------------------------- | ------------------ | ------------------------------------------- |
| `broker-origin.zentrix.cash` | `^/api/v1/brokers` | `broker-svc`, cổng `8084` (staging: `8085`) |

`BROKER_PUBLIC_URL` là địa chỉ sàn gọi vào `broker-svc`, dùng để hiện URL webhook ở trang sàn. Đổi tên miền thì đổi cả hai biến.

Kiểm tra: lệnh dưới phải trả `401`. Còn `404` là chưa tới `broker-svc`; khi đó trang sao kê báo lỗi, các trang khác vẫn chạy.

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://broker-origin.zentrix.cash/api/v1/brokers/x/submissions
```

### 3. Nút góp ý

Nút "Góp ý" tạo issue trong repo private `zentrix-app/zentrix-feedback`. Nút chỉ hiện khi Worker có token:

1. Tạo fine-grained token trên GitHub: owner `zentrix-app`, chỉ chọn repo `zentrix-feedback`, quyền **Issues: Read and write**.
2. Đặt token cho từng môi trường, không cần deploy lại:

   ```bash
   pnpm exec wrangler secret put GITHUB_FEEDBACK_TOKEN --env production
   ```

Gửi không được thì xem phản hồi của `/api/feedback`: `GitHub trả về 401` là token hết hạn, `404` là token không có quyền vào repo; tạo token mới rồi đặt lại. Tắt nút: `wrangler secret delete GITHUB_FEEDBACK_TOKEN --env production`. Không đổi sang repo public, vì người gửi có thể gõ tên thành viên hoặc số tiền.

## Thứ tự với backend

Workflow deploy chờ tới khi backend của môi trường đó chạy commit ghi trong `REQUIRED_BACKEND` hoặc bản mới hơn, tối đa 15 phút, rồi mới đưa admin lên. Hết giờ thì dừng, bản admin cũ vẫn chạy.

- **Bị dừng ở "Backend is new enough":** deploy backend trước, rồi chạy lại workflow.
- **Khẩn cấp:** chạy tay workflow với `skip_backend_check`. Trang nào cần API mới sẽ báo lỗi.
- Commit backend đang chạy: `curl -s https://api.zentrix.cash/health`, hoặc trang "Tình trạng hệ thống".

## Vận hành

- **Deploy lại:** chạy workflow "Deploy to Cloudflare Workers" trên nhánh `main` hoặc `dev`.
- **Quay lại bản cũ:** `pnpm exec wrangler rollback --env production`.
- **Xem log:** `pnpm exec wrangler tail --env production`, hoặc Workers → Logs trên Cloudflare.
- **Tắt ngay:** gỡ tên miền khỏi Worker ở Workers → `zentrix-admin-production` → Settings → Domains & Routes. Lần deploy sau sẽ gắn lại.
- **Thu hồi quyền một người:** bỏ email khỏi `ADMIN_LOGIN_EMAILS` và khởi động lại backend.
