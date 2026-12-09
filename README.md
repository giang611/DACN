# Google Docs - Ứng Dụng Soạn Thảo Văn Bản Trực Tuyến

> Ứng dụng soạn thảo văn bản trực tuyến được xây dựng bằng NestJS + React

## 🚀 Tính Năng

- ✅ Soạn thảo văn bản rich-text (TipTap Editor, chọn phông/cỡ chữ, định dạng trang A4, thước đo)
- ✅ Cộng tác real-time (WebSocket + Yjs CRDT, tự hợp nhất khi kết nối lại)
- ✅ Quản lý tài liệu và cây thư mục đa cấp
- ✅ Chia sẻ tài liệu (phân quyền Viewer / Editor)
- ✅ Bình luận & đánh dấu giải quyết (Comments)
- ✅ Lịch sử phiên bản lai & khôi phục (Snapshot + Unified Diff)
- ✅ Mục lục tự động (Outline), Tìm & Thay thế (`Ctrl+F`), Đếm từ
- ✅ Xuất PDF khổ A4 hỗ trợ tiếng Việt Unicode
- ✅ Xác thực JWT, quản lý hồ sơ & đổi mật khẩu

## 🛠️ Tech Stack

### Backend
- NestJS (TypeScript)
- TypeORM + PostgreSQL
- Socket.IO (WebSocket)
- Yjs (CRDT)
- Passport + JWT
- PDFKit (PDF export)

### Frontend
- React 19 (TypeScript)
- Vite
- TipTap Editor
- Zustand (State Management)
- React Router v7
- Socket.IO Client
- Lucide React (Icons)

## 📋 Yêu Cầu

- Node.js >= 18
- PostgreSQL >= 14
- npm >= 9

## 🏃 Hướng Dẫn Chạy

### 1. Clone và cài đặt

```bash
# Clone project
git clone <repo-url>
cd dacn

# Cài đặt backend
cd backend
npm install

# Cài đặt frontend
cd ../frontend
npm install
```

### 2. Cấu hình Database

```bash
# Tạo database PostgreSQL
psql -U postgres -c "CREATE DATABASE vietdocs;"
```

### 3. Cấu hình môi trường

```bash
# Copy file .env mẫu (backend)
cp backend/.env.example backend/.env
# Chỉnh sửa thông tin database nếu cần
```

### 4. Chạy ứng dụng

```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5. Truy cập

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## 📁 Cấu Trúc Dự Án

```
dacn/
├── docs/                    # Tài liệu báo cáo
├── backend/                 # NestJS Backend
│   ├── src/
│   │   ├── auth/           # Xác thực
│   │   ├── users/          # Quản lý người dùng
│   │   ├── documents/      # Quản lý tài liệu
│   │   ├── folders/        # Quản lý thư mục
│   │   ├── shares/         # Chia sẻ tài liệu
│   │   ├── collaboration/  # Cộng tác real-time
│   │   ├── comments/       # Bình luận
│   │   ├── versions/       # Lịch sử phiên bản
│   │   ├── export/         # Xuất file
│   │   └── common/         # Guards, decorators
│   └── test/
└── frontend/                # React Frontend
    ├── src/
    │   ├── components/     # UI Components
    │   ├── pages/          # Pages
    │   ├── hooks/          # Custom hooks
    │   ├── services/       # API services
    │   ├── store/          # Zustand stores
    │   ├── types/          # TypeScript types
    │   └── utils/          # Utilities
    └── public/
```

## 📄 Tài Liệu Báo Cáo Đồ Án

- [Phần mở đầu & Mục lục tổng thể](docs/00-mo-dau-va-muc-luc.md)
- [Chương 1: Tổng quan đề tài](docs/01-tong-quan-de-tai.md)
- [Chương 2: Cơ sở lý thuyết và công nghệ sử dụng](docs/02-co-so-ly-thuyet.md)
- [Chương 3: Phân tích và đặc tả yêu cầu](docs/03-phan-tich-dac-ta.md)
- [Chương 4: Thiết kế hệ thống](docs/04-thiet-ke-he-thong.md)
- [Chương 5: Cài đặt và kết quả đạt được](docs/05-cai-dat-trien-khai.md)
- [Chương 6: Kết luận, hướng phát triển & Tài liệu tham khảo](docs/06-ket-luan-huong-phat-trien.md)

## 👥 Tác Giả

- Sinh viên - Đồ án chuyên ngành

## 📝 License

MIT

