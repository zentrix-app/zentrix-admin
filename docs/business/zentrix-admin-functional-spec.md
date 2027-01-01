# Zentrix Admin — Đặc Tả Nghiệp Vụ Chức Năng (Functional Specification)

> **Phiên bản:** 2.0.0 (Chuẩn hóa cấu trúc 2 Dashboard)  
> **Ngày ban hành:** 29/11/2026  
> **Trạng thái:** Chính thức (Đã đồng bộ với mã nguồn `zentrix-admin` và kiến trúc `zentrix-backend-go`)  
> **Tài liệu tham chiếu:** [`user-spec.md`](file:///home/verno/projects/personal/learn/zentrix/zentrix-backend-go/docs/business/user-spec.md), [`broker-data-contract.md`](file:///home/verno/projects/personal/learn/zentrix/zentrix-backend-go/docs/business/broker-data-contract.md), [`schema.md`](file:///home/verno/projects/personal/learn/zentrix/zentrix-backend-go/docs/database/schema.md), [`admin-nav-config.ts`](file:///home/verno/projects/personal/learn/zentrix/zentrix-admin/src/config/admin-nav-config.ts), [`Zentrix_Admin_Functional_Tree_v1.html`](file:///home/verno/projects/personal/learn/zentrix/zentrix-admin/docs/business/Zentrix_Admin_Functional_Tree_v1.html)

---

## 📑 Mục Lục

1. [Tổng Quan Kiến Trúc 2 Dashboard](#1-tổng-quan-kiến-trúc-2-dashboard)
2. [Thuật Ngữ & Quy Ước Chung (Glossary)](#2-thuật-ngữ--quy-ước-chung-glossary)
3. [DASHBOARD 01: ZENTRIX SUPER ADMIN (Vận Hành Trung Tâm)](#dashboard-01-zentrix-super-admin-vận-hành-trung-tâm)
   - [01.1 Phân tích & Giám sát vĩ mô (Analytics & Alerts)](#011-phân-tích--giám-sát-vĩ-mô-analytics--alerts)
   - [01.2 Quản trị Sàn đối tác (Tenant Management)](#012-quản-trị-sàn-đối-tác-tenant-management)
   - [01.3 Vận hành Tài chính & On-Chain (Finance & Payouts)](#013-vận-hành-tài-chính--on-chain-finance--payouts)
   - [01.4 Hệ thống & Thương mại SaaS (System & SaaS)](#014-hệ-thống--thương-mại-saas-system--saas)
4. [DASHBOARD 02: TENANT / BROKER B2B DASHBOARD (Chủ Sàn / Quản Trị Sàn)](#dashboard-02-tenant--broker-b2b-dashboard-chủ-sàn--quản-trị-sàn)
   - [02.1 Thống kê & Báo cáo Sàn (Broker Analytics)](#021-thống-kê--báo-cáo-sàn-broker-analytics)
   - [02.2 Cây Affiliate & Mạng lưới Trader 3 Tầng (3-Tier Tree)](#022-cây-affiliate--mạng-lưới-trader-3-tầng-3-tier-tree)
   - [02.3 Dữ liệu & Đối soát Sao kê Ngày (Data & Statements)](#023-dữ-liệu--đối-soát-sao-kê-ngày-data--statements)
   - [02.4 Ví nội bộ & Lệnh rút của Sàn (Wallet & Settlements)](#024-ví-nội-bộ--lệnh-rút-của-sàn-wallet--settlements)
5. [Chính Sách Bảo Mật, Đối Soát & Ma Trận Phân Quyền](#5-chính-sách-bảo-mật-đối-soát--ma-trận-phân-quyền)

---

## 1. Tổng Quan Kiến Trúc 2 Dashboard

Hệ thống Zentrix được thiết kế phục vụ 2 nhóm đối tượng người dùng chính với 2 Dashboard độc lập nhưng kết nối chặt chẽ qua cơ chế định danh Tenant Scope:

```mermaid
flowchart TD
    subgraph Sàn Forex (Brokers)
        EX[Exness]
        XM[XM / ICMarkets]
    end

    subgraph Zentrix Backend Engine (Go Monolith)
        WH[Webhook Gateway: HMAC-SHA256]
        ST[Statement Pull / Upload: 02:00 UTC]
        ENG[Rebate Engine & Sổ cái Ledger]
    end

    subgraph Zentrix Admin Web (Next.js 16)
        D1["DASHBOARD 01: SUPER ADMIN<br/>(Toàn quyền vĩ mô, SaaS, Duyệt on-chain)"]
        D2["DASHBOARD 02: TENANT B2B<br/>(Cây đại lý sàn, Hoa hồng R1/R2, Sao kê sàn)"]
    end

    subgraph Blockchain Node
        BSC[BSC BEP-20 Hot Wallet]
    end

    EX -->|Trades / Statements| WH
    XM -->|Trades / Statements| ST
    WH --> ENG
    ST --> ENG
    ENG --> D1
    ENG --> D2
    D1 -->|Broadcast Payouts| BSC
```

- **DASHBOARD 01 — SUPER ADMIN PLATFORM CONSOLE:** Dành cho Ban điều hành và đội ngũ vận hành Zentrix. Kiểm soát toàn bộ sàn đối tác, quản lý ví nóng, duyệt lệnh rút tiền vượt hạn mức, theo dõi doanh thu SaaS và phân quyền nhân sự nội bộ.
- **DASHBOARD 02 — TENANT / BROKER B2B DASHBOARD:** Dành cho Chủ sàn Forex hoặc Quản trị viên của từng sàn đối tác. Quản lý mạng lưới đại lý F0-F1-F2 của sàn mình, giám sát sao kê ngày, xử lý lệnh mồ côi và đối soát hoa hồng nội bộ.

---

## 2. Thuật Ngữ & Quy Ước Chung (Glossary)

| Thuật ngữ                        | Định nghĩa nghiệp vụ                                                                                                                             |
| :------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tenant**                       | Một sàn giao dịch forex đối tác (Exness, XM...). Mọi dữ liệu cây đại lý, ví tiền, cấu hình đều phân lập tuyệt đối theo Tenant.                   |
| **F0 (Tổng đại lý)**             | Người đứng đầu cây đại lý của một sàn, theo dữ liệu sàn gửi. Mỗi sàn có duy nhất 1 F0.                                                           |
| **F1 (Đại lý cấp 1)**            | Đại lý cấp dưới trực tiếp của F0, phát triển mạng lưới trader (F2).                                                                              |
| **F2 (Trader)**                  | Người trực tiếp mở tài khoản MT4/MT5 giao dịch trên sàn, đứng dưới F1 để nhận hoàn tiền rebate.                                                  |
| **Hoa hồng sàn ($P$)**           | Tổng số tiền sàn trả cho Zentrix/đại lý trên mỗi lot giao dịch đã đóng lệnh (tính bằng USD).                                                     |
| **Giờ đóng lệnh (`close_time`)** | Thời điểm lệnh được đóng trên sàn. **Chỉ khi đóng lệnh mới chốt hoa hồng**, mọi công thức tra tỷ lệ $R_1, R_2$ đều căn cứ vào mốc thời gian này. |
| **Lệnh mồ côi (Unassigned)**     | Lệnh phát sinh từ số tài khoản MT chưa liên kết tài khoản Zentrix. 100% hoa hồng tạm chuyển về ví của F0.                                        |
| **Clawback**                     | Quy trình sàn thu hồi hoa hồng từ các lệnh gian lận/hủy. Hệ thống truy vết lệnh gốc và trừ tiền tương ứng trên từng ví.                          |
| **Ví nóng (Hot Wallet)**         | Ví quỹ BEP-20 do Zentrix kiểm soát để tự động chi trả các lệnh rút tiền dưới hạn mức an toàn.                                                    |

---

## DASHBOARD 01: ZENTRIX SUPER ADMIN (Vận Hành Trung Tâm)

Dành cho Ban điều hành Zentrix Platform quản trị toàn diện hệ thống đa sàn, rủi ro tài chính on-chain và kinh doanh SaaS.

```
DASHBOARD 01: SUPER ADMIN
 ├── 01.1 Phân tích & Giám sát vĩ mô (Analytics & Alerts)
 ├── 01.2 Quản trị Sàn đối tác (Tenant Management)
 ├── 01.3 Vận hành Tài chính & On-Chain (Finance & Payouts)
 └── 01.4 Hệ thống & Thương mại SaaS (System & SaaS)
```

### 01.1 Phân tích & Giám sát vĩ mô (Analytics & Alerts)

- **Chỉ số thời gian thực (Real-time Metrics):**
  - **Volume toàn sàn:** Tổng số lot giao dịch đã chốt trên toàn bộ sàn (Today, 7D, 30D, Custom UTC).
  - **Doanh thu hoa hồng sàn ($P$):** Tổng tiền nhận từ tất cả Broker đối tác.
  - **Thực chi mạng lưới:** Tổng số tiền đã phân bổ cho F0, F1, F2 và biên lợi nhuận Zentrix giữ lại.
  - **Thành viên & Quy mô:** Tổng số sàn hoạt động, số lượng trader và tài khoản MT4/MT5 hoạt động.
- **Bộ lọc phân tích đa chiều:**
  - Chuyển đổi nhanh giữa các sàn (Tenant Scope Switcher) hoặc xem toàn cục (All Tenants).
  - Phân tách dữ liệu tài khoản Chuẩn (Standard) và tài khoản Cent (USC).
  - Xuất file dữ liệu đối soát tổng hợp (CSV Export).
- **Hệ thống cảnh báo rủi ro (Risk Alerts):**
  - Cảnh báo volume tăng đột biến trên từng tài khoản MT/cặp tiền.
  - Cảnh báo số dư Ví nóng (Hot Wallet) xuống dưới ngưỡng an toàn ($5,000 USDT).
  - Cảnh báo gián đoạn Webhook hoặc lỗi kéo sao kê quá 15 phút.
  - Cảnh báo lệnh rút tiền ở trạng thái chờ duyệt thủ công (`NEEDS_REVIEW`).
- **Bảng xếp hạng F1 toàn hệ thống:**
  - Xếp hạng Top đại lý F1 theo volume lot và doanh thu mang về cho toàn hệ thống.
  - Tỷ lệ giữ chân trader và tốc độ tăng trưởng của từng đại lý.

### 01.2 Quản trị Sàn đối tác (Tenant Management)

- **Danh sách & Hồ sơ Sàn:**
  - `Code`: Mã định danh sàn duy nhất (ví dụ: `exness`, `xm`, `icmarkets`).
  - `Name`: Tên sàn hiển thị trên giao diện người dùng.
  - `Status`: Trạng thái hoạt động (`ACTIVE`, `SUSPENDED`, `DISABLED`).
  - Cấu hình ví nóng riêng biệt cho sàn (nếu sàn yêu cầu cô lập quỹ).
- **Cấu hình Single Sign-On (SSO):**
  - Thiết lập `SsoIssuer`, `SsoClientId`, và `SsoClientSecretEnc` (được mã hóa đối xứng AES-GCM trong database).
  - Xác thực người dùng qua định danh `sub` của sàn, đảm bảo trader đăng nhập bằng chính tài khoản sàn mà không cần tạo mật khẩu mới.
- **Cây & F0 (chỉ xem):**
  - Dữ liệu của sàn (`tier`, `parent_client_id`) là nguồn duy nhất cho biết ai là F0, F1, F2 và ai thuộc ai. Admin không tạo F0, không thay F0, không chuyển nhánh.
  - Mỗi sàn có duy nhất 1 F0 (ràng buộc Database Unique Index). Khi tạo sàn không có bước chọn F0; F0 hiện ra khi sàn báo.
  - Thay đổi do sàn báo được áp dụng tự động cho lệnh đóng từ thời điểm đó. Lệnh cũ không chia lại.
  - Màn hình hiện F0, lần báo gần nhất, số khách sàn báo có cấp, số đã vào cây, số chưa đăng nhập Zentrix, và từng khách chưa xếp được kèm lý do: chưa có cấp trên trong dữ liệu, cấp trên không phải F1, cấp trên không phải F0, sàn chưa báo F0, sàn báo hai F0 cùng lúc. Sàn sửa dữ liệu rồi gửi lại, hệ thống tự thử lại.
  - Sàn chưa gửi dữ liệu tuyến: màn hình báo rõ và cây hiện tại giữ nguyên.
- **Khách chưa đăng nhập:**
  - Khách sàn đã xếp vào cây được chia hoa hồng ngay, kể cả khi chưa đăng nhập Zentrix. Tiền chờ trong ví của họ.
  - Danh sách thành viên ghi "Chưa đăng nhập"; chi tiết thành viên có mã khách bên sàn.

### 01.3 Vận hành Tài chính & On-Chain (Finance & Payouts)

- **Quy trình kiểm duyệt & Chi trả On-Chain:**
  - **Tự động:** Lệnh rút dưới hạn mức và ví an toàn được tự động ký và phát lên chain BSC.
  - **Duyệt tay (`NEEDS_REVIEW`):** Lệnh vượt hạn mức tự động hoặc có dấu hiệu rủi ro, cần Super Admin kiểm tra và phê duyệt.
  - Vòng đời: `PENDING` → `NEEDS_REVIEW` → `BROADCAST` → `CONFIRMED` → `COMPLETED`.
  - Chờ tối thiểu **15 block** xác nhận trên BSC để chốt giao dịch `CONFIRMED`.
  - Hỗ trợ `IdempotencyKey` từ client chống bấm đúp lệnh rút.
- **Giám sát Ví nóng (Hot Wallet Monitoring):**
  - Theo dõi số dư USDT và số dư BNB (làm gas fee) theo thời gian thực.
  - Tự động tạm ngưng giải ngân nếu số dư ví nóng không đủ chi trả cho lệnh hiện tại.
- **Cơ chế Hoàn tiền an toàn (Withdrawal Refund):**
  - Khi lệnh rút bị lỗi on-chain hoặc bị Admin từ chối (`REJECTED`/`FAILED`):
  - Hệ thống tự động ghi 1 dòng sổ cái loại `WITHDRAW_REFUND`.
  - Hoàn trả chính xác số tiền từ `PendingBalance` ngược về `AvailableBalance` của người dùng.
  - Ghi nhận lý do thất bại vào `FailureReason` minh bạch.
- **Đối soát tài chính cuối ngày (02:30 UTC):**
  - Đối chiếu tổng hoa hồng trong sao kê sàn với tổng các dòng `Transaction`.
  - Kiểm tra cân bằng: Tổng nạp − Tổng rút = Tổng số dư các ví trong hệ thống.
  - Quét kiểm tra các giao dịch `BROADCAST` quá 30 phút chưa có block xác nhận.

### 01.4 Hệ thống & Thương mại SaaS (System & SaaS)

- **Quản trị Đội ngũ & Phân quyền RBAC:**
  - Đăng nhập riêng bằng mã gửi về email, chỉ cho danh sách email đặt trên backend (`ADMIN_LOGIN_EMAILS`). Backend không đặt danh sách thì dùng Email + Password Bcrypt + bắt buộc 2FA TOTP.
  - Phân quyền 2 cấp: `SUPER_ADMIN` (toàn quyền) và `OPERATOR` (giám sát trong phạm vi sàn).
  - Phân định phạm vi quản trị (Tenant Scope) cho từng nhân sự vận hành.
- **Nhật ký kiểm toán bất biến (Audit Trail):**
  - Ghi log tự động cho mọi thao tác can thiệp dữ liệu nhạy cảm.
  - Thông tin lưu trữ: `AdminId`, `Action`, `TargetResource`, `OldValue`, `NewValue`, `IpAddress`, `UserAgent`.
  - Nghiêm cấm mọi hành vi sửa hoặc xóa nhật ký kiểm toán.
- **Gói dịch vụ & Hạn mức Quota (SaaS Plans):**
  - Cấu hình các gói thuê bao sàn: Starter, Growth, Enterprise.
  - Giám sát hạn mức số trader hoạt động và số lượng webhook giao dịch hàng tháng.
- **Billing & Feature Flags động:**
  - Theo dõi hóa đơn dịch vụ, MRR (Monthly Recurring Revenue) và công nợ của các sàn.
  - Bật/tắt tính năng theo thời gian thực (Zero-downtime): Rút tiền tự động, bảo trì cổng nạp/rút, tự động kéo sao kê.

---

## DASHBOARD 02: TENANT / BROKER B2B DASHBOARD (Chủ Sàn / Quản Trị Sàn)

Cổng quản trị chuyên biệt dành cho Đối tác Sàn Forex hoặc Quản trị viên của từng Tenant quản lý dữ liệu, đại lý và dòng tiền nội bộ sàn mình.

```
DASHBOARD 02: TENANT / BROKER B2B DASHBOARD
 ├── 02.1 Thống kê & Báo cáo Sàn (Broker Analytics)
 ├── 02.2 Cây Affiliate & Mạng lưới Trader 3 Tầng (3-Tier Tree)
 ├── 02.3 Dữ liệu & Đối soát Sao kê Ngày (Data & Statements)
 └── 02.4 Ví nội bộ & Lệnh rút của Sàn (Wallet & Settlements)
```

### 02.1 Thống kê & Báo cáo Sàn (Broker Analytics)

- **KPIs Sàn chi tiết:**
  - **Volume nội bộ sàn:** Tổng lot giao dịch đã chốt trên sàn.
  - **Hoa hồng sàn ($P$):** Tổng rebate sàn chi trả cho mạng lưới đại lý.
  - **Biên lợi nhuận sàn:** Phần chênh lệch sàn giữ lại sau khi phân phối rebate.
  - **Thành viên:** Số lượng đại lý F1 và trader F2 hoạt động trong kỳ.
- **Biểu đồ xu hướng giao dịch:**
  - Xu hướng volume lot theo ngày, tuần, tháng.
  - Biểu đồ phân bổ khối lượng theo cặp tiền giao dịch (XAUUSD, EURUSD, BTCUSD...).
  - Tỷ trọng đóng góp giữa tài khoản Chuẩn (Standard) và tài khoản Cent (USC).
- **Bảng xếp hạng F1 của Sàn:**
  - Xếp hạng đại lý F1 nội bộ theo volume lot toàn nhánh.
  - Tổng hoa hồng F1 mang về cho sàn và số lượng F2 giao dịch tích cực.
- **Thống kê Tài khoản MT:**
  - Tổng số tài khoản MT4/MT5 đã liên kết trong sàn.
  - Số lượng tài khoản mới mở trong tháng và cảnh báo tài khoản ngưng hoạt động.

### 02.2 Cây Affiliate & Mạng lưới Trader 3 Tầng (3-Tier Tree)

- **Cấu trúc Cây 3 tầng:**
  - **F0 (Tổng đại lý):** Đứng đầu cây của sàn, do sàn báo.
  - **F1 (Đại lý cấp 1):** Sàn báo nằm ngay dưới F0, phát triển mạng lưới trader.
  - **F2 (Trader):** Sàn báo nằm dưới một F1 để nhận hoàn tiền rebate. Sàn không báo đại lý thì F0 giữ 100%.
  - **Nguyên tắc bất biến:** Chỉ sàn đổi được tuyến, thành viên và Admin không tự liên kết, độc lập từng sàn, giấu tuyến trên và minh bạch tuyến dưới.
- **Giao kèo & Lịch sử % hoa hồng (Agreements):**
  - **Thỏa thuận $R_1$:** F0 đặt riêng cho từng F1 cụ thể ($R_1 \in [0.00, 100.00]\%$).
  - **Thỏa thuận $R_2$:** F1 đặt chung cho toàn bộ F2 của mình ($R_2 \in [0.00, 100.00]\%$).
  - **Bảo lưu phiên bản (SCD Type 2):** Đổi % tạo bản ghi mới (`EffectiveFrom`), đóng bản ghi cũ (`EffectiveTo`); luôn tra cứu đúng % lịch sử tại thời điểm lệnh đóng.
- **Động cơ tính hoa hồng Rebate:**
  - Mốc tính theo **Giờ đóng lệnh (`close_time`)**.
  - Quy đổi tài khoản Cent (`USC`): $\text{RebateUsd} (P) = \frac{\text{RebateAmount}}{100}$.
  - Công thức chia hoa hồng chuẩn:
    $$\text{Hoa hồng F2} = P \times R_1 \times R_2$$
    $$\text{Hoa hồng F1} = P \times R_1 \times (1 - R_2)$$
    $$\text{Hoa hồng F0} = P \times (1 - R_1)$$
    $$\text{Bảo toàn dòng tiền:} \quad \text{F0} + \text{F1} + \text{F2} = P$$
- **Xử lý Lệnh mồ côi (Unassigned Accounts):**
  - Lệnh từ số tài khoản MT chưa có membership trên Zentrix: **F0 giữ 100% hoa hồng sàn ($P$)**.
  - Tài khoản MT tự gắn vào thành viên khi có lệnh mới của khách sàn đã xếp vào cây, hoặc khi khách lần đầu login SSO. Các lệnh từ đó được chia hoa hồng cho người đó.

### 02.3 Dữ liệu & Đối soát Sao kê Ngày (Data & Statements)

- **Webhook Real-Time:**
  - Nhận dữ liệu lệnh gần thời gian thực qua chữ ký `HMAC-SHA256`.
  - Sự kiện: `TRADE_CLOSED`, `CLIENT_UPSERT`, `ACCOUNT_UPSERT`.
  - Bắt buộc `close_time` RFC3339 UTC; xử lý an toàn theo khóa Idempotent (chống trùng `ticket`).
- **Thu thập Sao kê hằng ngày:**
  - **Auto Pull:** Tự động kéo sao kê ngày hôm trước lúc 02:00 UTC.
  - **Manual Upload:** Cho phép Sàn tải lên file CSV/JSON sao kê ngày.
  - Theo dõi trạng thái `BrokerStatement`: Nhận / Từ chối / Lỗi.
- **Cơ chế Bù lệnh rớt (Reconciliation):**
  - Sao kê ngày chứa toàn bộ danh sách lệnh 24h.
  - Lệnh nào đã có qua webhook: Bỏ qua an toàn.
  - Lệnh nào bị rớt mạng: Hệ thống tự động tính bù ngay lập tức, đảm bảo zero loss.
- **Xử lý Thu hồi hoa hồng (Clawback):**
  - Nhận độc quyền qua sao kê ngày (webhook từ chối).
  - Truy vết lệnh gốc qua `OriginalTransactionId`.
  - Áp dụng đúng $R_1, R_2$ tại thời điểm đóng lệnh cũ, sinh 3 dòng hoa hồng âm đối ứng trừ vào ví F0, F1, F2.

### 02.4 Ví nội bộ & Lệnh rút của Sàn (Wallet & Settlements)

- **Quản trị Ví nội bộ Sàn:**
  - Quản lý ví USD của từng thành viên trong sàn: `AvailableBalance`, `PendingBalance`, `TotalWithdrawn`.
  - **Cơ chế số dư âm khi Clawback:** Nếu thành viên đã rút hết tiền rồi mới bị thu hồi, số dư khả dụng sẽ âm; hệ thống tự động chặn rút tiền cho đến khi hoa hồng mới bù đủ.
- **Sổ cái Sàn bất biến (`WalletLedger`):**
  - Mọi biến động số dư là 1 dòng bất biến trong sổ cái. Nghiêm cấm sửa hoặc xóa.
  - Phân loại: `COMMISSION`, `CLAWBACK`, `WITHDRAW_HOLD`, `WITHDRAW_SUCCESS`, `WITHDRAW_REFUND`, `ADJUSTMENT`.
- **Giám sát Lệnh rút thành viên:**
  - Danh sách lệnh rút tiền của F0, F1, F2 trong sàn.
  - Kiểm tra xác thực địa chỉ ví BEP-20 (OTP qua Email 15 phút, khóa sau 5 lần sai).
  - Tra cứu mã băm giao dịch `TxHash` trên BscScan.
- **Báo cáo Quyết toán Sàn:**
  - Tổng kết hoa hồng rebate sàn đã chi trả cho từng nhánh đại lý.
  - Đối soát chi tiết phục vụ bộ phận kế toán sàn.

---

## 5. Chính Sách Bảo Mật, Đối Soát & Ma Trận Phân Quyền

### 5.1 Ma Trận Phân Quyền Hệ Thống (RBAC Matrix)

| Phân hệ / Thao tác                | Super Admin |     Operator      | Tenant (Sàn) |  F0 (Tổng)   |  F1 (Đại lý)   |   F2 (Trader)    |
| :-------------------------------- | :---------: | :---------------: | :----------: | :----------: | :------------: | :--------------: |
| **Xem Dashboard vĩ mô toàn sàn**  | Toàn quyền  | Xem sàn phụ trách |    Không     |    Không     |     Không      |      Không       |
| **Tạo sàn mới & Cấu hình SSO**    | Toàn quyền  |       Không       |    Không     |    Không     |     Không      |      Không       |
| **Đổi F0, F1, F2**                |    Không    |       Không       | Qua dữ liệu  |    Không     |     Không      |      Không       |
| **Xem Cây đại lý hệ thống**       |  Toàn sàn   |   Sàn phụ trách   | Cây của sàn  | Cây của mình | Nhánh của mình | Chỉ xem bản thân |
| **Điều chỉnh tỷ lệ % chia $R_1$** |  Quản trị   |       Không       |    Không     |  Đặt cho F1  |     Không      |      Không       |
| **Điều chỉnh tỷ lệ % chia $R_2$** |  Quản trị   |       Không       |    Không     |    Không     |   Đặt cho F2   |      Không       |
| **Phê duyệt lệnh rút tiền lớn**   | Toàn quyền  |   Dưới hạn mức    |    Không     |    Không     |     Không      |      Không       |
| **Upload / Kéo lại sao kê sàn**   | Toàn quyền  |   Sàn phụ trách   | Upload file  |    Không     |     Không      |      Không       |
| **Xem Sổ cái nội bộ (Ledger)**    | Toàn quyền  |   Sàn phụ trách   |    Ví sàn    | Ví của mình  |  Ví của mình   |   Ví của mình    |
| **Bật/Tắt Feature Flags**         | Toàn quyền  |       Không       |    Không     |    Không     |     Không      |      Không       |

### 5.2 Nguyên Tắc Bảo Mật Dữ Liệu & Quyền Riêng Tư (Privacy Principles)

- **Nguyên tắc "Giấu tuyến trên, minh bạch tuyến dưới":**
  - F2 chỉ thấy volume cá nhân, tuyệt đối không biết F1 và F0 nhận được bao nhiêu tiền hoa hồng từ lệnh của mình.
  - F1 chỉ thấy danh sách F2 trực thuộc nhánh của mình và số hoa hồng mình nhận được, hoàn toàn không thấy thông tin doanh thu của F0 hay các F1 khác.
  - F0 thấy toàn bộ cây nhưng không được can thiệp vào tỷ lệ $R_2$ mà F1 chia cho F2.
- **Bảo vệ định danh trader:**
  - Không hiển thị email cá nhân đầy đủ giữa các tuyến; chỉ hiển thị mã tài khoản MT và định danh che một phần (`exn-***21`).

### 5.3 Quy Trình Đối Soát Cuối Ngày (End-of-Day Reconciliation Checklist)

Vào lúc 02:30 UTC mỗi ngày (sau khi hoàn tất việc kéo sao kê sàn):

1. **Kiểm tra tổng Lot và Hoa hồng sàn ($P$):** Đối chiếu tổng số lot và tiền hoa hồng trong `BrokerStatement` với tổng các dòng `Transaction` đã ghi nhận qua Webhook.
2. **Kiểm tra cân bằng Sổ cái (Ledger Balance):** Tổng tiền vào (`COMMISSION`) trừ tiền ra (`WITHDRAW_SUCCESS`) trừ số dư hoàn ví (`WITHDRAW_REFUND`) phải khớp chính xác tuyệt đối với tổng `AvailableBalance` + `PendingBalance` của toàn bộ ví trong hệ thống.
3. **Kiểm tra trạng thái On-Chain:** Đảm bảo 100% các lệnh rút tiền trong trạng thái `BROADCAST` quá 30 phút đều phải được truy vấn lại trạng thái trên BSC Node để chuyển sang `CONFIRMED` hoặc đưa vào diện cảnh báo cần can thiệp.
