# CHƯƠNG 2: CƠ SỞ LÝ THUYẾT VÀ CÔNG NGHỆ SỬ DỤNG

---

## 2.1. Lý thuyết về cộng tác thời gian thực (Real-time Collaboration)

### 2.1.1. Giao thức WebSocket và thư viện Socket.IO

Trong mô hình giao tiếp web truyền thống dựa trên **HTTP Request–Response**, máy khách (Client) luôn phải chủ động gửi yêu cầu thì máy chủ (Server) mới trả về phản hồi. Cơ chế này không phù hợp cho bài toán soạn thảo cộng tác thời gian thực vì việc hỏi vòng liên tục (HTTP Polling) gây lãng phí băng thông, tăng tải máy chủ và tạo độ trễ lớn.

**WebSocket (RFC 6455)** khắc phục triệt để hạn chế này bằng cách thiết lập một kênh truyền thông **song công toàn phần (Full-Duplex)** duy nhất trên một kết nối TCP bền vững:
- Quá trình bắt tay ban đầu thực hiện qua HTTP Upgrade Header (`101 Switching Protocols`).
- Sau khi kết nối thành công, cả Client và Server đều có thể chủ động đẩy các khung dữ liệu (frames) nhị phân hoặc văn bản bất kỳ lúc nào với chi phí header cực nhỏ, giúp độ trễ đồng bộ giảm xuống mức vài chục mili-giây.

Trên nền tảng WebSocket, dự án sử dụng **Socket.IO (v4.x)** để quản lý tầng giao tiếp thời gian thực nhờ các cơ chế hỗ trợ cấp ứng dụng:
- **Quản lý phòng (Rooms):** Mỗi tài liệu đang mở tương ứng với một phòng định danh bằng `documentId`, cho phép máy chủ phát tán (broadcast) bản cập nhật chỉ tới những người dùng đang cùng mở tài liệu đó (`client.to(documentId).emit(...)`).
- **Tự động kết nối lại (Auto-Reconnection) & Fallback:** Tự động khôi phục kết nối khi mạng chập chờn và chuyển đổi dự phòng sang HTTP Long-Polling nếu tường lửa chặn WebSocket.
- **Xác thực khi bắt tay (Handshake Authentication):** Cho phép đính kèm mã JWT ngay trong `handshake.auth` để xác thực danh tính người dùng trước khi chấp nhận kết nối.

---

### 2.1.2. Giải thuật đồng bộ dữ liệu: So sánh OT và CRDT

Khi hai người dùng A và B cùng chỉnh sửa một tài liệu tại cùng thời điểm trên bản sao cục bộ của mình rồi mới gửi thao tác qua mạng, thứ tự nhận thao tác tại mỗi máy là khác nhau. Để đảm bảo **Tính nhất quán cuối cùng mạnh (Strong Eventual Consistency — SEC)**, hai hướng tiếp cận chính trong khoa học máy tính được sử dụng là **OT** và **CRDT**:

| Tiêu chí so sánh | Operational Transformation (OT) | CRDT (Conflict-free Replicated Data Types) |
|------------------|---------------------------------|--------------------------------------------|
| **Nguyên lý cốt lõi** | Biến đổi chỉ số vị trí (index) của thao tác đến sau dựa trên các thao tác đã thực thi trước đó. | Gán định danh duy nhất có thứ tự toán học cho từng phần tử/ký tự; phép hợp nhất có tính giao hoán, kết hợp và lũy đẳng. |
| **Sự phụ thuộc vào Server** | Bắt buộc phải có một **Server trung tâm** sắp xếp thứ tự toàn cục (centralized ordering) cho mọi thao tác. | **Phi tập trung:** Các bản cập nhật có thể đến theo bất kỳ thứ tự nào, kể cả khi soạn thảo ngoại tuyến rồi gộp lại sau. |
| **Độ phức tạp triển khai** | Hàm biến đổi cho văn bản Rich-Text dạng cây (DOM/ProseMirror) cực kỳ phức tạp và dễ sinh lỗi biên. | Cấu trúc dữ liệu tự đảm bảo hội tụ về mặt toán học; hỗ trợ tự nhiên cấu trúc cây XML/Rich-Text, mảng và bản đồ. |
| **Khả năng chịu mất mạng** | Kém linh hoạt khi mất kết nối lâu vì hàng đợi thao tác lệch trạng thái gốc. | Rất mạnh: Client lưu trạng thái nhị phân cục bộ và hợp nhất (`merge`) ngay khi kết nối lại mà không mất dữ liệu. |

