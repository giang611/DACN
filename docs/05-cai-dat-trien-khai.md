# CHƯƠNG 5: CÀI ĐẶT VÀ KẾT QUẢ ĐẠT ĐƯỢC

---

## 5.1. Môi trường phát triển và cấu trúc mã nguồn

### 5.1.1. Công cụ và môi trường phát triển

| Thành phần | Phiên bản sử dụng | Vai trò trong dự án |
|------------|-------------------|---------------------|
| **Node.js & npm** | Node.js >= 18.x / npm >= 9.x | Môi trường thực thi JavaScript/TypeScript và quản lý thư viện |
| **PostgreSQL** | >= 14.x | Hệ quản trị cơ sở dữ liệu quan hệ lưu trữ bền vững |
| **TypeScript** | 5.x (Backend) / 7.x (Frontend) | Ngôn ngữ phát triển chính đảm bảo an toàn kiểu tĩnh |
| **Visual Studio Code** | Phiên bản mới nhất | Môi trường lập trình tích hợp (IDE) |
| **Git & GitHub** | Git >= 2.x | Quản lý phiên bản mã nguồn theo từng module chức năng |
| **Trình duyệt Web** | Chrome / Edge / Firefox | Kiểm thử giao diện và mô phỏng đa người dùng cộng tác |

### 5.1.2. Cấu trúc tổ chức mã nguồn dự án

Dự án được tổ chức theo cấu trúc tách biệt rõ hai phân hệ `backend/` (NestJS) và `frontend/` (React + Vite), cùng thư mục `docs/` lưu trữ toàn bộ tài liệu báo cáo:

```text
dacn/
├── docs/                                         # Bộ tài liệu báo cáo đồ án (Chương 1 -> Chương 6)
│   ├── 00-mo-dau-va-muc-luc.md
│   ├── 01-tong-quan-de-tai.md
│   ├── 02-co-so-ly-thuyet.md
│   ├── 03-phan-tich-dac-ta.md
│   ├── 04-thiet-ke-he-thong.md
│   ├── 05-cai-dat-trien-khai.md
│   └── 06-ket-luan-huong-phat-trien.md
├── backend/                                      # Phân hệ Máy chủ (NestJS + TypeORM + Socket.IO)
│   ├── src/
│   │   ├── main.ts                               # Khởi tạo server, CORS và ValidationPipe
│   │   ├── app.module.ts                         # Module gốc kết nối PostgreSQL & các module con
│   │   ├── common/                               # Decorators (@CurrentUser) & Guards (JWT, WS-JWT)
│   │   ├── users/                                # Quản lý thực thể User
│   │   ├── auth/                                 # Đăng ký, đăng nhập, cập nhật hồ sơ, đổi mật khẩu
│   │   ├── documents/                            # CRUD tài liệu, tìm kiếm, lọc theo thư mục
│   │   ├── folders/                              # CRUD cây thư mục đa cấp tự tham chiếu
│   │   ├── shares/                               # Chia sẻ tài liệu & kiểm soát quyền viewer/editor
│   │   ├── collaboration/                        # Cổng WebSocket Socket.IO & đồng bộ Yjs CRDT
│   │   ├── comments/                             # Quản lý bình luận & đánh dấu resolved
│   │   ├── versions/                             # Lịch sử phiên bản lai (Snapshot + Unified Diff)
│   │   └── export/                               # Xuất tệp PDF khổ A4 hỗ trợ tiếng Việt Unicode
│   ├── .env.example                              # Mẫu cấu hình biến môi trường
│   └── package.json
├── frontend/                                     # Phân hệ Giao diện (React 19 + Vite + TipTap)
│   ├── src/
│   │   ├── main.tsx & App.tsx                    # Điểm vào ứng dụng & định tuyến React Router v7
│   │   ├── types/index.ts                        # Khai báo các interface TypeScript dùng chung
│   │   ├── services/api.ts                       # Tầng giao tiếp REST API qua Axios Interceptors
│   │   ├── store/                                # Quản lý state với Zustand (authStore, documentStore)
│   │   ├── components/
│   │   │   ├── AccountSettingsModal.tsx          # Hộp thoại cập nhật hồ sơ & đổi mật khẩu
│   │   │   ├── GoogleDocsLogo.tsx                # Biểu trưng ứng dụng
│   │   │   ├── ProtectedRoute.tsx                # Bảo vệ các đường dẫn yêu cầu đăng nhập
│   │   │   ├── ShareDialog.tsx                   # Hộp thoại chia sẻ tài liệu qua email
│   │   │   ├── UserMenu.tsx                      # Menu tài khoản góc trên bên phải
│   │   │   ├── Sidebar/FolderTree.tsx            # Cây thư mục phân cấp đệ quy
│   │   │   ├── Comments/CommentsSidebar.tsx      # Thanh bên quản lý bình luận
│   │   │   ├── Versions/VersionHistorySidebar.tsx# Thanh bên xem trước & khôi phục phiên bản
│   │   │   └── Editor/
│   │   │       ├── TipTapEditor.tsx              # Lõi soạn thảo Rich-Text, Yjs, Tìm/Thay thế, Thước đo
│   │   │       ├── Toolbar.tsx                   # Thanh công cụ định dạng chữ & thiết lập trang giấy
│   │   │       ├── FontExtensions.ts             # Tiện ích mở rộng TipTap cho phông chữ & cỡ chữ
│   │   │       └── OutlineSidebar.tsx            # Thanh mục lục tự động trích xuất H1 - H3
│   │   └── pages/
│   │       ├── LoginPage.tsx                     # Trang đăng nhập
│   │       ├── RegisterPage.tsx                  # Trang đăng ký tài khoản
│   │       ├── DashboardPage.tsx                 # Trang quản lý tài liệu & thư mục
│   │       └── DocumentEditorPage.tsx            # Trang soạn thảo cộng tác thời gian thực
│   └── package.json
└── README.md
```

