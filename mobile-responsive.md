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

## Quy ước

- Điện thoại là dưới 760px (`max-[760px]:`, `useIsMobile`). Dưới 900px sidebar nhường chỗ cho thanh tab dưới. Dưới 1180px lưới hai cột xếp chồng nên chi tiết mở bằng sheet (`useIsStacked`).
- Kích thước cho cảm ứng dùng `pointer-coarse:`, nên desktop không đổi. Link cỡ chữ thường thêm `zTouchText`.
- Cỡ chữ 16px của ô nhập nằm ở `globals.css`, ô nhập mới không cần làm gì.
- Bảng hay dùng: `<ZTable cards>` và `slot` cho từng `ZTd`. Số không có tiêu đề cột thì thêm `label`. Bảng tra cứu để mặc định.
- Màn danh sách và chi tiết: `useDetailParam` giữ mã trên URL, `ZDetailPane` bọc thẻ chi tiết, `ZDetailActions` bọc các nút.
- Header có bộ lọc riêng: bọc trong `HeaderTools`, và luôn có `HeaderActions` để không mất chuông.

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
