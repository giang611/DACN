# THIẾT KẾ HỆ THỐNG

## Dự án: Google Docs - Ứng dụng soạn thảo tài liệu trực tuyến

---

## 1. Kiến trúc tổng quan

### 1.1. Mô hình kiến trúc

Hệ thống Google Docs được thiết kế theo kiến trúc **Client-Server** với mô hình **3 tầng (3-tier architecture)**:

- **Tầng trình diễn (Presentation Layer)**: React SPA chạy trên trình duyệt
- **Tầng logic nghiệp vụ (Business Logic Layer)**: NestJS REST API + WebSocket Server
- **Tầng dữ liệu (Data Layer)**: PostgreSQL Database

```mermaid
flowchart TD
    subgraph Client["Tầng Trình Diễn (Client)"]
        Browser["Trình duyệt Web"]
        React["React App"]
        TipTap["TipTap Editor"]
        WSClient["WebSocket Client"]
    end

    subgraph Server["Tầng Logic Nghiệp Vụ (Server)"]
        NestJS["NestJS Application"]
        REST["REST API Controllers"]
        WSGateway["WebSocket Gateway"]
        AuthMod["Auth Module"]
        DocMod["Document Module"]
        FolderMod["Folder Module"]
        ShareMod["Share Module"]
        CommentMod["Comment Module"]
        ExportMod["Export Module"]
        CollabMod["Collaboration Module"]
    end

    subgraph Data["Tầng Dữ Liệu"]
        PG["PostgreSQL Database"]
    end

    Browser --> React
    React --> TipTap
    React -->|HTTP/REST| REST
    TipTap -->|WebSocket| WSClient
    WSClient --> WSGateway
    REST --> AuthMod
    REST --> DocMod
    REST --> FolderMod
    REST --> ShareMod
    REST --> CommentMod
    REST --> ExportMod
    WSGateway --> CollabMod
    AuthMod --> PG
    DocMod --> PG
    FolderMod --> PG
    ShareMod --> PG
    CommentMod --> PG
```

### 1.2. Công nghệ sử dụng

| Thành phần | Công nghệ | Phiên bản | Mục đích |
|------------|-----------|-----------|----------|
| Frontend Framework | React | 19.x | Xây dựng giao diện SPA |
| Build Tool | Vite | 6.x | Đóng gói và phát triển frontend |
| State Management | Zustand | 5.x | Quản lý trạng thái ứng dụng |
| Rich Text Editor | TipTap | 3.x | Soạn thảo văn bản rich-text |
| Routing | React Router | 7.x | Điều hướng SPA |
| HTTP Client | Axios | 1.x | Gọi REST API |
| Backend Framework | NestJS | 10.x | Xây dựng REST API + WebSocket |
| ORM | TypeORM | 0.3.x | Tương tác cơ sở dữ liệu |
| Database | PostgreSQL | 14+ | Lưu trữ dữ liệu |
| Authentication | Passport + JWT | - | Xác thực người dùng |
| WebSocket | Socket.IO | 4.x | Giao tiếp real-time |
| CRDT | Yjs | 13.x | Giải quyết xung đột cộng tác |
| PDF Generation | PDFKit | 0.13.x | Xuất tài liệu PDF |
| Icons | Lucide React | - | Biểu tượng giao diện |

---

## 2. Thiết kế cơ sở dữ liệu