**Lý do lựa chọn CRDT cho dự án:** CRDT giúp loại bỏ nút thắt cổ chai xử lý biến đổi phức tạp trên máy chủ NestJS, đồng thời tương thích hoàn hảo với mô hình tài liệu dạng cây của trình soạn thảo TipTap và cho phép hợp nhất mượt mà các chỉnh sửa khi người dùng bị gián đoạn mạng tạm thời.

---

### 2.1.3. Thư viện Yjs CRDT

**Yjs** là một trong những thư viện CRDT hiệu năng cao nhất hiện nay cho JavaScript/TypeScript, cài đặt biến thể tối ưu của thuật toán **YATA (Yet Another Transformation Approach)**.

Các thành phần cốt lõi của Yjs được áp dụng trong hệ thống:
1. **`Y.Doc` (Shared Document):** Vùng chứa trạng thái CRDT của một tài liệu trên bộ nhớ mỗi Client và trên Room của Server.
2. **Kiểu dữ liệu chia sẻ (`Y.XmlFragment`):** Đại diện cho cây cấu trúc Rich-Text của trình soạn thảo ProseMirror/TipTap (đoạn văn, tiêu đề, bảng, thuộc tính in đậm/màu sắc...).
3. **Bản cập nhật nhị phân (`Uint8Array` Binary Updates):** Mọi thao tác gõ/sửa của người dùng được Yjs mã hóa thành mảng byte nhị phân siêu nhỏ gọn (`Y.encodeStateAsUpdate`). Khi truyền qua Socket.IO và áp dụng bằng `Y.applyUpdate(doc, update)`, Yjs tự động giải quyết mọi xung đột vị trí chèn/xóa đồng thời.
4. **Hợp nhất trạng thái khi kết nối lại:** Khi một Client kết nối vào phòng cùng dữ liệu nhị phân `clientState` đã sửa trong lúc rớt mạng, Server chỉ cần gọi `Y.applyUpdate` là toàn bộ thay đổi được tích hợp an toàn vào trạng thái chung mà không ghi đè mất dữ liệu của người khác.

---

## 2.2. Công nghệ phát triển Backend

### 2.2.1. Framework NestJS
**NestJS (v10.x)** là framework phát triển ứng dụng phía máy chủ trên nền Node.js và TypeScript, được thiết kế theo kiến trúc hướng module (Modular Architecture) lấy cảm hứng từ Angular:
- **Dependency Injection (DI):** Giúp tách biệt rõ ràng tầng điều hướng HTTP (`Controller`), tầng xử lý cổng thời gian thực (`WebSocketGateway`), tầng nghiệp vụ (`Service`) và tầng truy xuất dữ liệu (`Repository`).
- **Guards & Decorators:** Hỗ trợ kiểm tra xác thực JWT (`JwtAuthGuard`, `WsJwtGuard`) và trích xuất thông tin người dùng hiện tại (`@CurrentUser()`) một cách khai báo, sạch sẽ.
- **Validation Pipe:** Kết hợp `class-validator` và `class-transformer` tự động kiểm tra dữ liệu đầu vào qua các lớp DTO trước khi đi vào logic nghiệp vụ.

### 2.2.2. Hệ quản trị CSDL PostgreSQL và TypeORM
- **PostgreSQL (v14+):** Hệ quản trị cơ sở dữ liệu quan hệ mã nguồn mở mạnh mẽ, tuân thủ chuẩn ACID, hỗ trợ khóa chính kiểu `UUID` và kiểu dữ liệu `JSONB` tốc độ cao (được hệ thống tận dụng để lưu trữ cấu trúc bản vá `diff` của lịch sử phiên bản).
- **TypeORM (v0.3.x):** Thư viện ORM hỗ trợ TypeScript Decorators (`@Entity`, `@Column`, `@ManyToOne`, `@OneToMany`), sử dụng truy vấn tham số hóa (parameterized queries) giúp ngăn chặn tấn công SQL Injection và quản lý quan hệ khóa ngoại tự động (`CASCADE`, `SET NULL`).

