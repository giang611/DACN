# Google Docs - Ứng Dụng Soạn Thảo Văn Bản Trực Tuyến

> Ứng dụng soạn thảo văn bản trực tuyến được xây dựng bằng NestJS + React

## 🚀 Tính Năng

- ✅ Soạn thảo văn bản rich-text (TipTap Editor)
- ✅ Cộng tác real-time (WebSocket + Yjs CRDT)
- ✅ Quản lý tài liệu và thư mục
- ✅ Chia sẻ tài liệu (quyền xem/sửa)
- ✅ Bình luận (Comments)
- ✅ Xuất PDF
- ✅ Xác thực JWT
- ✅ Giao diện giống Google Docs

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
- API Docs: http://localhost:3000/api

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

## 📄 Tài Liệu

- [Phân tích & Đặc tả yêu cầu](docs/01-phan-tich-dac-ta.md)
- [Thiết kế hệ thống](docs/02-thiet-ke.md)
- [Cài đặt](docs/03-cai-dat.md)
- [Kiểm thử](docs/04-kiem-thu.md)

## 👥 Tác Giả

- Sinh viên - Đồ án chuyên ngành

## 📝 License

MIT