### 2.1. Sơ đồ ERD

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar email UK
        varchar password
        varchar fullName
        varchar avatarUrl
        timestamp createdAt
        timestamp updatedAt
    }

    DOCUMENTS {
        uuid id PK
        varchar title
        text content
        uuid ownerId FK
        uuid folderId FK
        boolean isDeleted
        timestamp createdAt
        timestamp updatedAt
    }

    FOLDERS {
        uuid id PK
        varchar name
        uuid ownerId FK
        uuid parentId FK
        timestamp createdAt
        timestamp updatedAt
    }

    DOCUMENT_SHARES {
        uuid id PK
        uuid documentId FK
        uuid sharedWithId FK
        uuid sharedById FK
        enum permission
        timestamp createdAt
    }

    COMMENTS {
        uuid id PK
        text content
        uuid documentId FK
        uuid authorId FK
        boolean resolved
        timestamp createdAt
        timestamp updatedAt
    }

    USERS ||--o{ DOCUMENTS : "owns"
    USERS ||--o{ FOLDERS : "owns"
    USERS ||--o{ DOCUMENT_SHARES : "shared with"
    USERS ||--o{ DOCUMENT_SHARES : "shared by"
    USERS ||--o{ COMMENTS : "authors"
    DOCUMENTS ||--o{ DOCUMENT_SHARES : "has shares"
    DOCUMENTS ||--o{ COMMENTS : "has comments"
    FOLDERS ||--o{ DOCUMENTS : "contains"
    FOLDERS ||--o{ FOLDERS : "parent of"
```

### 2.2. Chi tiết các bảng

#### Bảng `users`

| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|-----|--------------|-----------|-------|
| id | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Mã định danh người dùng |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Địa chỉ email |
| password | VARCHAR(255) | NOT NULL | Mật khẩu đã hash (bcrypt) |
| fullName | VARCHAR(255) | NOT NULL | Họ và tên |
| avatarUrl | VARCHAR(500) | NULLABLE | URL ảnh đại diện |
| createdAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo |
| updatedAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật |

#### Bảng `documents`

| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|-----|--------------|-----------|-------|
| id | UUID | PRIMARY KEY | Mã định danh tài liệu |
| title | VARCHAR(255) | NOT NULL, DEFAULT 'Untitled Document' | Tiêu đề tài liệu |
| content | TEXT | NULLABLE | Nội dung HTML |
| ownerId | UUID | FOREIGN KEY → users(id), NOT NULL | Chủ sở hữu |
| folderId | UUID | FOREIGN KEY → folders(id), NULLABLE | Thư mục chứa |
| isDeleted | BOOLEAN | DEFAULT FALSE | Trạng thái xóa mềm |
| createdAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo |
| updatedAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật |

#### Bảng `folders`

| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|-----|--------------|-----------|-------|
| id | UUID | PRIMARY KEY | Mã định danh thư mục |
| name | VARCHAR(255) | NOT NULL | Tên thư mục |
| ownerId | UUID | FOREIGN KEY → users(id), NOT NULL | Chủ sở hữu |
| parentId | UUID | FOREIGN KEY → folders(id), NULLABLE | Thư mục cha (tự tham chiếu) |
| createdAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo |
| updatedAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật |

#### Bảng `document_shares`

| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|-----|--------------|-----------|-------|
| id | UUID | PRIMARY KEY | Mã định danh chia sẻ |
| documentId | UUID | FOREIGN KEY → documents(id), NOT NULL | Tài liệu được chia sẻ |
| sharedWithId | UUID | FOREIGN KEY → users(id), NOT NULL | Người được chia sẻ |
| sharedById | UUID | FOREIGN KEY → users(id), NOT NULL | Người chia sẻ |
| permission | ENUM('viewer', 'editor') | NOT NULL | Quyền truy cập |
| createdAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm chia sẻ |

#### Bảng `comments`

| Cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|-----|--------------|-----------|-------|
| id | UUID | PRIMARY KEY | Mã định danh bình luận |
| content | TEXT | NOT NULL | Nội dung bình luận |
| documentId | UUID | FOREIGN KEY → documents(id), NOT NULL | Tài liệu được bình luận |
| authorId | UUID | FOREIGN KEY → users(id), NOT NULL | Tác giả bình luận |
| resolved | BOOLEAN | DEFAULT FALSE | Trạng thái đã giải quyết |
| createdAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm tạo |
| updatedAt | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Thời điểm cập nhật |

---

## 3. Thiết kế API

### 3.1. RESTful API Endpoints

#### Authentication

| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| POST | /api/auth/register | Đăng ký tài khoản mới | ❌ |
| POST | /api/auth/login | Đăng nhập | ❌ |
| GET | /api/auth/profile | Lấy thông tin người dùng hiện tại | ✅ |

#### Documents

| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| GET | /api/documents | Lấy danh sách tài liệu | ✅ |
| POST | /api/documents | Tạo tài liệu mới | ✅ |
| GET | /api/documents/:id | Lấy chi tiết tài liệu | ✅ |
| PUT | /api/documents/:id | Cập nhật tài liệu | ✅ |
| DELETE | /api/documents/:id | Xóa tài liệu (soft delete) | ✅ |

#### Folders

| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| GET | /api/folders | Lấy danh sách thư mục | ✅ |
| POST | /api/folders | Tạo thư mục mới | ✅ |
| PUT | /api/folders/:id | Cập nhật thư mục | ✅ |
| DELETE | /api/folders/:id | Xóa thư mục | ✅ |

#### Sharing

| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| POST | /api/shares | Chia sẻ tài liệu | ✅ |
| GET | /api/shares/:documentId | Lấy danh sách chia sẻ | ✅ |
| DELETE | /api/shares/:id | Xóa chia sẻ | ✅ |

#### Comments

| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| GET | /api/comments?documentId=xxx | Lấy bình luận | ✅ |
| POST | /api/comments | Tạo bình luận | ✅ |
| PUT | /api/comments/:id | Cập nhật bình luận | ✅ |
| DELETE | /api/comments/:id | Xóa bình luận | ✅ |

#### Export

| Method | URL | Mô tả | Auth |
|--------|-----|-------|------|
| GET | /api/export/:documentId/pdf | Xuất tài liệu PDF | ✅ |

### 3.2. WebSocket Events

| Event | Hướng | Payload | Mô tả |
|-------|-------|---------|-------|
| joinDocument | Client → Server | `{ documentId: string }` | Tham gia phòng chỉnh sửa |
| leaveDocument | Client → Server | `{ documentId: string }` | Rời phòng chỉnh sửa |
| docUpdate | Bidirectional | `{ documentId: string, update: Uint8Array }` | Cập nhật Yjs CRDT |
| cursorUpdate | Bidirectional | `{ documentId: string, cursor: object }` | Cập nhật vị trí cursor |
| userJoined | Server → Client | `{ user: User }` | Thông báo user mới tham gia |
| userLeft | Server → Client | `{ userId: string }` | Thông báo user rời khỏi |

---

## 4. Thiết kế giao diện

### 4.1. Navigation Flow

```mermaid
flowchart TD
    Start["Mở ứng dụng"] --> AuthCheck{"Đã đăng nhập?"}
    AuthCheck -->|Chưa| Login["Trang Đăng nhập"]
    AuthCheck -->|Rồi| Dashboard["Trang Dashboard"]

    Login -->|"Chưa có tài khoản"| Register["Trang Đăng ký"]
    Register -->|"Đăng ký thành công"| Dashboard
    Login -->|"Đăng nhập thành công"| Dashboard

    Dashboard -->|"Click tài liệu"| Editor["Trang Editor"]
    Dashboard -->|"Tạo mới"| Editor
    Dashboard -->|"Đăng xuất"| Login

    Editor -->|"Quay lại"| Dashboard
    Editor -->|"Chia sẻ"| ShareDialog["Dialog Chia sẻ"]
    Editor -->|"Bình luận"| Comments["Sidebar Bình luận"]
    Editor -->|"Xuất PDF"| Export["Download PDF"]
```

### 4.2. Mô tả giao diện

#### Trang Đăng nhập / Đăng ký
- Thiết kế tối giản, chuyên nghiệp
- Form đăng nhập: email + password
- Form đăng ký: họ tên + email + password + xác nhận password
- Logo Google Docs với icon document
- Nền gradient xanh-tím

#### Trang Dashboard
- **Thanh điều hướng trên cùng**: Logo, thanh tìm kiếm, avatar người dùng, nút đăng xuất
- **Sidebar trái**: Cây thư mục (folder tree) với khả năng mở rộng/thu gọn
- **Vùng chính**: Lưới (grid) hiển thị các tài liệu dạng thẻ (card)
- **Nút FAB**: Nút tạo tài liệu mới ở góc dưới bên phải
- **Context menu**: Click chuột phải trên document card → Đổi tên, Chia sẻ, Xóa

#### Trang Editor
- **Thanh trên cùng**: Nút quay lại, tiêu đề tài liệu (click để sửa), trạng thái lưu, nút chia sẻ, nút xuất PDF
- **Toolbar định dạng**: Kiểu chữ, in đậm, in nghiêng, gạch chân, màu chữ, căn lề, danh sách, bảng, hình ảnh, link, undo/redo
- **Vùng soạn thảo**: Khung giấy trắng A4 với nội dung rich-text
- **Sidebar bình luận**: Bên phải, toggle hiển thị, thêm/xóa/giải quyết bình luận

---

## 5. Thiết kế module Backend

```mermaid
classDiagram
    class AppModule {
        +imports: Module[]
    }

    class AuthModule {
        +AuthController
        +AuthService
        +JwtStrategy
    }

    class UsersModule {
        +UsersService
        +User Entity
    }

    class DocumentsModule {
        +DocumentsController
        +DocumentsService
        +Document Entity
    }

    class FoldersModule {
        +FoldersController
        +FoldersService
        +Folder Entity
    }

    class SharesModule {
        +SharesController
        +SharesService
        +DocumentShare Entity
    }

    class CommentsModule {
        +CommentsController
        +CommentsService
        +Comment Entity
    }

    class CollaborationModule {
        +CollaborationGateway
        +CollaborationService
    }

    class ExportModule {
        +ExportController
        +ExportService
    }

    AppModule --> AuthModule
    AppModule --> UsersModule
    AppModule --> DocumentsModule
    AppModule --> FoldersModule
    AppModule --> SharesModule
    AppModule --> CommentsModule
    AppModule --> CollaborationModule
    AppModule --> ExportModule
    AuthModule --> UsersModule
```

---

## 6. Thiết kế Real-time Collaboration

### 6.1. Cơ chế CRDT (Yjs)

Hệ thống sử dụng **Yjs** — một thư viện CRDT (Conflict-free Replicated Data Type) để đồng bộ dữ liệu giữa nhiều client. CRDT đảm bảo rằng:

- Các thao tác chỉnh sửa đồng thời từ nhiều người dùng không gây xung đột
- Mỗi client duy trì bản sao riêng và tự động hợp nhất (merge) với các bản sao khác
- Không cần server trung tâm để giải quyết xung đột

### 6.2. Luồng cộng tác

```mermaid
sequenceDiagram
    participant UserA as Người dùng A
    participant Server as WebSocket Server
    participant UserB as Người dùng B

    UserA->>Server: joinDocument(docId)
    Server->>UserA: documentState(currentState)
    UserB->>Server: joinDocument(docId)
    Server->>UserB: documentState(currentState)
    Server->>UserA: userJoined(UserB)

    UserA->>Server: docUpdate(yjsUpdate)
    Server->>UserB: docUpdate(yjsUpdate)

    UserB->>Server: docUpdate(yjsUpdate)
    Server->>UserA: docUpdate(yjsUpdate)

    UserA->>Server: cursorUpdate(position)
    Server->>UserB: cursorUpdate(UserA, position)

    UserA->>Server: leaveDocument(docId)
    Server->>UserB: userLeft(UserA)
```

---

## 7. Thiết kế bảo mật

### 7.1. Xác thực JWT

```mermaid
sequenceDiagram
    participant Client
    participant Server
    participant DB

    Client->>Server: POST /auth/login (email, password)
    Server->>DB: Tìm user theo email
    DB->>Server: User data
    Server->>Server: Verify password (bcrypt.compare)
    Server->>Server: Tạo JWT token (sign)
    Server->>Client: { user, token }

    Client->>Client: Lưu token vào localStorage

    Client->>Server: GET /api/documents (Authorization: Bearer token)
    Server->>Server: Verify JWT token (JwtAuthGuard)
    Server->>DB: Query documents
    DB->>Server: Documents data
    Server->>Client: Documents[]
```

### 7.2. Mô hình phân quyền

| Vai trò | Xem tài liệu | Chỉnh sửa | Chia sẻ | Xóa | Quản lý bình luận |
|---------|:------------:|:----------:|:-------:|:---:|:-----------------:|
| Owner | ✅ | ✅ | ✅ | ✅ | ✅ |
| Editor | ✅ | ✅ | ❌ | ❌ | ✅ (của mình) |
| Viewer | ✅ | ❌ | ❌ | ❌ | ✅ (của mình) |

### 7.3. Các biện pháp bảo mật

1. **Mã hóa mật khẩu**: Sử dụng bcrypt với salt rounds = 10
2. **JWT Token**: Access token với thời hạn hợp lý
3. **Validation**: class-validator kiểm tra dữ liệu đầu vào
4. **CORS**: Chỉ cho phép origin từ frontend
5. **SQL Injection Prevention**: TypeORM parameterized queries
6. **XSS Prevention**: Sanitize HTML content trước khi lưu

