# Responsive mobile cho admin

## Goal

Người vận hành xử lý được việc gấp (lệnh rút, xác minh, hỗ trợ) bằng một tay trên điện thoại; các trang còn lại đọc được mà không phải cuộn ngang để thấy số liệu chính.

## Kết quả

Đo 21 trang ở 390×844 với dữ liệu giả, ngày 27/12/2026.

| Chỉ số                                                          | Trước   | Sau   |
| --------------------------------------------------------------- | ------- | ----- |
| Trang có bảng phải cuộn ngang                                   | 15/21   | 7/21  |
| Mục chạm nhỏ hơn 44px                                           | 309/358 | 8/391 |
| Mục chạm nhỏ hơn 24px                                           | 49      | 1     |
| Ô nhập có chữ dưới 16px                                         | 15/15   | 0/15  |
| Chiều cao header ở Tổng quan                                    | 112px   | 64px  |
| Vị trí nút duyệt sau khi chạm một lệnh rút (màn hình cao 844px) | 1518px  | 695px |

Bảy trang còn cuộn ngang là bảng tra cứu, có cột đầu dính. Lần đo sau tính cả vùng chạm mở rộng bằng `::after` và cả dòng bảng chạm được.

### Đo lại ngày 01/01/2027

Đo 25 trang (thêm Lệnh giao dịch, đăng nhập và hai trang không tìm thấy) cùng 37 tab, sheet và hộp thoại. Dữ liệu giả có tên sàn dài 40 ký tự và số tiền trên 1.000.000, nên lộ ra lỗi mà lần trước không thấy. Số liệu không so trực tiếp với bảng trên vì dữ liệu và cách đếm khác nhau.

| Chỉ số                                         | Trước  | Sau   |
| ---------------------------------------------- | ------ | ----- |
| Trang cuộn ngang ở 320, 360, 390, 768 và 844px | 0/25   | 0/25  |
| Mục chạm nhỏ hơn 44px trên các trang           | 18/525 | 0/527 |
| Ô nhập có chữ dưới 16px                        | 0      | 0     |
| Hộp thoại tràn ngang                           | 1      | 0     |
| Chiều cao trang Cờ tính năng (số màn hình)     | 2.5    | 1.3   |
| Chiều cao trang Nhóm & quyền (số màn hình)     | 5.1    | 3.0   |

Lỗi đã sửa: số KPI đè sang ô bên, email đè lên vai trò, mất tên chỉ số ở "Gần hạn mức", trục biểu đồ mất chữ số đầu, tab đang mở nằm ngoài màn hình, cột chữ bị ép còn một từ mỗi dòng.

## Quy ước

Xem mục Mobile trong `AGENTS.md`.

## Tasks

- [x] 1. Vùng chạm 44px, ô nhập 16px
- [x] 2. Khung trang: safe-area, header dính, `overscroll-contain`, breakpoint JS về 760px
- [x] 3. Thanh tab dưới, chuông ở mọi header
- [x] 4. Chi tiết dạng sheet, có URL, nút Back đóng được. Hỗ trợ giữ kiểu thay danh sách bằng hội thoại
- [x] 5. Tám trang có bảng thành thẻ
- [x] 6. Bảng tra cứu: cột đầu dính, vệt mờ báo còn nội dung
- [x] 7. Tổng quan: bộ lọc gom vào một nút, thẻ phân tách thu gọn
- [ ] 8. Thử tay trên iPhone Safari và Android Chrome thật

## Notes

- Từ Tổng quan tới duyệt xong một lệnh rút: 5 chạm, gồm nút xác nhận cuối, cộng một lần gõ mã.
- Không làm: PWA, thông báo đẩy, vuốt để duyệt. Duyệt tiền luôn cần nút rõ ràng và nhập mã.