### 2.2.3. Xác thực JWT và mã hóa mật khẩu bcrypt
- **bcrypt:** Mật khẩu người dùng không bao giờ lưu ở dạng văn bản thuần mà được băm một chiều kèm chuỗi muối ngẫu nhiên (`saltRounds = 10`) bằng thuật toán `bcrypt`, chống lại tấn công bảng cầu vồng (Rainbow Table).
- **JSON Web Token (JWT):** Sau khi đăng nhập thành công, máy chủ ký số một chuỗi Access Token chứa định danh người dùng (`sub`, `email`). Client đính kèm token này trong `Authorization: Bearer <token>` cho các lời gọi REST API và trong thông tin bắt tay khi mở kết nối Socket.IO.

### 2.2.4. Thuật toán Unified Diff và thư viện xuất tài liệu PDFKit
- **Thư viện `diff` (Myers Diff Algorithm):** Thay vì lưu nguyên văn nội dung HTML dài ở mọi lần lưu tự động, hệ thống kết hợp mốc lưu đầy đủ (`Snapshot`) mỗi 15 phiên bản với các bản ghi chênh lệch (`Delta`) sử dụng định dạng **Unified Patch** (`createPatch` / `applyPatch`), kèm bộ đếm từ thêm/bớt (`diffWords`), giúp giảm đáng kể dung lượng lưu trữ cơ sở dữ liệu.
- **Thư viện `PDFKit`:** Thư viện sinh tài liệu PDF dòng chảy (streaming buffer) trực tiếp trên Node.js. Hệ thống xây dựng bộ phân tích khối HTML (`h1–h3`, `p`, `li`, `blockquote`, `pre`, `img`) kết hợp nạp phông chữ TrueType Unicode (`Arial`, `Segoe UI`, `DejaVu Sans`) để xuất tệp PDF khổ A4 hiển thị chính xác tiếng Việt có dấu.

---

## 2.3. Công nghệ phát triển Frontend

### 2.3.1. React 19, TypeScript và Vite
- **React 19:** Thư viện xây dựng giao diện người dùng theo hướng thành phần (Component-based) với cơ chế Virtual DOM và Hooks (`useState`, `useEffect`, `useCallback`, `useRef`) giúp quản lý vòng đời kết nối Socket.IO và trình soạn thảo mượt mà.
- **TypeScript:** Bổ sung hệ thống kiểu tĩnh chặt chẽ cho toàn bộ dữ liệu thực thể (`User`, `Document`, `Folder`, `DocumentShare`, `Comment`, `DocumentVersion`), hạn chế tối đa lỗi runtime.
- **Vite (v8.x):** Công cụ đóng gói và máy chủ phát triển thế hệ mới sử dụng ES Modules gốc, cho tốc độ khởi động tức thì và tối ưu hóa kích thước gói mã nguồn khi build sản phẩm.

### 2.3.2. Trình soạn thảo TipTap Editor (ProseMirror)
**TipTap (v3.x)** là framework soạn thảo Rich-Text dạng headless xây dựng trên nền tảng **ProseMirror**. Khác với các trình soạn thảo dựa trên `contenteditable` thô của trình duyệt vốn dễ sinh mã HTML lộn xộn, TipTap quản lý tài liệu bằng một **Lược đồ dữ liệu nghiêm ngặt (Strict Document Schema)**:
- Hỗ trợ hệ thống tiện ích mở rộng (Extensions) linh hoạt: `StarterKit`, `Underline`, `TextAlign`, `Highlight`, `Color`, `Link`, `Image`, `Table` (kéo giãn cột), cùng tiện ích tùy biến `CustomTextStyle` (`FontExtensions.ts`) cho phép đổi phông chữ và cỡ chữ chi tiết.
- Tích hợp trực tiếp với Yjs thông qua `@tiptap/extension-collaboration`, ánh xạ hai chiều giữa trạng thái `Y.Doc` và cây giao diện ProseMirror theo thời gian thực.

### 2.3.3. Quản lý trạng thái với Zustand
**Zustand (v5.x)** là thư viện quản lý trạng thái toàn cục gọn nhẹ dựa trên React Hooks, không yêu cầu cấu hình Boilerplate hay Context Provider lồng nhau phức tạp như Redux. Trong dự án, Zustand được chia thành hai kho trạng thái độc lập:
- `authStore`: Quản lý phiên đăng nhập, thông tin người dùng hiện tại, cập nhật hồ sơ và đồng bộ token với `localStorage`.
- `documentStore`: Quản lý danh sách tài liệu, cây thư mục, bộ lọc tìm kiếm và trạng thái tài liệu đang mở.

