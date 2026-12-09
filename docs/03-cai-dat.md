# CÀI ĐẶT

## Dự án: Google Docs - Ứng dụng soạn thảo tài liệu trực tuyến

---

## 1. Môi trường phát triển

### 1.1. Công cụ và phiên bản

| Công cụ | Phiên bản | Mục đích |
|---------|-----------|----------|
| Node.js | >= 18.x | Runtime JavaScript |
| npm | >= 9.x | Quản lý packages |
| PostgreSQL | >= 14.x | Cơ sở dữ liệu |
| VS Code | Latest | IDE phát triển |
| Git | >= 2.x | Quản lý mã nguồn |
| Chrome/Firefox | Latest | Trình duyệt test |

### 1.2. Extensions VS Code khuyến nghị

- ESLint
- Prettier
- TypeScript Hero
- NestJS Snippets
- React Developer Tools

---

## 2. Cấu trúc dự án

```
dacn/
├── docs/                                    # Tài liệu báo cáo
│   ├── 01-phan-tich-dac-ta.md
│   ├── 02-thiet-ke.md
│   ├── 03-cai-dat.md
│   └── 04-kiem-thu.md
├── backend/                                 # NestJS Backend
│   ├── src/
│   │   ├── main.ts                         # Entry point
│   │   ├── app.module.ts                   # Root module
│   │   ├── auth/                           # Module xác thực
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/
│   │   │   │   ├── login.dto.ts
│   │   │   │   └── register.dto.ts
│   │   │   └── strategies/
│   │   │       └── jwt.strategy.ts
│   │   ├── users/                          # Module người dùng
│   │   │   ├── users.module.ts
│   │   │   ├── users.service.ts
│   │   │   ├── dto/
│   │   │   │   └── create-user.dto.ts
│   │   │   └── entities/
│   │   │       └── user.entity.ts
│   │   ├── documents/                      # Module tài liệu
│   │   │   ├── documents.controller.ts
│   │   │   ├── documents.service.ts
│   │   │   ├── documents.module.ts
│   │   │   ├── dto/
│   │   │   │   ├── create-document.dto.ts
│   │   │   │   └── update-document.dto.ts
│   │   │   └── entities/
│   │   │       └── document.entity.ts
│   │   ├── folders/                        # Module thư mục
│   │   ├── shares/                         # Module chia sẻ
│   │   ├── collaboration/                  # Module cộng tác real-time
│   │   ├── comments/                       # Module bình luận
│   │   ├── export/                         # Module xuất file
│   │   └── common/                         # Guards, decorators
│   ├── .env                                # Biến môi trường
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
├── frontend/                                # React Frontend
│   ├── src/
│   │   ├── main.tsx                        # Entry point
│   │   ├── App.tsx                         # Root component
│   │   ├── App.css                         # Global styles
│   │   ├── types/
│   │   │   └── index.ts                    # TypeScript interfaces
│   │   ├── services/
│   │   │   └── api.ts                      # Axios API client
│   │   ├── store/
│   │   │   ├── authStore.ts                # Auth state (Zustand)
│   │   │   └── documentStore.ts            # Document state (Zustand)
│   │   ├── components/
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── ShareDialog.tsx
│   │   │   ├── Editor/
│   │   │   │   ├── TipTapEditor.tsx
│   │   │   │   └── Toolbar.tsx
│   │   │   ├── Comments/
│   │   │   │   └── CommentsSidebar.tsx
│   │   │   └── Sidebar/
│   │   │       └── FolderTree.tsx
│   │   └── pages/
│   │       ├── LoginPage.tsx
│   │       ├── RegisterPage.tsx
│   │       ├── DashboardPage.tsx
│   │       └── DocumentEditorPage.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
└── README.md
```

---

## 3. Cài đặt Backend

### 3.1. Cấu hình NestJS và TypeORM

**File `src/app.module.ts`** — Module gốc kết nối tất cả các module con:

```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      database: 'vietdocs',
      username: 'postgres',
      password: 'postgres',
      autoLoadEntities: true,
      synchronize: true, // Tự động tạo bảng (chỉ dùng khi dev)
    }),
    AuthModule, UsersModule, DocumentsModule,
    FoldersModule, SharesModule, CollaborationModule,
    ExportModule, CommentsModule,
  ],
})
export class AppModule {}
```

### 3.2. Module Authentication

**Entity User** — Mô hình người dùng với password hashing:

```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  fullName: string;

  @Column({ nullable: true })
  avatarUrl: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @BeforeInsert()
  async hashPassword() {
    this.password = await bcrypt.hash(this.password, 10);
  }
}
```

