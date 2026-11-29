# Zentrix Admin — Đặc Tả Nghiệp Vụ Chức Năng (Functional Specification)

> **Phiên bản:** 1.0.0  
> **Ngày ban hành:** 29/11/2026  
> **Trạng thái:** Chính thức (Đã đồng bộ với mã nguồn `zentrix-admin` và kiến trúc `zentrix-backend-go`)  
> **Tài liệu tham chiếu:** [`user-spec.md`](file:///home/verno/projects/personal/learn/zentrix/zentrix-backend-go/docs/business/user-spec.md), [`broker-data-contract.md`](file:///home/verno/projects/personal/learn/zentrix/zentrix-backend-go/docs/business/broker-data-contract.md), [`schema.md`](file:///home/verno/projects/personal/learn/zentrix/zentrix-backend-go/docs/database/schema.md), [`admin-nav-config.ts`](file:///home/verno/projects/personal/learn/zentrix/zentrix-admin/src/config/admin-nav-config.ts)

---

## 📑 Mục Lục

1. [Tổng Quan Hệ Thống & Kiến Trúc Nghiệp Vụ](#1-tổng-quan-hệ-thống--kiến-trúc-nghiệp-vụ)
2. [Thuật Ngữ & Quy Ước Chung (Glossary)](#2-thuật-ngữ--quy-ước-chung-glossary)
3. [ROOT 01: Super Admin — Vận Hành Trung Tâm (Platform Operations)](#root-01-super-admin--vận-hành-trung-tâm-platform-operations)
   - [01.1 Phân tích & Giám sát tổng quan (Dashboard Analytics)](#011-phân-tích--giám-sát-tổng-quan-dashboard-analytics)
   - [01.2 Quản trị Đội ngũ Vận hành & Phân quyền (Team & RBAC)](#012-quản-trị-đội-ngũ-vận-hành--phân-quyền-team--rbac)
   - [01.3 Nhật ký kiểm toán & An toàn hệ thống (Audit Trail)](#013-nhật-ký-kiểm-toán--an-toàn-hệ-thống-audit-trail)
   - [01.4 Mẫu thông báo & Truyền thông (Notification Templates)](#014-mẫu-thông-báo--truyền-thông-notification-templates)
   - [01.5 Quản trị Thương mại SaaS & Feature Flags](#015-quản-trị-thương-mại-saas--feature-flags)
4. [ROOT 02: Tenant & Đối Tác Sàn Forex (B2B Broker Integration)](#root-02-tenant--đối-tác-sàn-forex-b2b-broker-integration)
   - [02.1 Quản trị Sàn đối tác (Tenant Management)](#021-quản-trị-sàn-đối-tác-tenant-management)
   - [02.2 Hợp đồng tích hợp dữ liệu Sàn (Broker Data Contract)](#022-hợp-đồng-tích-hợp-dữ-liệu-sàn-broker-data-contract)
   - [02.3 Quản lý Sao kê hằng ngày & Bù lệnh rớt (Daily Statements)](#023-quản-lý-sao-kê-hằng-ngày--bù-lệnh-rớt-daily-statements)
   - [02.4 Xử lý Lệnh mồ côi & Gợi ý Partner (Unassigned Accounts)](#024-xử-lý-lệnh-mồ-côi--gợi-ý-partner-unassigned-accounts)
5. [ROOT 03: Mạng Lưới Affiliate & Trader (Tree & Commission Engine)](#root-03-mạng-lưới-affiliate--trader-tree--commission-engine)
   - [03.1 Cấu trúc Cây giới thiệu 3 tầng (3-Tier Referral Tree)](#031-cấu-trúc-cây-giới-thiệu-3-tầng-3-tier-referral-tree)
   - [03.2 Thỏa thuận tỷ lệ hoa hồng & Bảo lưu lịch sử (Agreements)](#032-thỏa-thuận-tỷ-lệ-hoa-hồng--bảo-lưu-lịch-sử-agreements)
   - [03.3 Động cơ tính hoa hồng Rebate (Rebate Engine)](#033-động-cơ-tính-hoa-hồng-rebate-rebate-engine)
   - [03.4 Bảng xếp hạng & Giám sát Đại lý F1 (F1 Leaderboard)](#034-bảng-xếp-hạng--giám-sát-đại-lý-f1-f1-leaderboard)
   - [03.5 Cơ chế Thu hồi hoa hồng (Clawback Execution)](#035-cơ-chế-thu-hồi-hoa-hồng-clawback-execution)
6. [ROOT 04: Tài Chính, Sổ Cái & Rút Tiền On-Chain (Ledger & Payouts)](#root-04-tài-chính-sổ-cái--rút-tiền-on-chain-ledger--payouts)
   - [04.1 Quản lý Ví nội bộ & Sổ cái bất biến (Wallet & Ledger)](#041-quản-lý-ví-nội-bộ--sổ-cái-bất-biến-wallet--ledger)
   - [04.2 Ví Crypto & Xác thực an toàn (BEP-20 & OTP Verification)](#042-ví-crypto--xác-thực-an-toàn-bep-20--otp-verification)
   - [04.3 Quy trình kiểm duyệt & Chi trả On-Chain (Withdrawals Engine)](#043-quy-trình-kiểm-duyệt--chi-trả-on-chain-withdrawals-engine)
   - [04.4 Giám sát Ví nóng & Cơ chế Hoàn tiền (Hot Wallet & Refund)](#044-giám-sát-ví-nóng--cơ-chế-hoàn-tiền-hot-wallet--refund)
7. [Chính Sách Bảo Mật, Đối Soát & Ma Trận Phân Quyền](#7-chính-sách-bảo-mật-đối-soát--ma-trận-phân-quyền)

---

## 1. Tổng Quan Hệ Thống & Kiến Trúc Nghiệp Vụ

Zentrix là nền tảng quản trị đối tác (Affiliate/IB Management Platform) đa sàn (Multi-tenant), kết nối các nhà môi giới Forex (Brokers) với mạng lưới đại lý và trader, thực hiện tính toán hoa hồng rebate theo thời gian thực và chi trả tự động on-chain qua mạng BEP-20 USDT.

```mermaid
flowchart TD
    subgraph Sàn Forex (Brokers)
        B1[Exness]
        B2[XM / ICMarkets]
    end

    subgraph Data Gateway (Zentrix Go Backend)
        WH[Webhook Ingestion: HMAC-SHA256]
        ST[Statement Pull / Upload: 02:00 UTC]
        ENG[Rebate Engine & Sổ cái Ledger]
    end

    subgraph Zentrix Admin Console (Next.js 16)
        R1[Root 1: Super Admin Console]
        R2[Root 2: Quản trị Tenant & Broker]
        R3[Root 3: Mạng lưới Affiliate F0-F1-F2]
        R4[Root 4: Tài chính, Sổ cái & Rút tiền]
    end

    subgraph Blockchain On-Chain
        BC[BSC Node / BEP-20 Hot Wallet]
    end

    B1 -->|Trade Closed / Sao kê| WH
    B2 -->|Trade Closed / Sao kê| ST
    WH --> ENG
    ST --> ENG
    ENG --> R1
    ENG --> R2
    ENG --> R3
    ENG --> R4
    R4 -->|Broadcast Payouts| BC
```

---

## 2. Thuật Ngữ & Quy Ước Chung (Glossary)

| Thuật ngữ | Định nghĩa nghiệp vụ |
| :--- | :--- |
| **Tenant** | Một sàn giao dịch forex độc lập (Exness, XM,...). Mọi dữ liệu cây đại lý, ví tiền, cấu hình đều phân lập tuyệt đối theo Tenant. |
| **F0 (Tổng đại lý)** | Người đứng đầu cây đại lý của một sàn. Do Admin tạo/chỉ định. Mỗi sàn có duy nhất 1 F0. |
| **F1 (Đại lý cấp 1)** | Đại lý cấp dưới trực tiếp của F0, phát triển mạng lưới trader (F2). |
| **F2 (Trader)** | Người trực tiếp mở tài khoản MT4/MT5 giao dịch trên sàn, đứng dưới F1. |
| **Hoa hồng sàn ($P$)** | Tổng số tiền sàn trả cho Zentrix/đại lý trên mỗi lot giao dịch đã đóng lệnh (tính bằng USD). |
| **Giờ đóng lệnh (`close_time`)** | Thời điểm lệnh được đóng trên sàn. **Chỉ khi đóng lệnh mới chốt hoa hồng**, mọi công thức tra tỷ lệ $R_1, R_2$ đều căn cứ vào mốc thời gian này. |
| **Lệnh mồ côi (Unassigned)** | Lệnh phát sinh từ số tài khoản MT chưa liên kết tài khoản Zentrix. 100% hoa hồng tạm chuyển về ví của F0. |
| **Clawback** | Quy trình sàn thu hồi hoa hồng từ các lệnh gian lận/hủy. Hệ thống truy vết lệnh gốc và trừ tiền tương ứng trên từng ví. |
| **Ví nóng (Hot Wallet)** | Ví quỹ BEP-20 do Zentrix kiểm soát để tự động chi trả các lệnh rút tiền dưới hạn mức an toàn. |

---

## ROOT 01: Super Admin — Vận Hành Trung Tâm (Platform Operations)

Quản trị toàn diện nền tảng Zentrix, giám sát hiệu suất vận hành đa sàn, phân quyền nhân sự nội bộ và quản trị thương mại SaaS.

```
ROOT 01: SUPER ADMIN CONSOLE
 ├── 01.1 Phân tích & Giám sát tổng quan (Dashboard Analytics)
 ├── 01.2 Quản trị Đội ngũ Vận hành & Phân quyền (Team & RBAC)
 ├── 01.3 Nhật ký kiểm toán & An toàn hệ thống (Audit Trail)
 ├── 01.4 Mẫu thông báo & Truyền thông (Notification Templates)
 └── 01.5 Quản trị Thương mại SaaS & Feature Flags
```

### 01.1 Phân tích & Giám sát tổng quan (Dashboard Analytics)
* **Chỉ số thời gian thực (Real-time Metrics):**
  - **Volume toàn sàn:** Tổng số lot giao dịch đã đóng lệnh trong ngày, tuần, tháng.
  - **Doanh thu hoa hồng sàn ($P$):** Tổng tiền nhận từ tất cả sàn đối tác.
  - **Thực chi hoa hồng:** Số tiền đã phân phối cho F0, F1, F2 và biên lợi nhuận nền tảng giữ lại.
  - **Trạng thái lệnh rút:** Số lệnh chờ duyệt (`PENDING`), số lệnh cần kiểm tra (`NEEDS_REVIEW`), tổng tiền đã giải ngân trong ngày.
* **Bộ lọc phân tích đa chiều:**
  - Lọc theo từng Sàn đối tác (Tenant), khoảng thời gian (Today, 7D, 30D, Custom UTC), và theo loại tài khoản (Standard vs Cent).
* **Cảnh báo bất thường (Anomaly Detection):**
  - Cảnh báo biến động volume tăng đột biến trên từng cặp tiền/tài khoản MT.
  - Cảnh báo số dư ví nóng xuống dưới ngưỡng an toàn tối thiểu ($5,000 USDT).

### 01.2 Quản trị Đội ngũ Vận hành & Phân quyền (Team & RBAC)
* **Cơ chế xác thực quản trị:**
  - Đăng nhập độc lập bằng Email công việc + Mật khẩu mã hóa Bcrypt.
  - Bắt buộc kích hoạt xác thực 2 bước (TOTP 2FA qua Google Authenticator / 1Password).
* **Phân cấp vai trò quản trị (Admin Roles):**
  - `SUPER_ADMIN`: Toàn quyền hệ thống, phê duyệt cấu hình sàn, quản lý nhân sự admin, can thiệp lệnh rút đặc biệt.
  - `OPERATOR`: Giám sát giao dịch, đối soát sao kê hằng ngày, xử lý ticket hỗ trợ, phê duyệt lệnh rút thông thường trong hạn mức.
* **Phân định phạm vi sàn (Tenant Scope):**
  - Cho phép gán Operator chỉ được phụ trách và xem dữ liệu của một hoặc một số sàn đối tác nhất định.

### 01.3 Nhật ký kiểm toán & An toàn hệ thống (Audit Trail)
* **Ghi nhận vết thao tác bất biến (Audit Logging):**
  - Mọi thao tác cấu hình nhạy cảm (duyệt/từ chối lệnh rút, điều chỉnh số dư tay `ADJUSTMENT`, đổi tỷ lệ chia F0, thay đổi Feature Flag) đều tự động ghi log vào bảng `AuditLog`.
  - Thông tin lưu trữ: `AdminId`, `Action`, `TargetResource`, `OldValue`, `NewValue`, `IpAddress`, `UserAgent`, `Timestamp UTC`.
* **Tra cứu & Giám sát bảo mật:**
  - Bộ lọc tìm kiếm theo thời gian, mã tài khoản, hành động và danh sách IP truy cập bất thường.

### 01.4 Mẫu thông báo & Truyền thông (Notification Templates)
* **Quản trị mẫu thông báo đa kênh (Email & In-App):**
  - Cấu hình template HTML gửi email: Chào mừng đại lý mới, Mã OTP xác thực ví rút tiền, Thông báo lệnh rút thành công/thất bại, Biên lai sao kê hoa hồng hằng tháng.
* **Biến động tự động (Dynamic Variables):**
  - Hỗ trợ các biến nội suy: `{{user_name}}`, `{{broker_name}}`, `{{amount}}`, `{{tx_hash}}`, `{{otp_code}}`, `{{support_link}}`.

### 01.5 Quản trị Thương mại SaaS & Feature Flags
* **Gói dịch vụ & Hạn mức (Plans & Usage Limits):**
  - Định nghĩa các gói thuê bao dành cho Sàn (Starter, Growth, Enterprise).
  - Giám sát mức độ sử dụng tài nguyên (Usage Quota: Số lượng trader hoạt động, số webhook giao dịch mỗi tháng).
* **Thanh toán & Công nợ (SaaS Billing):**
  - Theo dõi hóa đơn dịch vụ hàng tháng, MRR (Monthly Recurring Revenue), và lịch sử thanh toán phí nền tảng của từng sàn.
* **Feature Flags (Bật/tắt tính năng động):**
  - Quản lý bật/tắt tính năng theo thời gian thực (Zero-downtime): Cho phép rút tiền on-chain tự động, Kích hoạt chế độ bảo trì sàn, Bật tính năng sao kê tự động kéo qua API.

---

## ROOT 02: Tenant & Đối Tác Sàn Forex (B2B Broker Integration)

Trung tâm quản lý các nhà môi giới Forex, thiết lập kết nối dữ liệu an toàn, xử lý sao kê đối soát hằng ngày và giải quyết dữ liệu bất đồng bộ.

```
ROOT 02: TENANT & ĐỐI TÁC SÀN FOREX
 ├── 02.1 Quản trị Sàn đối tác (Tenant Management)
 ├── 02.2 Hợp đồng tích hợp dữ liệu Sàn (Broker Data Contract)
 ├── 02.3 Quản lý Sao kê hằng ngày & Bù lệnh rớt (Daily Statements)
 └── 02.4 Xử lý Lệnh mồ côi & Gợi ý Partner (Unassigned Accounts)
```

### 02.1 Quản trị Sàn đối tác (Tenant Management)
* **Hồ sơ sàn đối tác:**
  - `Code`: Mã định danh sàn duy nhất (ví dụ: `exness`, `xm`, `icmarkets`).
  - `Name`: Tên sàn hiển thị trên giao diện người dùng.
  - `Status`: Trạng thái hoạt động (`ACTIVE`, `SUSPENDED`, `DISABLED`).
* **Cấu hình SSO tích hợp (OIDC / OAuth2):**
  - Thiết lập `SsoIssuer`, `SsoClientId`, và `SsoClientSecretEnc` (được mã hóa đối xứng AES-GCM trong database).
  - Xác thực người dùng qua định danh `sub` của sàn, đảm bảo trader đăng nhập bằng chính tài khoản sàn mà không cần tạo mật khẩu mới.

### 02.2 Hợp đồng tích hợp dữ liệu Sàn (Broker Data Contract)
Hệ thống tuân thủ nghiêm ngặt chuẩn giao tiếp dữ liệu quy định tại [`broker-data-contract.md`](file:///home/verno/projects/personal/learn/zentrix/zentrix-backend-go/docs/business/broker-data-contract.md):

* **Kênh Webhook gần thời gian thực (Near Real-time):**
  - Endpoint: `POST /api/v1/brokers/webhooks/{broker}`
  - Bảo mật: Xác thực chữ ký `HMAC-SHA256` qua header `X-Zentrix-Signature` kết hợp `X-Zentrix-Timestamp` (chống replay attack trong vòng 300s).
  - Các sự kiện hợp lệ:
    1. `CLIENT_UPSERT`: Cập nhật thông tin khách hàng và cờ đối tác (`is_partner`).
    2. `ACCOUNT_UPSERT`: Cập nhật tài khoản MT4/MT5, đơn vị tiền tệ (`USD`/`USC`), loại tài khoản (`STANDARD`/`CENT`).
    3. `TRADE_CLOSED`: Lệnh giao dịch đã đóng, bao gồm `ticket`, `lots`, `symbol`, `close_time`, `rebate_amount`, `rebate_currency`.
* **Nguyên tắc xử lý dữ liệu:**
  - Bắt buộc có `close_time` theo định dạng RFC3339 UTC. Tuyệt đối không lấy giờ hiện tại thay thế nếu thiếu.
  - Dữ liệu tiền và lot bắt buộc gửi dạng chuỗi thập phân (chuẩn hóa độ chính xác 6 chữ số thập phân, ví dụ `"1000.000000"`).

### 02.3 Quản lý Sao kê hằng ngày & Bù lệnh rớt (Daily Statements)
* **Kênh thu thập sao kê:**
  - **Tự động kéo (Auto Pull):** Hệ thống lên lịch tự động gọi API sàn kéo sao kê của ngày hôm trước vào khung giờ `BROKER_STATEMENT_PULL_HOUR_UTC` (mặc định 02:00 UTC). Nếu lỗi mạng, tự động thử lại sau 15 phút.
  - **Tải lên thủ công (Manual Upload):** Cho phép Admin tải lên file CSV/JSON sao kê của sàn đối tác khi sàn chưa hỗ trợ API pull.
* **Cơ chế Bù lệnh rớt & Idempotent (Idempotency Guarantee):**
  - Sao kê ngày chứa toàn bộ danh sách lệnh đã đóng trong chu kỳ 24h.
  - Khi xử lý sao kê, hệ thống tự động kiểm tra `ExternalTransactionId` (`ticket`).
  - Lệnh nào đã được webhook ghi nhận trước đó sẽ được bỏ qua an toàn; lệnh nào bị rớt do lỗi mạng webhook sẽ được hệ thống tính bù ngay lập tức.
* **Xử lý Clawback độc quyền qua Sao kê:**
  - Mọi yêu cầu thu hồi hoa hồng từ sàn (`CLAWBACK`) **chỉ được chấp nhận qua sao kê ngày**, từ chối xử lý qua webhook để bảo đảm tính pháp lý và đối soát tổng.

### 02.4 Xử lý Lệnh mồ côi & Gợi ý Partner (Unassigned Accounts)
* **Quy tắc lệnh chưa xác định danh tính (Unassigned Trades):**
  - Nếu sàn gửi về một lệnh đóng từ tài khoản MT mà `client_id` chưa từng đăng nhập vào Zentrix (chưa có membership):
  - Hệ thống tự động phân loại đây là **Lệnh mồ côi**.
  - **100% hoa hồng sàn ($P$) của lệnh này được chuyển về ví của F0** sàn đó để bảo toàn dòng tiền.
* **Cơ chế tự động liên kết khi khách đăng nhập:**
  - Khi trader này lần đầu đăng nhập SSO vào Zentrix, hệ thống đọc `ExternalClientId` (= `sub` SSO) và tự động gắn toàn bộ các tài khoản MT thuộc sở hữu của trader vào thành viên.
  - Các lệnh phát sinh sau thời điểm nhập mã giới thiệu F1 sẽ bắt đầu được chia hoa hồng tự động theo đúng tỷ lệ.
* **Gợi ý F0 từ cờ Partner của Sàn:**
  - Dữ liệu `is_partner: true` do sàn cung cấp chỉ đóng vai trò là **gợi ý hiển thị** trên giao diện Admin để hỗ trợ gán F0, hệ thống tuyệt đối không tự động thay đổi cấu trúc cây khi chưa có chỉ định của Quản trị viên.

---

## ROOT 03: Mạng Lưới Affiliate & Trader (Tree & Commission Engine)

Quản lý cấu trúc cây phân cấp đại lý, hợp đồng chia sẻ doanh thu động và động cơ tính toán hoa hồng rebate chuẩn xác.

```
ROOT 03: MẠNG LƯỚI AFFILIATE & TRADER
 ├── 03.1 Cấu trúc Cây giới thiệu 3 tầng (3-Tier Referral Tree)
 ├── 03.2 Thỏa thuận tỷ lệ hoa hồng & Bảo lưu lịch sử (Agreements)
 ├── 03.3 Động cơ tính hoa hồng Rebate (Rebate Engine)
 ├── 03.4 Bảng xếp hạng & Giám sát Đại lý F1 (F1 Leaderboard)
 └── 03.5 Cơ chế Thu hồi hoa hồng (Clawback Execution)
```

### 03.1 Cấu trúc Cây giới thiệu 3 tầng (3-Tier Referral Tree)
* **Nguyên tắc cây phân cấp cố định:**
  - Hệ thống giới hạn tối đa 3 tầng: **F0 (Tổng đại lý) → F1 (Đại lý cấp 1) → F2 (Trader)**.
  - **F0**: Do Super Admin chỉ định (nâng cấp từ tài khoản người dùng). Mỗi sàn chỉ có **duy nhất một F0** (ràng buộc Database Unique Index).
  - **F1**: Thành viên nhập mã giới thiệu hợp lệ của F0.
  - **F2**: Thành viên nhập mã giới thiệu hợp lệ của F1.
* **Quy tắc bất biến:**
  - Mỗi F2 chỉ thuộc về 1 F1 duy nhất; mỗi F1 chỉ thuộc về 1 F0 duy nhất.
  - **Không đổi tuyến:** Một khi đã vào cây, người dùng không thể đổi sang tuyến khác.
  - **Không tự liên kết:** Không cho phép người dùng tự nhập mã giới thiệu của chính mình.
  - F2 không có mã giới thiệu (không ai có thể đứng dưới F2).
  - F2 không được gắn trực tiếp vào F0 (Nếu F0 muốn có trader trực tiếp, F0 phải tự tạo tài khoản F1 cho mình).
  - Cây phân cấp tính **độc lập theo từng sàn**: Cùng một người dùng có thể là F1 ở sàn Exness nhưng là F2 ở sàn XM.

### 03.2 Thỏa thuận tỷ lệ hoa hồng & Bảo lưu lịch sử (Agreements)
Hệ thống sử dụng bảng `CommissionAgreement` để quản lý giao kèo chia sẻ doanh thu:
* **Tỷ lệ $R_1$ (F0 chia cho F1):**
  - Do F0 thiết lập riêng cho từng F1 cụ thể (`ChildTenantUserId = Id của F1`).
  - Giá trị $R_1 \in [0.00, 100.00]\%$.
* **Tỷ lệ $R_2$ (F1 chia cho F2):**
  - Do F1 thiết lập chung cho toàn bộ các F2 thuộc nhánh của mình (`ChildTenantUserId = null`).
  - Giá trị $R_2 \in [0.00, 100.00]\%$.
* **Nguyên tắc bảo lưu phiên bản (SCD Type 2):**
  - Khi thay đổi tỷ lệ %, hệ thống **không sửa đè** lên bản ghi cũ.
  - Bản ghi hiện tại được đóng lại bằng mốc `EffectiveTo = Thời_điểm_đổi`.
  - Một bản ghi mới được tạo với `EffectiveFrom = Thời_điểm_đổi` và `EffectiveTo = null`.
  - Nhờ vậy, khi tính hoa hồng hoặc truy thu cho bất kỳ lệnh nào trong quá khứ, hệ thống luôn tra cứu chính xác tỷ lệ có hiệu lực tại thời điểm lệnh đó đóng.

### 03.3 Động cơ tính hoa hồng Rebate (Rebate Engine)
* **Mốc thời gian căn cứ tính toán:**
  - Lệnh chỉ được tính hoa hồng khi `Status = TRADE_CLOSED`.
  - Mốc thời gian đối chiếu tỷ lệ $R_1, R_2$ và trạng thái liên kết **bắt buộc là Giờ đóng lệnh (`close_time`)**, tuyệt đối không dùng giờ mở lệnh hay giờ hệ thống nhận được dữ liệu (`received_at`).
* **Trường hợp tài khoản Cent:**
  - Nếu `rebate_currency = 'USC'`, hệ thống tự động quy đổi về USD chuẩn:  
    $$\text{RebateUsd} (P) = \frac{\text{RebateAmount}}{100}$$
* **Công thức phân phối hoa hồng ($P$):**
  Mỗi lệnh giao dịch hợp lệ sinh ra tối đa 3 bản ghi trong `CommissionTransaction`:

$$\text{Hoa hồng F2 (Trader)} = P \times R_1 \times R_2$$

$$\text{Hoa hồng F1 (Đại lý cấp 1)} = P \times R_1 \times (1 - R_2)$$

$$\text{Hoa hồng F0 (Tổng đại lý)} = P \times (1 - R_1)$$

* **Ví dụ thực tế:**
  Lệnh đóng có $P = 1,000 \text{ USD}$, tại thời điểm đóng lệnh có thỏa thuận $R_1 = 70\%$, $R_2 = 40\%$:
  - F2 nhận: $1,000 \times 70\% \times 40\% = 280 \text{ USD}$
  - F1 nhận: $1,000 \times 70\% \times (1 - 40\%) = 420 \text{ USD}$
  - F0 nhận: $1,000 \times (1 - 70\%) = 300 \text{ USD}$
  - Kiểm tra bảo toàn dòng tiền: $280 + 420 + 300 = 1,000 \text{ USD}$ (100% khớp).

### 03.4 Bảng xếp hạng & Giám sát Đại lý F1 (F1 Leaderboard)
* **Bộ chỉ số hiệu năng đại lý:**
  - Xếp hạng F1 theo tổng khối lượng giao dịch phát sinh từ mạng lưới (Lots).
  - Tổng số tiền hoa hồng F1 đã mang về cho hệ thống.
  - Số lượng F2 đang hoạt động (có đóng lệnh trong 30 ngày gần nhất).
  - Tỷ lệ giữ chân trader và tỷ lệ chia sẻ trung bình ($R_2$).
* **Hỗ trợ nghiệp vụ quản trị:**
  - Cung cấp dữ liệu để Super Admin và F0 đánh giá chính sách thưởng thêm (bonus) hoặc điều chỉnh lại tỷ lệ $R_1$.

### 03.5 Cơ chế Thu hồi hoa hồng (Clawback Execution)
* **Kích hoạt từ Sao kê Sàn:**
  - Khi sàn phát hiện lệnh gian lận, vi phạm chính sách hoặc hủy lệnh, sàn gửi bản ghi thu hồi với số tiền âm (`RebateAmount < 0`, `Type = CLAWBACK`).
* **Truy xuất giao kèo lịch sử:**
  - Hệ thống tìm lại giao dịch gốc qua `OriginalTransactionId`.
  - Đọc lại chính xác `R1Used` và `R2Used` đã ghi nhận trong dòng `CommissionTransaction` ban đầu (không phụ thuộc vào tỷ lệ % hiện tại).
* **Khấu trừ đối ứng:**
  - Sinh ra 3 dòng hoa hồng âm đối ứng cho F0, F1, F2.
  - Khấu trừ trực tiếp vào số dư khả dụng (`AvailableBalance`) của từng thành viên trong sổ cái.

---

## ROOT 04: Tài Chính, Sổ Cái & Rút Tiền On-Chain (Ledger & Payouts)

Hệ thống quản lý ví nội bộ, sổ cái kép kiểm toán bất biến và động cơ giải ngân tự động qua hợp đồng thông minh blockchain.

```
ROOT 04: TÀI CHÍNH, SỔ CÁI & RÚT TIỀN ON-CHAIN
 ├── 04.1 Quản lý Ví nội bộ & Sổ cái bất biến (Wallet & Ledger)
 ├── 04.2 Ví Crypto & Xác thực an toàn (BEP-20 & OTP Verification)
 ├── 04.3 Quy trình kiểm duyệt & Chi trả On-Chain (Withdrawals Engine)
 └── 04.4 Giám sát Ví nóng & Cơ chế Hoàn tiền (Hot Wallet & Refund)
```

### 04.1 Quản lý Ví nội bộ & Sổ cái bất biến (Wallet & Ledger)
* **Cấu trúc tài khoản ví (`WalletAccount`):**
  - Mỗi thành viên trên từng sàn sở hữu duy nhất 1 ví tiền định danh bằng USD.
  - Quản lý 3 trạng thái số dư:
    1. `AvailableBalance`: Số dư khả dụng, có thể tạo lệnh rút tiền.
    2. `PendingBalance`: Số dư đang tạm giữ trong các lệnh rút đang xử lý trên chain.
    3. `TotalWithdrawn`: Lũy kế số tiền đã rút thành công từ trước đến nay.
* **Cơ chế số dư âm khi Clawback:**
  - Nếu thành viên đã rút hết tiền khả dụng mà sau đó bị sàn thu hồi lệnh (Clawback), `AvailableBalance` sẽ **mang giá trị âm**.
  - Hệ thống tự động chặn toàn bộ quyền rút tiền của ví này cho đến khi các lệnh giao dịch mới phát sinh đủ hoa hồng bù đắp số dư âm về mức dương.
* **Nguyên tắc Sổ cái bất biến (`WalletLedger`):**
  - Mọi biến động số dư dù chỉ 1 cent đều phải sinh ra 1 dòng ghi nhận trong sổ cái `WalletLedger`.
  - Nghiêm cấm mọi hành vi cập nhật (`UPDATE`) hoặc xóa (`DELETE`) bản ghi sổ cái.
  - Tổng các biến động trong sổ cái từ khởi nguyên đến hiện tại bắt buộc phải bằng đúng số dư hiển thị tại `WalletAccount`.
  - Phân loại giao dịch sổ cái: `COMMISSION`, `CLAWBACK`, `WITHDRAW_HOLD`, `WITHDRAW_SUCCESS`, `WITHDRAW_REFUND`, `ADJUSTMENT`.

### 04.2 Ví Crypto & Xác thực an toàn (BEP-20 & OTP Verification)
* **Định dạng địa chỉ ví người dùng:**
  - Hỗ trợ mạng lưới **BNB Smart Chain (BEP-20)**, chuẩn token USDT/USDC.
  - Kiểm tra định dạng địa chỉ nghiêm ngặt: `^0x[a-fA-F0-9]{40}$` và chuẩn hóa lưu trữ chữ thường.
* **Quy trình xác thực mã OTP 2 lớp qua Email:**
  - Khi thêm mới hoặc thay đổi địa chỉ ví rút tiền, hệ thống gửi mã OTP 6 số ngẫu nhiên về email đã xác thực của người dùng.
  - Thời hạn hiệu lực của mã OTP là **15 phút**.
  - Giới hạn tối đa **5 lần nhập sai**: Nếu vượt quá 5 lần, mã OTP lập tức bị hủy bỏ và địa chỉ ví chuyển về trạng thái `DISABLED`.
  - Chỉ khi nhập đúng OTP, ví mới chuyển sang trạng thái `ACTIVE` để được phép tạo lệnh rút.
* **Snapshot địa chỉ tại thời điểm rút:**
  - Khi người dùng tạo lệnh rút tiền, hệ thống chụp lại nguyên trạng địa chỉ ví tại thời điểm đó gán vào lệnh rút. Việc thay đổi ví mặc định sau đó hoàn toàn không ảnh hưởng đến các lệnh đang chờ xử lý.

### 04.3 Quy trình kiểm duyệt & Chi trả On-Chain (Withdrawals Engine)

```mermaid
sequenceDiagram
    autonumber
    actor User as Trader / Đại lý
    participant Web as Zentrix Admin / App
    participant Engine as Withdrawal Engine
    participant Ledger as Wallet Ledger
    participant Chain as BSC Blockchain Node
    actor Ops as Super Admin / Operator

    User->>Web: Yêu cầu rút W (USD) về ví BEP-20
    Web->>Engine: Kiểm tra hạn mức & Idempotency Key
    alt W < 10 USD hoặc Available < W
        Engine-->>User: Báo lỗi không đủ điều kiện
    else Đủ điều kiện rút
        Engine->>Ledger: Ghi WITHDRAW_HOLD (Available -= W, Pending += W)
        alt W <= Hạn mức tự động (vd: 500 USD)
            Engine->>Chain: Broadcast giao dịch On-chain
            Chain-->>Engine: Nhận TxHash (Status: BROADCAST)
        else W > Hạn mức duyệt tự động
            Engine->>Ops: Chuyển trạng thái NEEDS_REVIEW
            Ops->>Engine: Admin kiểm tra & bấm Duyệt
            Engine->>Chain: Broadcast giao dịch On-chain
        end
        loop Chờ xác thực khối
            Engine->>Chain: Kiểm tra số Block xác nhận
        end
        Note over Engine,Chain: Đủ 15 Confirmations trên BSC
        Engine->>Ledger: Ghi WITHDRAW_SUCCESS (Pending -= W, TotalWithdrawn += W)
        Engine->>User: Cập nhật trạng thái CONFIRMED & gửi email
    end
```

* **Vòng đời trạng thái lệnh rút:**
  1. `PENDING`: Lệnh mới tạo, đã giữ tiền trong ví nội bộ, chờ xếp hàng xử lý.
  2. `NEEDS_REVIEW`: Lệnh vượt hạn mức tự động hoặc có dấu hiệu rủi ro, cần Super Admin kiểm tra và phê duyệt thủ công.
  3. `BROADCAST`: Lệnh đã được ký bởi Private Key của ví nóng và gửi lên mạng lưới BSC, đã có mã băm `TxHash`.
  4. `CONFIRMED`: Giao dịch đã đạt đủ tối thiểu **15 confirmations** trên BSC. Hệ thống giải phóng `PendingBalance` và tăng `TotalWithdrawn`.
  5. `FAILED`: Giao dịch bị từ chối hoặc lỗi mạng chain.

### 04.4 Giám sát Ví nóng & Cơ chế Hoàn tiền (Hot Wallet & Refund)
* **Giám sát số dư ví nóng (Hot Wallet Monitoring):**
  - Theo dõi số dư USDT và số dư BNB (dùng làm gas fee) trong ví nóng hệ thống theo thời gian thực.
  - Tự động tạm ngưng giải ngân tự động nếu số dư ví nóng không đủ chi trả cho lệnh hiện tại.
* **Cơ chế Hoàn tiền an toàn (Withdrawal Refund):**
  - Khi một lệnh rút bị lỗi on-chain hoặc bị Admin từ chối phê duyệt (`REJECTED`/`FAILED`):
  - Hệ thống tự động ghi 1 dòng sổ cái loại `WITHDRAW_REFUND`.
  - Hoàn trả chính xác số tiền từ `PendingBalance` ngược về `AvailableBalance` của người dùng.
  - Ghi nhận lý do thất bại vào `FailureReason` để minh bạch thông tin với người dùng.

---

## 7. Chính Sách Bảo Mật, Đối Soát & Ma Trận Phân Quyền

### 7.1 Ma Trận Phân Quyền Hệ Thống (RBAC Matrix)

| Phân hệ / Thao tác | Super Admin | Operator | Tenant (Sàn) | F0 (Tổng) | F1 (Đại lý) | F2 (Trader) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Xem Dashboard toàn hệ thống** | Toàn quyền | Xem sàn phụ trách | Không | Không | Không | Không |
| **Tạo sàn mới & Cấu hình SSO** | Toàn quyền | Không | Không | Không | Không | Không |
| **Chỉ định & Nâng cấp F0** | Toàn quyền | Không | Xem gợi ý | Không | Không | Không |
| **Xem Cây đại lý hệ thống** | Toàn sàn | Sàn phụ trách | Cây của sàn | Cây của mình | Nhánh của mình | Chỉ xem bản thân |
| **Điều chỉnh tỷ lệ % chia $R_1$** | Quản trị | Không | Không | Đặt cho F1 | Không | Không |
| **Điều chỉnh tỷ lệ % chia $R_2$** | Quản trị | Không | Không | Không | Đặt cho F2 | Không |
| **Phê duyệt lệnh rút tiền** | Toàn quyền | Dưới hạn mức | Không | Không | Không | Không |
| **Upload / Kéo lại sao kê sàn** | Toàn quyền | Sàn phụ trách | Upload file | Không | Không | Không |
| **Xem Sổ cái nội bộ (Ledger)** | Toàn quyền | Sàn phụ trách | Ví sàn | Ví của mình | Ví của mình | Ví của mình |
| **Bật/Tắt Feature Flags** | Toàn quyền | Không | Không | Không | Không | Không |

### 7.2 Nguyên Tắc Bảo Mật Dữ Liệu & Quyền Riêng Tư (Privacy Principles)
* **Nguyên tắc "Giấu tuyến trên, minh bạch tuyến dưới":**
  - F2 chỉ thấy volume cá nhân, tuyệt đối không biết F1 và F0 nhận được bao nhiêu tiền hoa hồng từ lệnh của mình.
  - F1 chỉ thấy danh sách F2 trực thuộc nhánh của mình và số hoa hồng mình nhận được, hoàn toàn không thấy thông tin doanh thu của F0 hay các F1 khác.
  - F0 thấy toàn bộ cây nhưng không được can thiệp vào tỷ lệ $R_2$ mà F1 chia cho F2.
* **Bảo vệ định danh trader:**
  - Không hiển thị email cá nhân đầy đủ giữa các tuyến; chỉ hiển thị mã tài khoản MT và định danh che một phần (`exn-***21`).

### 7.3 Quy Trình Đối Soát Cuối Ngày (End-of-Day Reconciliation Checklist)
Vào lúc 02:30 UTC mỗi ngày (sau khi hoàn tất việc kéo sao kê sàn):
1. **Kiểm tra tổng Lot và Hoa hồng sàn ($P$):** Đối chiếu tổng số lot và tiền hoa hồng trong `BrokerStatement` với tổng các dòng `Transaction` đã ghi nhận qua Webhook.
2. **Kiểm tra cân bằng Sổ cái (Ledger Balance):** Tổng tiền vào (`COMMISSION`) trừ tiền ra (`WITHDRAW_SUCCESS`) trừ số dư hoàn ví (`WITHDRAW_REFUND`) phải khớp chính xác tuyệt đối với tổng `AvailableBalance` + `PendingBalance` của toàn bộ ví trong hệ thống.
3. **Kiểm tra trạng thái On-Chain:** Đảm bảo 100% các lệnh rút tiền trong trạng thái `BROADCAST` quá 30 phút đều phải được truy vấn lại trạng thái trên BSC Node để chuyển sang `CONFIRMED` hoặc đưa vào diện cảnh báo cần can thiệp.
