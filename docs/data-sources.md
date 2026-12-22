# Nguồn dữ liệu của admin

Admin không dùng dữ liệu mẫu cho các trang vận hành. Mọi số liệu đọc từ backend-go qua gateway `/api/admin/*` → `GET /api/v1/admin/*` (module `admin-svc`, xem `zentrix-backend-go/docs/api/admin-read-api.md`). Cookie admin được proxy gắn vào; trang dùng react-query phía client, không gọi service từ server component.

| Trang                     | Endpoint                                            | Ghi chú                                                                                                                                                     |
| ------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tổng quan                 | `/admin/analytics`                                  | Fact rows 366 ngày, engine cộng chính xác theo bộ lọc (`features/analytics/lib/engine.ts`). Không có chiều địa lý vì backend không có dữ liệu này.          |
| Bảng đại lý F1            | `/admin/agents?from=`                               | Hoa hồng là phần F1 tự nhận; tổng quan "Theo đại lý F1" là toàn bộ hoa hồng phát sinh trong nhánh.                                                          |
| Sàn đối tác, chi tiết sàn | `/admin/tenants`, `/admin/statements?tenant_id=`    | Tín hiệu webhook theo lệnh gần nhất (≤ 6 giờ OK, ≤ 48 giờ cảnh báo). Cây F0 qua wallet-svc. Chưa có API tạo/sửa sàn nên `/tenants/new` chuyển về danh sách. |
| Đại lý & trader           | `/admin/members`, `/admin/trading-accounts/unowned` |                                                                                                                                                             |
| Lệnh rút                  | `/admin/withdrawals`                                | Xác nhận/hoàn tiền vẫn qua wallet-svc.                                                                                                                      |
| Sao kê                    | `/admin/statements?latest=true`                     | Mỗi sàn mỗi ngày chỉ hiện bản nhận mới nhất. Kéo lại/tải lên qua broker-svc.                                                                                |
| Widget "Trực tiếp"        | `/admin/activity?minutes=30`                        |                                                                                                                                                             |
| Đếm trên menu, chuông     | `/admin/tenants`, `/admin/statements?status=`       | Sao kê lỗi trong 7 ngày (chỉ bản mới nhất), lệnh rút chờ duyệt.                                                                                             |

Danh sách tải hết về client (thành viên, lệnh rút, sao kê) lấy tối đa 20 trang × 500 dòng. Nếu vượt, trang ghi rõ danh sách bị giới hạn.

Ngày hiển thị (ngày vào cây, lệnh gần nhất, khoảng thời gian bảng đại lý) tính theo giờ Việt Nam, giống backend.

Trang Vault đọc trực tiếp từ chain. Trước khi đọc, route `/api/vault` hỏi backend-go (`/admin/activity`) để xác thực phiên admin, vì cookie hết hạn hay bị giả cũng không qua được bước kiểm chữ ký của backend.

## Trang ẩn khỏi menu

Nhóm quyền, mẫu thông báo, gói dịch vụ, usage, billing và feature flags vẫn chạy bằng dữ liệu mẫu vì backend chưa có API. Các trang này không còn trên menu; mở lại khi có API thật.

Wizard thêm sàn (`src/features/tenants/components/wizard/`) vẫn còn mã nhưng không route nào mở tới: `/tenants/new` chuyển về danh sách. Nối lại khi backend có API tạo sàn.