**JWT Strategy** — Xác thực token trong mỗi request:

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'vietdocs-secret-key',
    });
  }

  async validate(payload: { sub: string; email: string }) {
    return this.usersService.findById(payload.sub);
  }
}
```

### 3.3. Module Documents

**Document Entity**:

```typescript
@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: 'Untitled Document' })
  title: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'ownerId' })
  owner: User;

  @Column()
  ownerId: string;

  @ManyToOne(() => Folder, { nullable: true })
  @JoinColumn({ name: 'folderId' })
  folder: Folder;

  @Column({ nullable: true })
  folderId: string;

  @Column({ default: false })
  isDeleted: boolean;
}
```

### 3.4. Module Collaboration (WebSocket)

**Collaboration Gateway** — Xử lý kết nối WebSocket:

```typescript
@WebSocketGateway({ cors: { origin: '*' } })
export class CollaborationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('joinDocument')
  handleJoinDocument(client: Socket, data: { documentId: string }) {
    client.join(`doc:${data.documentId}`);
    client.to(`doc:${data.documentId}`).emit('userJoined', { userId: client.id });
  }

  @SubscribeMessage('docUpdate')
  handleDocUpdate(client: Socket, data: { documentId: string; update: ArrayBuffer }) {
    client.to(`doc:${data.documentId}`).emit('docUpdate', data);
  }

  @SubscribeMessage('cursorUpdate')
  handleCursorUpdate(client: Socket, data: { documentId: string; cursor: any }) {
    client.to(`doc:${data.documentId}`).emit('cursorUpdate', {
      userId: client.id,
      ...data,
    });
  }
}
```

### 3.5. Module Export (PDF)

Sử dụng **PDFKit** để chuyển đổi nội dung HTML thành file PDF:

```typescript
@Injectable()
export class ExportService {
  async exportToPdf(documentId: string): Promise<Buffer> {
    const document = await this.documentRepository.findOne({ where: { id: documentId } });
    const PDFDocument = (await import('pdfkit')).default;

    return new Promise((resolve) => {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];
      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      doc.fontSize(24).text(document.title, { align: 'center' });
      doc.moveDown(2);
      // Strip HTML tags and render content
      const plainText = stripHtml(document.content);
      doc.fontSize(12).text(plainText);
      doc.end();
    });
  }
}
```

---

## 4. Cài đặt Frontend

### 4.1. Cấu hình React + Vite

Project frontend sử dụng Vite làm build tool với template React + TypeScript.

### 4.2. TipTap Editor Integration

```typescript
const editor = useEditor({
  extensions: [
    StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
    Underline,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Highlight.configure({ multicolor: true }),
    TextStyle, Color, Link, Image, Placeholder,
    Table.configure({ resizable: true }),
    TableRow, TableCell, TableHeader,
  ],
  content: content || '',
  onUpdate: ({ editor }) => handleUpdate(editor.getHTML()),
});
```

### 4.3. State Management (Zustand)

```typescript
export const useAuthStore = create<AuthState>((set) => ({
  user: null, token: null, isAuthenticated: false,
  login: async (email, password) => {
    const response = await api.login(email, password);
    localStorage.setItem('token', response.token);
    set({ user: response.user, token: response.token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
```

---

## 5. Cài đặt Database

### 5.1. Tạo Database

```sql
-- Kết nối PostgreSQL và tạo database
CREATE DATABASE vietdocs;
```

> **Lưu ý**: Với `synchronize: true` trong cấu hình TypeORM, các bảng sẽ được tạo tự động khi khởi động ứng dụng lần đầu.

### 5.2. Seed Data (Dữ liệu mẫu)

```sql
-- Tạo user mẫu (password: 123456 đã hash bằng bcrypt)
INSERT INTO users (id, email, password, "fullName", "createdAt", "updatedAt")
VALUES (
  gen_random_uuid(),
  'admin@googledocs.local',
  '$2b$10$abcdefghijklmnopqrstuuxxxxxxxxxxxxxxxxxxxxxxxxxx',
  'Admin Google Docs',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
);
```

---

## 6. Hướng dẫn chạy dự án

### Bước 1: Cài đặt prerequisites

```bash
# Cài Node.js >= 18
# Cài PostgreSQL >= 14
# Tạo database
psql -U postgres -c "CREATE DATABASE vietdocs;"
```

### Bước 2: Cài đặt Backend

```bash
cd backend
npm install
```

### Bước 3: Cấu hình môi trường

Tạo file `backend/.env`:
```env
JWT_SECRET=vietdocs-secret-key-2024
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=vietdocs
PORT=3000
```

### Bước 4: Cài đặt Frontend

```bash
cd frontend
npm install
```

### Bước 5: Chạy ứng dụng

```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Bước 6: Truy cập ứng dụng

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- Đăng ký tài khoản mới và bắt đầu sử dụng!

