# CHƯƠNG 4: THIẾT KẾ HỆ THỐNG

---

## 4.1. Kiến trúc tổng thể hệ thống

### 4.1.1. Mô hình kiến trúc 3 tầng (3-Tier Architecture)

Hệ thống **Google Docs** được thiết kế theo mô hình **Client–Server 3 tầng**, kết hợp song song hai kênh giao tiếp: **RESTful API (HTTP)** cho các nghiệp vụ quản lý CRUD/xuất tệp và **WebSocket (Socket.IO)** cho luồng đồng bộ văn bản CRDT thời gian thực.

```mermaid
flowchart TD
    subgraph Client["Tầng Trình Diễn (Frontend - React 19 SPA)"]
        UI["Pages & UI Components\n(Dashboard, Editor, Share, Sidebars)"]
        TipTap["TipTap Editor + Y.Doc\n(ProseMirror & Yjs Client)"]
        Store["Zustand Stores\n(authStore, documentStore)"]
        AxiosClient["Axios HTTP Client"]
        SocketClient["Socket.IO Client"]
    end

    subgraph Server["Tầng Logic Nghiệp Vụ (Backend - NestJS)"]
        Guards["JwtAuthGuard & WsJwtAuth\n+ ValidationPipe"]
        REST["REST Controllers"]
        WSGateway["CollaborationGateway\n(Socket.IO Rooms + In-memory Y.Doc)"]

        AuthMod["Auth & Users Module"]
        DocMod["Documents & Folders Module"]
        ShareMod["Shares Module"]
        CommentMod["Comments Module"]
        VersionMod["Versions Module\n(Snapshot + Unified Diff)"]
        ExportMod["Export Module\n(PDFKit Unicode)"]
    end

    subgraph Data["Tầng Lưu Trữ Dữ Liệu (Data Layer)"]
        PG[("PostgreSQL Database\n(TypeORM Entities)")]
    end

    UI --> Store
    UI --> TipTap
    Store -->|REST / JSON| AxiosClient
    TipTap -->|Binary CRDT Updates| SocketClient

    AxiosClient -->|HTTP + Bearer JWT| Guards
    SocketClient -->|WebSocket + Handshake JWT| WSGateway
    Guards --> REST

    REST --> AuthMod
    REST --> DocMod
    REST --> ShareMod
    REST --> CommentMod
    REST --> VersionMod
    REST --> ExportMod
    WSGateway --> DocMod

    AuthMod --> PG
    DocMod --> PG
    ShareMod --> PG
    CommentMod --> PG
    VersionMod --> PG
    ExportMod --> PG
```

### 4.1.2. Tổng hợp công nghệ và phiên bản áp dụng

| Tầng | Thành phần | Công nghệ sử dụng | Phiên bản | Vai trò chính |
|------|------------|-------------------|-----------|---------------|
| **Frontend** | UI Framework | React + TypeScript | 19.x / 7.x | Xây dựng giao diện SPA an toàn kiểu dữ liệu |
| **Frontend** | Build Tool | Vite | 8.x | Máy chủ dev tốc độ cao & đóng gói tối ưu |
| **Frontend** | Rich-Text Editor | TipTap (`@tiptap/react`) | 3.x | Trình soạn thảo văn bản dựa trên ProseMirror |
| **Frontend** | State & Routing | Zustand / React Router | 5.x / 7.x | Quản lý trạng thái toàn cục & điều hướng trang |
| **Shared** | CRDT Engine | Yjs | 13.x | Đồng bộ văn bản cộng tác không xung đột |
| **Shared** | Real-time Transport | Socket.IO / Client | 4.x | Truyền thông song công theo phòng tài liệu |
| **Backend** | Server Framework | NestJS | 10.x | Kiến trúc module REST API & WebSocket Gateway |
| **Backend** | ORM & Database | TypeORM + PostgreSQL | 0.3.x / 14+ | Lưu trữ dữ liệu quan hệ & JSONB phiên bản |
| **Backend** | Security | Passport-JWT + bcrypt | 4.x / 5.x | Xác thực mã thông báo & băm mật khẩu |
| **Backend** | Versioning & Export | `diff` + `pdfkit` | 9.x / 0.13.x | Sinh bản vá Unified Diff & xuất PDF khổ A4 |

### 4.1.3. Sơ đồ kiến trúc Module phía Backend

