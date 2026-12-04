# 🦀 3 Miền Cua — Frontend Client ("Quê nhà hiện đại")

Giao diện Web Khách hàng & Cổng Quản trị / POS Nhà hàng **3 Miền Cua**, xây dựng bằng **Vue 3**, **Vite**, **Pinia** và **Vue Router** theo phong cách *"Quê nhà hiện đại"* (giấy dó, sơn son, vàng nghệ, gốm Bát Tràng).

---

## 📸 Giao diện hệ thống

| Trang chủ ("Quê nhà hiện đại") | Thực đơn 3 miền |
| :---: | :---: |
| ![Trang chủ 3 Miền Cua](./docs/screenshots/home.png) | ![Thực đơn 3 miền](./docs/screenshots/menu.png) |

| Đặt bàn trực tuyến | Tra cứu đặt bàn |
| :---: | :---: |
| ![Đặt bàn 3 Miền Cua](./docs/screenshots/booking.png) | ![Tra cứu đặt bàn](./docs/screenshots/track.png) |

---

## 🚀 Tính năng chính

### Khách hàng (Kênh A & Kênh B)
- **Trang chủ & Bản đồ 3 miền:** Khám phá ẩm thực cua đặc sản Bắc – Trung – Nam tương tác trực tiếp trên bản đồ.
- **Thực đơn & Set Menu:** Lọc theo miền, trạng thái món (`AVAILABLE / SOLD_OUT / HIDDEN`), kênh bán (`DINE_IN / TAKEAWAY`), đánh giá có ảnh thực tế.
- **Đặt bàn 5 bước (`/dat-ban`):** Chọn ngày giờ theo lưới 15 phút, chọn bàn trực quan, đặt món trước, áp dụng voucher & thanh toán cọc online.
- **Mang đi & Giao hàng:** Giỏ hàng riêng (`takeawayCartStore`) lưu `localStorage`, tính phí ship theo khu vực.
- **Tra cứu & Hạng thành viên:** Tra cứu đơn bằng mã + SĐT không cần đăng nhập (`/tra-cuu`), theo dõi tích điểm & quyền lợi hạng thành viên (`/hang-thanh-vien`).

### Quản trị, POS & Bếp (`/admin`)
- **Phân quyền 4 Roles RBAC (`src/utils/rbac.js`):** Tách rõ quyền hạn cho `customer`, `staff`, `manager`, `admin`.
- **Sơ đồ bàn & Lịch đặt bàn:** Quản lý bàn theo khu vực, check-in bằng mã QR, timeline đặt bàn.
- **POS Dùng bữa & Bếp (KDS):** Theo dõi thời gian ngồi (`overrunAlerts`), gia hạn phiên (`extendSession`), cập nhật trạng thái món real-time.
- **Quản trị vận hành:** Thực đơn, Voucher, Nhân sự, Người dùng, Đánh giá, Audit Log & Báo cáo doanh thu.

---

## 🏗️ Kiến trúc thư mục

```text
3mienres-frontend/
├── docs/screenshots/         # Ảnh chụp màn hình UI cho tài liệu
├── src/
│   ├── api/                  # Lớp gọi REST API (client, setMenus, takeaway, uploads...)
│   ├── components/           # Component tách theo customer / admin / common
│   ├── composables/          # Logic tái sử dụng (usePosSession, useToast...)
│   ├── layouts/              # CustomerLayout & AdminLayout
│   ├── router/               # Vue Router + Guard phân quyền theo role
│   ├── stores/               # Pinia Stores (auth, lang, menu, takeawayCart, session...)
│   ├── styles/               # Modular CSS (base/, customer/, admin/, index.css)
│   ├── utils/                # Helpers & RBAC matrix (rbac.js) + co-located tests
│   └── views/                # Các màn hình customer/ và admin/
└── vite.config.js
```

---

## 🛠️ Cài đặt & Khởi chạy

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình biến môi trường
Copy file mẫu sang `.env`:
```bash
cp .env.example .env
```
Mặc định trỏ về Backend local:
```env
VITE_BACKEND_URL=http://localhost:3000
```

### 3. Chạy Development, Build & Test
```bash
# Chạy dev server (mặc định http://localhost:5173)
npm run dev

# Build production (xuất ra thư mục dist/)
npm run build

# Chạy toàn bộ unit tests (Vitest: 9 files, 41 tests)
npx vitest run
```

---

## 🔐 Tài khoản Demo

> Đăng nhập tại `/login` — hệ thống tự điều hướng theo vai trò (`staff` → `/admin/pos`, `manager`/`admin` → `/admin`, `customer` → `/`):

| Vai trò | Email | Màn hình mặc định sau đăng nhập |
| :--- | :--- | :--- |
| **Manager** | `manager@gmail.com` | `/admin` (Dashboard & toàn bộ quản trị) |
| **Staff (Thu ngân)** | `cashier@gmail.com` | `/admin/pos` (POS & Check-in) |
| **Staff (Phục vụ)** | `waiter@gmail.com` | `/admin/pos` (POS & Bếp KDS) |
| **Customer (VIP)** | `khach.kimcuong@gmail.com` | `/` (Trang chủ khách hàng) |
| **Customer (Vàng)** | `khach.vang@gmail.com` | `/` (Trang chủ khách hàng) |