---

## 5.2. Triển khai các module chính phía Backend

### 5.2.1. Cấu hình Module gốc và kết nối Cơ sở dữ liệu

Trong tệp `backend/src/app.module.ts`, hệ thống nạp biến môi trường toàn cục thông qua `ConfigModule`, khởi tạo kết nối bất đồng bộ tới PostgreSQL bằng `TypeOrmModule.forRootAsync` và kết nối toàn bộ 9 module nghiệp vụ:

```typescript
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        database: config.get<string>('DB_DATABASE', 'vietdocs'),
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    AuthModule,
    UsersModule,
    DocumentsModule,
    FoldersModule,
    SharesModule,
    CollaborationModule,
    CommentsModule,
    VersionsModule,
    ExportModule,
  ],
})
export class AppModule {}
```

### 5.2.2. Triển khai xác thực JWT và quản lý mật khẩu an toàn (`AuthService`)

Tệp `backend/src/auth/auth.service.ts` đảm nhận chuẩn hóa địa chỉ email, băm mật khẩu người dùng với `bcrypt` (`saltRounds = 10`), ký phát JWT Access Token khi đăng ký/đăng nhập và kiểm tra an toàn khi đổi mật khẩu:

```typescript
async register(registerDto: RegisterDto): Promise<{ token: string; user: Partial<User> }> {
  const normalizedEmail = registerDto.email.trim().toLowerCase();
  const existingUser = await this.usersService.findByEmail(normalizedEmail);
  if (existingUser) {
    throw new ConflictException('Email này đã được đăng ký tài khoản.');
  }

  const hashedPassword = await bcrypt.hash(registerDto.password, 10);
  const user = await this.usersService.create({
    email: normalizedEmail,
    password: hashedPassword,
    fullName: registerDto.fullName.trim(),
  });

  const payload = { sub: user.id, email: user.email };
  return {
    token: this.jwtService.sign(payload),
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
    },
  };
}
```

### 5.2.3. Triển khai Cổng cộng tác thời gian thực (`CollaborationGateway`)

Tệp `backend/src/collaboration/collaboration.gateway.ts` cài đặt máy chủ Socket.IO kết hợp Yjs CRDT. Điểm nổi bật của cài đặt này gồm:
1. Xác thực JWT ngay tại bước bắt tay `handleConnection`, ngắt ngay các socket không hợp lệ.
2. Kiểm tra quyền truy cập thực tế qua `documentsService.findOne(documentId, user.id)` khi tham gia phòng.
3. Hợp nhất mượt mà dữ liệu ngoại tuyến (`clientState`) nếu người dùng từng chỉnh sửa trong lúc rớt mạng tạm thời.