```mermaid
classDiagram
    class AppModule {
        +ConfigModule
        +TypeOrmModule
    }
    class AuthModule {
        +AuthController
        +AuthService
        +JwtStrategy
    }
    class UsersModule {
        +UsersService
        +User
    }
    class DocumentsModule {
        +DocumentsController
        +DocumentsService
        +Document
    }
    class FoldersModule {
        +FoldersController
        +FoldersService
        +Folder
    }
    class SharesModule {
        +SharesController
        +SharesService
        +DocumentShare
    }
    class CollaborationModule {
        +CollaborationGateway
        +CollaborationService
    }
    class CommentsModule {
        +CommentsController
        +CommentsService
        +Comment
    }
    class VersionsModule {
        +VersionsController
        +VersionsService
        +DocumentVersion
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
    AppModule --> CollaborationModule
    AppModule --> CommentsModule
    AppModule --> VersionsModule
    AppModule --> ExportModule
    AuthModule --> UsersModule
    DocumentsModule --> VersionsModule
    CollaborationModule --> DocumentsModule
```

---

## 4.2. Thiết kế cơ sở dữ liệu

### 4.2.1. Sơ đồ thực thể liên kết (ERD)

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar email UK
        varchar password
        varchar full_name
        text avatar_url
        timestamp created_at
        timestamp updated_at
    }

    FOLDERS {
        uuid id PK
        varchar name
        uuid owner_id FK
        uuid parent_id FK
        timestamp created_at
        timestamp updated_at
    }

    DOCUMENTS {
        uuid id PK
        varchar title
        text content
        uuid owner_id FK
        uuid folder_id FK
        boolean is_deleted
        timestamp created_at
        timestamp updated_at
    }

    DOCUMENT_SHARES {
        uuid id PK
        uuid document_id FK
        uuid shared_with_id FK
        uuid shared_by_id FK
        enum permission
        timestamp created_at
    }

    COMMENTS {
        uuid id PK
        text content
        uuid document_id FK
        uuid author_id FK
        boolean resolved
        timestamp created_at
        timestamp updated_at
    }

    DOCUMENT_VERSIONS {
        uuid id PK
        uuid document_id FK
        uuid author_id FK
        int version_number
        enum type
        text content
        jsonb diff
        varchar name
        varchar session_id
        varchar summary
        timestamp created_at
    }

    USERS ||--o{ DOCUMENTS : "owns (owner_id)"
    USERS ||--o{ FOLDERS : "owns (owner_id)"
    USERS ||--o{ DOCUMENT_SHARES : "receives (shared_with_id)"
    USERS ||--o{ DOCUMENT_SHARES : "grants (shared_by_id)"
    USERS ||--o{ COMMENTS : "writes (author_id)"
    USERS ||--o{ DOCUMENT_VERSIONS : "authors (author_id)"
    FOLDERS ||--o{ FOLDERS : "parent of (parent_id)"
    FOLDERS ||--o{ DOCUMENTS : "contains (folder_id)"
    DOCUMENTS ||--o{ DOCUMENT_SHARES : "shared via"
    DOCUMENTS ||--o{ COMMENTS : "has"
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : "tracks"
```

---

### 4.2.2. Đặc tả chi tiết các bảng dữ liệu

#### 1) Bảng `users` (Người dùng)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---------|--------------|-----------|-------|
| `id` | `UUID` | `PRIMARY KEY`, tự sinh UUID v4 | Mã định danh duy nhất của người dùng |
| `email` | `VARCHAR(255)` | `UNIQUE, NOT NULL` | Địa chỉ email đăng nhập (đã chuẩn hóa chữ thường) |
| `password` | `VARCHAR(255)` | `NOT NULL` | Chuỗi mật khẩu đã băm bằng `bcrypt` |
| `full_name` | `VARCHAR(255)` | `NOT NULL` | Họ và tên hiển thị |
| `avatar_url` | `TEXT` | `NULLABLE` | Đường dẫn hoặc chuỗi dữ liệu ảnh đại diện |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm đăng ký tài khoản |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm cập nhật hồ sơ gần nhất |

#### 2) Bảng `folders` (Thư mục phân cấp)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---------|--------------|-----------|-------|
| `id` | `UUID` | `PRIMARY KEY` | Mã định danh thư mục |
| `name` | `VARCHAR(255)` | `NOT NULL` | Tên thư mục |
| `owner_id` | `UUID` | `FK → users(id), NOT NULL` | Chủ sở hữu thư mục |
| `parent_id` | `UUID` | `FK → folders(id), NULLABLE, ON DELETE CASCADE` | Thư mục cha (`NULL` nếu nằm ở cấp gốc) |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm tạo |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm đổi tên/cập nhật |

#### 3) Bảng `documents` (Tài liệu)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---------|--------------|-----------|-------|
| `id` | `UUID` | `PRIMARY KEY` | Mã định danh tài liệu |
| `title` | `VARCHAR(255)` | `NOT NULL` | Tiêu đề tài liệu |
| `content` | `TEXT` | `NULLABLE` | Nội dung tài liệu định dạng HTML từ TipTap |
| `owner_id` | `UUID` | `FK → users(id), NOT NULL` | Chủ sở hữu tạo tài liệu |
| `folder_id` | `UUID` | `FK → folders(id), NULLABLE, ON DELETE SET NULL` | Thư mục chứa tài liệu (nếu xóa thư mục thì tài liệu về cấp gốc) |
| `is_deleted` | `BOOLEAN` | `DEFAULT FALSE` | Cờ đánh dấu xóa mềm |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm khởi tạo |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm lưu chỉnh sửa gần nhất |

#### 4) Bảng `document_shares` (Phân quyền chia sẻ)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---------|--------------|-----------|-------|
| `id` | `UUID` | `PRIMARY KEY` | Mã định danh lượt chia sẻ |
| `document_id` | `UUID` | `FK → documents(id), ON DELETE CASCADE` | Tài liệu được chia sẻ |
| `shared_with_id` | `UUID` | `FK → users(id), NOT NULL` | Người dùng nhận quyền truy cập |
| `shared_by_id` | `UUID` | `FK → users(id), NOT NULL` | Chủ sở hữu thực hiện cấp quyền |
| `permission` | `ENUM('viewer', 'editor')` | `DEFAULT 'viewer'` | Mức quyền được cấp |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm chia sẻ |

#### 5) Bảng `comments` (Bình luận tài liệu)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---------|--------------|-----------|-------|
| `id` | `UUID` | `PRIMARY KEY` | Mã định danh bình luận |
| `content` | `TEXT` | `NOT NULL` | Nội dung văn bản bình luận |
| `document_id` | `UUID` | `FK → documents(id), ON DELETE CASCADE` | Tài liệu chứa bình luận |
| `author_id` | `UUID` | `FK → users(id), NOT NULL` | Người viết bình luận |
| `resolved` | `BOOLEAN` | `DEFAULT FALSE` | Trạng thái đã giải quyết xong góp ý hay chưa |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm gửi bình luận |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm chỉnh sửa/cập nhật trạng thái |

#### 6) Bảng `document_versions` (Lịch sử phiên bản lai)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả |
|---------|--------------|-----------|-------|
| `id` | `UUID` | `PRIMARY KEY` | Mã định danh phiên bản |
| `document_id` | `UUID` | `FK → documents(id), ON DELETE CASCADE` | Tài liệu được ghi lịch sử |
| `author_id` | `UUID` | `FK → users(id), NOT NULL` | Người thực hiện đợt chỉnh sửa |
| `version_number` | `INTEGER` | `NOT NULL` | Số thứ tự phiên bản tăng dần (`1, 2, 3...`) |
| `type` | `ENUM('snapshot', 'delta')` | `DEFAULT 'delta'` | Kiểu lưu trữ: bản đầy đủ hay bản chênh lệch |
| `content` | `TEXT` | `NULLABLE` | Nội dung HTML đầy đủ (chỉ lưu khi `type = 'snapshot'`) |
| `diff` | `JSONB` | `NULLABLE` | Cấu trúc `{ patch, addedWords, removedWords, patchBytes, fullBytes }` |
| `name` | `VARCHAR(120)` | `NULLABLE` | Nhãn tên người dùng đặt cho mốc phiên bản |
| `session_id` | `VARCHAR(64)` | `NULLABLE` | Mã phiên mở trang để gộp các lần lưu sát nhau |
| `summary` | `VARCHAR(255)` | `NULLABLE` | Tóm tắt tự động (ví dụ: `"+18 từ, -4 từ"`) |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Thời điểm ghi nhận phiên bản |

---

## 4.3. Thiết kế RESTful API và sự kiện WebSocket

### 4.3.1. Danh sách RESTful API Endpoints

#### Nhóm 1: Xác thực & Hồ sơ cá nhân (`/api/auth`)
| Phương thức | Đường dẫn URL | Mô tả chức năng | Yêu cầu JWT |
|-------------|---------------|-----------------|-------------|
| `POST` | `/api/auth/register` | Đăng ký tài khoản người dùng mới | ❌ |
| `POST` | `/api/auth/login` | Đăng nhập và nhận JWT Access Token | ❌ |
| `GET` | `/api/auth/profile` | Lấy thông tin hồ sơ người dùng đang đăng nhập | ✅ |
| `PUT` | `/api/auth/profile` | Cập nhật họ tên và ảnh đại diện | ✅ |
| `POST` | `/api/auth/change-password` | Đổi mật khẩu tài khoản | ✅ |

#### Nhóm 2: Quản lý tài liệu (`/api/documents`)
| Phương thức | Đường dẫn URL | Mô tả chức năng | Yêu cầu JWT |
|-------------|---------------|-----------------|-------------|
| `GET` | `/api/documents` | Lấy danh sách tài liệu (hỗ trợ lọc `folderId`, `search`, bao gồm cả tài liệu được chia sẻ) | ✅ |
| `POST` | `/api/documents` | Tạo tài liệu mới | ✅ |
| `GET` | `/api/documents/:id` | Lấy chi tiết nội dung và quyền trên tài liệu | ✅ |
| `PUT` | `/api/documents/:id` | Cập nhật tiêu đề/nội dung tài liệu & tự động ghi nhận phiên bản | ✅ |
| `DELETE` | `/api/documents/:id` | Xóa mềm tài liệu (`is_deleted = true`) | ✅ |

#### Nhóm 3: Quản lý thư mục (`/api/folders`)
| Phương thức | Đường dẫn URL | Mô tả chức năng | Yêu cầu JWT |
|-------------|---------------|-----------------|-------------|
| `GET` | `/api/folders` | Lấy toàn bộ cây thư mục của người dùng | ✅ |
| `POST` | `/api/folders` | Tạo thư mục gốc hoặc thư mục con (`parentId`) | ✅ |
| `GET` | `/api/folders/:id` | Xem thông tin chi tiết một thư mục | ✅ |
| `GET` | `/api/folders/:id/children` | Lấy danh sách các thư mục con trực tiếp | ✅ |
| `PUT` | `/api/folders/:id` | Đổi tên hoặc di chuyển thư mục | ✅ |
| `DELETE` | `/api/folders/:id` | Xóa thư mục | ✅ |

#### Nhóm 4: Chia sẻ, Bình luận, Phiên bản & Xuất PDF
| Phân hệ | Phương thức | Đường dẫn URL | Mô tả chức năng | Yêu cầu JWT |
|---------|-------------|---------------|-----------------|-------------|
| **Shares** | `POST` | `/api/shares` | Chia sẻ tài liệu qua email (`viewer` / `editor`) | ✅ |
| **Shares** | `GET` | `/api/shares/:documentId` | Lấy danh sách người đang được chia sẻ tài liệu | ✅ |
| **Shares** | `DELETE` | `/api/shares/:id` | Thu hồi quyền chia sẻ | ✅ |
| **Comments** | `GET` | `/api/comments?documentId=...` | Lấy danh sách bình luận của tài liệu | ✅ |
| **Comments** | `POST` | `/api/comments` | Thêm bình luận mới | ✅ |
| **Comments** | `PUT` | `/api/comments/:id` | Sửa nội dung hoặc đánh dấu `resolved` | ✅ |
| **Comments** | `DELETE` | `/api/comments/:id` | Xóa bình luận | ✅ |
| **Versions** | `GET` | `/api/documents/:documentId/versions` | Lấy danh sách lịch sử phiên bản | ✅ |
| **Versions** | `GET` | `/api/documents/:documentId/versions/:versionId` | Tái tạo và xem nội dung một phiên bản | ✅ |
| **Versions** | `PATCH` | `/api/documents/:documentId/versions/:versionId/name` | Đặt/đổi tên phiên bản | ✅ |
| **Versions** | `POST` | `/api/documents/:documentId/versions/:versionId/restore` | Khôi phục tài liệu về phiên bản đã chọn | ✅ |
| **Export** | `GET` | `/api/export/:documentId/pdf` | Kết xuất và tải về tệp PDF khổ A4 | ✅ |

---

### 4.3.2. Đặc tả các sự kiện WebSocket (Socket.IO)

| Tên sự kiện | Chiều truyền | Cấu trúc Payload chính | Mô tả chức năng |
|-------------|--------------|------------------------|-----------------|
| `joinDocument` | Client → Server | `{ documentId, clientState?: number[] }` | Xin gia nhập phòng soạn thảo và gửi kèm dữ liệu Yjs sửa lúc ngoại tuyến (nếu có) |
| `documentState` | Server → Client | `{ documentId, content, yjsState, users }` | Trả về trạng thái nhị phân Yjs hiện tại của phòng và danh sách người đang online |
| `yjsUpdate` | Hai chiều | `{ documentId, update: number[], userId }` | Truyền mảng byte cập nhật CRDT (`Uint8Array`) khi có thao tác chỉnh sửa |
| `awarenessUpdate` | Hai chiều | `{ documentId, update: number[] }` | Đồng bộ trạng thái nhận diện con trỏ và vùng bôi đen giữa các người dùng |
| `docUpdate` | Hai chiều | `{ documentId, content, title }` | Kênh dự phòng đồng bộ nhanh thay đổi tiêu đề/nội dung |
| `cursorUpdate` | Hai chiều | `{ documentId, cursor, userId }` | Phát thông tin tọa độ con trỏ cộng tác viên |
| `userJoined` | Server → Client | `{ userId, email, fullName, users }` | Thông báo cho cả phòng khi có cộng tác viên mới mở tài liệu |
| `leaveDocument` | Client → Server | `{ documentId }` | Thông báo rời khỏi phòng tài liệu khi chuyển trang |
| `userLeft` | Server → Client | `{ userId, users }` | Cập nhật lại danh sách online khi một thành viên thoát hoặc rớt kết nối |
| `error` | Server → Client | `{ message: string }` | Báo lỗi từ chối truy cập phòng nếu không đủ quyền |

---

## 4.4. Thiết kế cơ chế cộng tác CRDT và lịch sử phiên bản lai

### 4.4.1. Luồng đồng bộ Yjs CRDT thời gian thực

```mermaid
sequenceDiagram
    participant ClientA as Client A (TipTap + Y.Doc)
    participant Gateway as CollaborationGateway (NestJS)
    participant ClientB as Client B (TipTap + Y.Doc)
    participant DB as PostgreSQL

    ClientA->>Gateway: Connect Socket.IO (handshake JWT)
    Gateway->>Gateway: jwtService.verify(token)
    ClientA->>Gateway: emit("joinDocument", { documentId, clientState })
    Gateway->>DB: documentsService.findOne(documentId, userA)
    DB-->>Gateway: Quyền hợp lệ + HTML Content
    Gateway-->>ClientA: emit("documentState", { content, yjsState, users })

    ClientB->>Gateway: emit("joinDocument", { documentId })
    Gateway-->>ClientB: emit("documentState", { content, yjsState, users })
    Gateway-->>ClientA: emit("userJoined", { userB, users })

    Note over ClientA,ClientB: Hai người dùng gõ đồng thời trên cùng đoạn văn
    ClientA->>Gateway: emit("yjsUpdate", { documentId, updateA })
    ClientB->>Gateway: emit("yjsUpdate", { documentId, updateB })
    Gateway->>Gateway: Y.applyUpdate(roomDoc, updateA & updateB)
    Gateway-->>ClientB: emit("yjsUpdate", { updateA })
    Gateway-->>ClientA: emit("yjsUpdate", { updateB })
    Note over ClientA,ClientB: Yjs CRDT tự hợp nhất toán học → Nội dung A và B giống hệt nhau

    ClientA->>DB: Debounce 1.5s → PUT /api/documents/:id (content, sessionId)
```

### 4.4.2. Thiết kế cơ chế Lịch sử phiên bản lai (Hybrid Snapshot + Unified Diff)

Để giải quyết bài toán cân bằng giữa **dung lượng lưu trữ** và **tốc độ khôi phục**, `VersionsService` được thiết kế theo mô hình chuỗi mốc `Snapshot` xen kẽ các bản vá `Delta`:

```mermaid
flowchart LR
    V1["Version #1\n[SNAPSHOT]\nLưu full HTML"] --> V2["Version #2\n[DELTA]\nUnified Patch"]
    V2 --> V3["Version #3\n[DELTA]\nUnified Patch"]
    V3 -.->|"..."| V15["Version #15\n[DELTA]\nUnified Patch"]
    V15 --> V16["Version #16\n[SNAPSHOT]\nMốc đầy đủ mới"]
    V16 --> V17["Version #17\n[DELTA]\nUnified Patch"]
```

1. **Quy tắc tạo Snapshot (`SNAPSHOT_INTERVAL = 15`):** Phiên bản đầu tiên (`#1`) và cứ mỗi `15` phiên bản tiếp theo được lưu nguyên văn nội dung HTML vào cột `content` (`type = 'snapshot'`).
2. **Quy tắc tạo Delta Patch:** Các phiên bản nằm giữa hai mốc Snapshot chỉ lưu phần chênh lệch dạng **Unified Diff Patch** (`createPatch` với `context = 2` dòng) vào cột `diff` kiểu `JSONB`, kèm số liệu thống kê `+addedWords / -removedWords` từ, còn cột `content` để `NULL`.
3. **Gộp lưu thông minh (`COALESCE_WINDOW_MS = 2000ms`):** Nếu cùng một người dùng trong cùng một phiên mở trang (`session_id`) phát sinh hai lần lưu liên tiếp cách nhau dưới `2 giây` (và phiên bản chưa bị đặt tên riêng), hệ thống tự động gộp cập nhật vào bản `delta` vừa tạo thay vì sinh thêm dòng rác.
4. **Thuật toán tái tạo nội dung (`reconstructContent`):** Khi người dùng bấm xem hoặc khôi phục phiên bản thứ `k`, hệ thống chỉ cần tìm mốc `Snapshot` gần nhất có `version_number <= k`, sau đó lần lượt áp dụng (`applyPatch`) tối đa `14` bản vá `Delta` kế tiếp để thu được chính xác nội dung tại thời điểm `k` với thời gian tính toán chỉ vài mili-giây.

---

## 4.5. Thiết kế bảo mật và phân quyền

### 4.5.1. Luồng xác thực JWT

```mermaid
sequenceDiagram
    participant Client as React Frontend
    participant Guard as JwtAuthGuard / WsHandshake
    participant Service as NestJS Service
    participant DB as PostgreSQL

    Client->>Service: POST /api/auth/login { email, password }
    Service->>DB: Truy vấn User theo email
    DB-->>Service: Bản ghi User (password hash)
    Service->>Service: bcrypt.compare(password, hash)
    Service-->>Client: 200 OK { token, user }
    Client->>Client: Lưu JWT vào localStorage

    Client->>Guard: Request API kèm Header "Authorization: Bearer <token>"
    Guard->>Guard: JwtStrategy xác minh chữ ký & hạn dùng
    Guard->>Service: Gắn req.user & chuyển tiếp xử lý
    Service->>DB: Kiểm tra quyền Owner / DocumentShare
    DB-->>Client: Trả về dữ liệu được phép truy cập
```

### 4.5.2. Ma trận phân quyền truy cập tài liệu

| Hành động nghiệp vụ | Chủ sở hữu (`Owner`) | Người sửa (`Editor`) | Người xem (`Viewer`) | Người ngoài |
|---------------------|:--------------------:|:--------------------:|:--------------------:|:-----------:|
| Xem nội dung & theo dõi real-time | ✅ | ✅ | ✅ | ❌ (`403/404`) |
| Soạn thảo nội dung & gửi `yjsUpdate` | ✅ | ✅ | ❌ (Chế độ chỉ đọc) | ❌ |
| Xem & khôi phục lịch sử phiên bản | ✅ | ✅ | 👁️ (Chỉ xem) | ❌ |
| Thêm / Giải quyết bình luận | ✅ | ✅ | ✅ | ❌ |
| Xuất và tải về tệp PDF | ✅ | ✅ | ✅ | ❌ |
| Chia sẻ hoặc thu hồi quyền truy cập | ✅ | ❌ | ❌ | ❌ |
| Xóa tài liệu | ✅ | ❌ | ❌ | ❌ |

---

## 4.6. Thiết kế luồng điều hướng và giao diện người dùng

### 4.6.1. Sơ đồ điều hướng màn hình (Navigation Flow)

```mermaid
flowchart TD
    Start["Truy cập ứng dụng"] --> Check{"Có JWT hợp lệ?"}
    Check -->|Không| Login["Trang Đăng nhập (/login)"]
    Login <-->|"Chuyển đổi"| Register["Trang Đăng ký (/register)"]
    Login -->|"Xác thực thành công"| Dash["Trang Dashboard (/)"]
    Register -->|"Tạo tài khoản thành công"| Dash
    Check -->|Có| Dash

    Dash -->|"Chọn thư mục / Tìm kiếm"| Dash
    Dash -->|"Menu tài khoản"| Profile["Modal Cài đặt hồ sơ & Đổi mật khẩu"]
    Dash -->|"Chia sẻ nhanh"| Share1["Hộp thoại Chia sẻ"]
    Dash -->|"Tạo mới / Mở tài liệu"| Editor["Trang Soạn thảo (/document/:id)"]

    Editor -->|"Sidebar trái"| Outline["Mục lục tự động (Outline H1-H3)"]
    Editor -->|"Ctrl + F"| FindBox["Hộp Tìm kiếm & Thay thế / Đếm từ"]
    Editor -->|"Nút Chia sẻ"| Share2["Hộp thoại Chia sẻ"]
    Editor -->|"Sidebar phải (Tab 1)"| Comments["Khung Bình luận"]
    Editor -->|"Sidebar phải (Tab 2)"| History["Khung Lịch sử phiên bản"]
    Editor -->|"Nút Xuất PDF"| PDF["Tải tệp PDF khổ A4"]
    Editor -->|"Về trang chủ"| Dash
```

### 4.6.2. Thiết kế bố cục các giao diện chính
1. **Màn hình Đăng nhập & Đăng ký (`LoginPage`, `RegisterPage`):** Bố cục thẻ trung tâm tối giản, biểu trưng Google Docs, kiểm tra lỗi nhập liệu tức thì và chuyển hướng mượt mà.
2. **Màn hình Quản lý chính (`DashboardPage`):**
   - *Header:* Biểu trưng ứng dụng, ô tìm kiếm tài liệu theo thời gian thực và `UserMenu` (mở `AccountSettingsModal` để đổi tên/avatar/mật khẩu hoặc đăng xuất).
   - *Sidebar trái (`FolderTree`):* Cây thư mục đa cấp hỗ trợ thu gọn/mở rộng, tạo thư mục con, đổi tên và xóa thư mục.
   - *Khu vực chính:* Lưới thẻ tài liệu hiển thị tiêu đề, thời gian cập nhật, nhãn chia sẻ, nút tạo mới và menu ngữ cảnh chuột phải (Đổi tên, Chia sẻ, Xóa).
3. **Màn hình Soạn thảo cộng tác (`DocumentEditorPage`):**
   - *Thanh tiêu đề trên cùng:* Nút quay về trang chủ, ô sửa nhanh tiêu đề, gắn sao, chỉ báo trạng thái đồng bộ đám mây (`Đã lưu` / `Đang lưu...`), danh sách vòng tròn đại diện các cộng tác viên đang online, nút mở Bình luận, Lịch sử phiên bản, Xuất PDF và Chia sẻ.
   - *Thanh công cụ định dạng (`Toolbar`):* Nhóm nút hoàn tác, in ấn, thu phóng (`Zoom`), chọn kiểu đoạn (`H1–H3`), phông chữ, cỡ chữ, định dạng ký tự, màu sắc, căn lề, giãn dòng, danh sách, chèn bảng/ảnh/liên kết, cùng menu thiết lập trang giấy (lề trang, xoay ngang/dọc, màu nền giấy, ẩn/hiện thước căn lề).
   - *Không gian làm việc 3 cột:* Cột trái là `OutlineSidebar` (mục lục tài liệu); chính giữa là tờ giấy khổ A4 hiển thị `TipTapEditor` kèm thước đo và hộp nổi Tìm & Thay thế; cột phải là `CommentsSidebar` hoặc `VersionHistorySidebar`.