```typescript
async handleConnection(client: Socket): Promise<void> {
  try {
    const token =
      (client.handshake.query?.token as string) ?? client.handshake.auth?.token;
    if (!token) {
      client.disconnect();
      return;
    }
    const payload = this.jwtService.verify(token);
    (client as any).user = {
      id: payload.sub,
      email: payload.email,
      fullName: payload.fullName,
    };
  } catch {
    client.disconnect();
  }
}

@SubscribeMessage('joinDocument')
async handleJoinDocument(
  @ConnectedSocket() client: Socket,
  @MessageBody() data: { documentId: string; clientState?: number[] },
): Promise<void> {
  const user = (client as any).user;
  if (!user) return;

  const { documentId, clientState } = data;
  try {
    const document = await this.documentsService.findOne(documentId, user.id);
    client.join(documentId);

    this.collaborationService.addUserToRoom(documentId, {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      socketId: client.id,
    });

    // Hợp nhất các thay đổi CRDT phát sinh lúc client mất kết nối tạm thời
    if (clientState && Array.isArray(clientState) && clientState.length > 0) {
      const clientUpdate = new Uint8Array(clientState);
      this.collaborationService.applyYjsUpdate(documentId, clientUpdate);
      client.to(documentId).emit('yjsUpdate', {
        update: clientState,
        userId: user.id,
        fullName: user.fullName,
      });
    }

    const roomUsers = this.collaborationService.getRoomUsers(documentId);
    const yjsState = this.collaborationService.getYjsDocState(documentId);

    client.emit('documentState', {
      documentId,
      content: document.content,
      yjsState: yjsState ? Array.from(yjsState) : null,
      users: roomUsers,
    });

    client.to(documentId).emit('userJoined', {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      users: roomUsers,
    });
  } catch {
    client.emit('error', { message: 'Cannot access this document' });
  }
}
```

### 5.2.4. Triển khai cơ chế Lịch sử phiên bản lai (`VersionsService`)

Trong tệp `backend/src/versions/versions.service.ts`, hệ thống kết hợp lưu mốc đầy đủ mỗi `15` phiên bản (`SNAPSHOT_INTERVAL = 15`), gộp các lần lưu liên tiếp dưới `2 giây` trong cùng phiên mở trang (`COALESCE_WINDOW_MS = 2000`) và sinh bản vá gọn nhẹ bằng `createPatch`:

```typescript
private static readonly SNAPSHOT_INTERVAL = 15;
private static readonly COALESCE_WINDOW_MS = 2_000;

const versionNumber = count + 1;
const isMilestone =
  versionNumber === 1 || count % VersionsService.SNAPSHOT_INTERVAL === 0;

if (isMilestone) {
  const { addedWords, removedWords } = this.computeWordStats(oldContent || '', newContent || '');
  const fullBytes = Buffer.byteLength(newContent || '', 'utf8');
  await this.versionsRepository.save({
    documentId,
    authorId,
    versionNumber,
    type: 'snapshot',
    content: newContent,
    sessionId: normalizedSessionId,
    diff: { addedWords, removedWords, patchBytes: fullBytes, fullBytes },
    summary: customSummary || (versionNumber === 1 ? 'Khởi tạo tài liệu' : `Mốc lưu đầy đủ #${versionNumber}`),
  });
} else {
  const patch = createPatch('doc.html', oldContent || '', newContent || '', '', '', { context: 2 });
  const { addedWords, removedWords } = this.computeWordStats(oldContent || '', newContent || '');
  await this.versionsRepository.save({
    documentId,
    authorId,
    versionNumber,
    type: 'delta',
    content: null,
    sessionId: normalizedSessionId,
    diff: {
      patch,
      addedWords,
      removedWords,
      patchBytes: Buffer.byteLength(patch, 'utf8'),
      fullBytes: Buffer.byteLength(newContent || '', 'utf8'),
    },
    summary: customSummary || `+${addedWords} từ, -${removedWords} từ`,
  });
}
```

### 5.2.5. Triển khai xuất PDF tiếng Việt Unicode (`ExportService`)

Do phông chữ mặc định `Helvetica` của `PDFKit` không hỗ trợ đầy đủ dấu tiếng Việt Unicode, `ExportService` (`backend/src/export/export.service.ts`) tự động dò tìm và đăng ký phông chữ hệ thống (`Arial`, `Segoe UI` trên Windows hoặc `DejaVu Sans` trên Linux), sau đó phân tích tuần tự các khối thẻ HTML và ảnh nhúng để kết xuất ra trang A4 chuẩn:

```typescript
private resolveFonts(): { regular: string; bold: string } {
  const candidates = [
    { regular: 'C:\\Windows\\Fonts\\arial.ttf', bold: 'C:\\Windows\\Fonts\\arialbd.ttf' },
    { regular: 'C:\\Windows\\Fonts\\segoeui.ttf', bold: 'C:\\Windows\\Fonts\\segoeuib.ttf' },
    { regular: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', bold: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' },
  ];
  for (const pair of candidates) {
    if (fs.existsSync(pair.regular) && fs.existsSync(pair.bold)) {
      return pair;
    }
  }
  return { regular: 'Helvetica', bold: 'Helvetica-Bold' };
}
```

---

## 5.3. Triển khai giao diện và tích hợp phía Frontend

### 5.3.1. Tích hợp trình soạn thảo TipTap với Yjs CRDT (`TipTapEditor.tsx`)

Tại `frontend/src/components/Editor/TipTapEditor.tsx`, trình soạn thảo được cấu hình động: khi có đối tượng `ydoc` từ kết nối cộng tác, hệ thống tắt lịch sử Undo/Redo mặc định của `StarterKit` để nhường quyền quản lý trạng thái cho tiện ích `Collaboration` của Yjs, đồng thời gắn bộ hẹn giờ `1500ms` cho cơ chế tự động lưu:

```typescript
const handleUpdate = useCallback(
  (html: string) => {
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      onUpdate(html);
    }, 1500);
  },
  [onUpdate],
);

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      undoRedo: ydoc ? false : undefined,
      heading: { levels: [1, 2, 3] },
    }),
    ...(ydoc ? [Collaboration.configure({ document: ydoc })] : []),
    Underline,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    Highlight.configure({ multicolor: true }),
    CustomTextStyle,
    Color,
    Link.configure({ openOnClick: false }),
    Image,
    Placeholder.configure({
      placeholder: 'Bắt đầu soạn thảo tài liệu của bạn tại đây...',
    }),
    Table.configure({ resizable: true }),
    TableRow,
    TableCell,
    TableHeader,
  ],
  editable,
  onUpdate: ({ editor: ed }) => handleUpdate(ed.getHTML()),
});
```

Bên cạnh vùng soạn thảo chính, `TipTapEditor` còn quản lý trực tiếp các trạng thái định dạng trang (`zoom`, `showRuler`, `marginPreset`, `orientation`, `lineSpacing`, `paperTint`), hộp thoại nổi **Tìm kiếm & Thay thế (`Ctrl + F`)** và bảng thống kê số từ/ký tự theo thời gian thực.

### 5.3.2. Kết nối Socket.IO và đồng bộ trạng thái trên `DocumentEditorPage.tsx`

Khi người dùng mở một tài liệu, `DocumentEditorPage` khởi tạo một mã phiên `sessionId` duy nhất, tạo mới `new Y.Doc()`, mở kết nối Socket.IO đính kèm JWT token và lắng nghe hai chiều sự kiện `documentState`, `yjsUpdate`, `userJoined`, `userLeft` để vừa đồng bộ nội dung không xung đột vừa cập nhật danh sách cộng tác viên đang trực tuyến trên thanh tiêu đề.

---

## 5.4. Hướng dẫn cài đặt và vận hành hệ thống

### Bước 1: Chuẩn bị cơ sở dữ liệu PostgreSQL
Mở công cụ `psql` hoặc `pgAdmin` và tạo cơ sở dữ liệu cho ứng dụng:
```bash
psql -U postgres -c "CREATE DATABASE vietdocs;"
```
*(Khi khởi chạy lần đầu, TypeORM với cấu hình `synchronize: true` sẽ tự động sinh đầy đủ 6 bảng và các khóa ngoại).*

### Bước 2: Cấu hình và khởi chạy Backend
```bash
cd backend
npm install
cp .env.example .env
```
Kiểm tra thông số kết nối trong tệp `backend/.env`:
```env
JWT_SECRET=vietdocs-secret-key-2024
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=vietdocs
PORT=3000
```
Khởi động máy chủ Backend ở chế độ phát triển:
```bash
npm run start:dev
# Server lắng nghe REST API & WebSocket tại http://localhost:3000
```

### Bước 3: Cài đặt và khởi chạy Frontend
Mở một cửa sổ Terminal thứ hai:
```bash
cd frontend
npm install
npm run dev
# Giao diện ứng dụng chạy tại http://localhost:5173
```

---

## 5.5. Kết quả đạt được và minh họa giao diện ứng dụng

> **Hướng dẫn hoàn thiện vào bản Word:** Chạy ứng dụng và chụp ảnh màn hình thực tế chèn vào đúng 8 vị trí `[Hình 5.x]` dưới đây để minh họa trực quan toàn bộ chức năng đã xây dựng.

### 5.5.1. Giao diện Đăng ký, Đăng nhập và Quản lý tài khoản
- Người dùng tạo tài khoản mới và đăng nhập nhanh chóng với thông báo kiểm tra hợp lệ rõ ràng.
- Từ góc phải trên cùng, người dùng mở **Modal Cài đặt tài khoản** (`AccountSettingsModal`) để cập nhật họ tên, thay ảnh đại diện hoặc đổi mật khẩu bảo mật.
- *[Chèn Hình 5.1: Giao diện màn hình Đăng nhập và Đăng ký tài khoản]*
- *[Chèn Hình 5.2: Giao diện Modal Cài đặt hồ sơ cá nhân và Đổi mật khẩu]*

### 5.5.2. Giao diện Trang chủ Dashboard và Cây thư mục đa cấp
- Hiển thị danh sách toàn bộ tài liệu thuộc sở hữu và tài liệu được người khác chia sẻ dưới dạng lưới trực quan.
- Thanh bên trái (`FolderTree`) cho phép tạo thư mục gốc, tạo thư mục con nhiều tầng, đổi tên, xóa thư mục và nhấp lọc tài liệu theo từng thư mục kết hợp thanh tìm kiếm tiêu đề.
- *[Chèn Hình 5.3: Giao diện Dashboard với cây thư mục lồng nhau và ô tìm kiếm]*

### 5.5.3. Giao diện Soạn thảo Rich-Text, Mục lục tự động và Định dạng trang
- Khung giấy soạn thảo chuẩn A4 với thanh thước đo (`Ruler`), thanh công cụ đầy đủ định dạng phông chữ, cỡ chữ, màu sắc, bảng biểu, hình ảnh, tùy chỉnh lề trang, xoay giấy ngang/dọc, đổi màu nền giấy, cùng thanh **Mục lục tự động (`OutlineSidebar`)** bên trái và hộp **Tìm kiếm – Thay thế (`Ctrl + F`)** kèm bộ đếm từ.
- *[Chèn Hình 5.4: Giao diện trình soạn thảo TipTap với thanh công cụ, thước đo, mục lục Outline và hộp Tìm & Thay thế]*

### 5.5.4. Minh họa Cộng tác thời gian thực đa người dùng (Yjs CRDT)
- Mở cùng một tài liệu trên hai cửa sổ trình duyệt với hai tài khoản khác nhau (`Owner` và `Editor`): thanh trên cùng hiển thị danh sách người dùng đang trực tuyến; khi cả hai cùng gõ đồng thời trên một đoạn văn, văn bản tự động đồng bộ tức thì và hội tụ đồng nhất không xảy ra xung đột.
- *[Chèn Hình 5.5: Hai cửa sổ trình duyệt cùng chỉnh sửa đồng thời một tài liệu theo thời gian thực]*

### 5.5.5. Giao diện Chia sẻ phân quyền và Bình luận tài liệu
- Hộp thoại **Chia sẻ** (`ShareDialog`) cho phép chủ sở hữu cấp quyền `Viewer` (chế độ chỉ xem, khóa thanh công cụ sửa) hoặc `Editor` qua email và thu hồi quyền.
- Khung **Bình luận** (`CommentsSidebar`) cho phép các thành viên gửi nhận xét, chỉnh sửa hoặc đánh dấu đã giải quyết (`Resolved`).
- *[Chèn Hình 5.6: Hộp thoại Chia sẻ phân quyền và Thanh bên Bình luận tài liệu]*

### 5.5.6. Giao diện Lịch sử phiên bản và Kết quả xuất tệp PDF
- Khung **Lịch sử phiên bản** (`VersionHistorySidebar`) liệt kê các mốc chỉnh sửa kèm tác giả, thời gian, thống kê `+X từ, -Y từ`, cho phép đặt tên mốc quan trọng, xem lại bản cũ và bấm khôi phục về phiên bản bất kỳ.
- Nút **Xuất PDF** kết xuất tệp `.pdf` tải về máy với bố cục rõ ràng và hiển thị chuẩn tiếng Việt Unicode.
- *[Chèn Hình 5.7: Thanh bên Lịch sử phiên bản với chức năng xem trước, đặt tên và khôi phục]*
- *[Chèn Hình 5.8: Tệp PDF sau khi kết xuất từ hệ thống hiển thị đầy đủ tiếng Việt và hình ảnh]*

