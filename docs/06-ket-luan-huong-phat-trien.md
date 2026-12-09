# CHƯƠNG 6: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

---

## 6.1. Kết quả đạt được

Sau quá trình nghiên cứu cơ sở lý thuyết, phân tích thiết kế và triển khai thực nghiệm, đề tài **"Xây dựng ứng dụng soạn thảo tài liệu trực tuyến hỗ trợ cộng tác thời gian thực (Google Docs)"** đã hoàn thành đầy đủ các mục tiêu đề ra ban đầu:

### 6.1.1. Về mặt nghiên cứu lý thuyết và kiến trúc kỹ thuật
- Nắm vững nguyên lý đồng bộ dữ liệu phân tán thời gian thực, phân tích rõ sự khác biệt giữa **Operational Transformation (OT)** và **Conflict-free Replicated Data Types (CRDT)**, từ đó ứng dụng hiệu quả thư viện **Yjs** kết hợp **Socket.IO** để xử lý bài toán nhiều người dùng chỉnh sửa đồng thời không xung đột.
- Thiết kế và cài đặt thành công mô hình lưu trữ lịch sử phiên bản lai (**Hybrid Snapshot + Unified Diff Patch** với chu kỳ `15` phiên bản và cửa sổ gộp lưu `2 giây`), giúp giảm đáng kể dung lượng cơ sở dữ liệu so với phương pháp lưu bản sao toàn phần truyền thống mà vẫn đảm bảo khả năng tái tạo, xem trước và khôi phục tức thì.
- Áp dụng kiến trúc phân tầng, hướng module chặt chẽ với **TypeScript** đồng nhất trên cả hai phân hệ Backend (**NestJS + TypeORM + PostgreSQL**) và Frontend (**React 19 + Vite + Zustand + TipTap**).

### 6.1.2. Về mặt sản phẩm ứng dụng
1. **Xác thực và quản lý tài khoản an toàn:** Hoàn thiện đăng ký, đăng nhập cấp mã JWT, cập nhật hồ sơ cá nhân, đổi mật khẩu băm bằng `bcrypt` và bảo vệ đồng bộ cả REST API lẫn kết nối WebSocket.
2. **Tổ chức tài liệu khoa học:** Hỗ trợ tạo, đổi tên, xóa mềm, tìm kiếm tài liệu và quản lý cây thư mục lồng nhau nhiều cấp.
3. **Trình soạn thảo Rich-Text đầy đủ tiện ích:** Hỗ trợ định dạng văn bản phong phú, chọn phông chữ/cỡ chữ, bảng biểu kéo giãn, chèn ảnh/liên kết, thước căn lề, khổ giấy dọc/ngang, màu nền trang, thanh mục lục tự động (`Outline`), bộ đếm từ và hộp thoại Tìm kiếm – Thay thế (`Ctrl + F`).
4. **Cộng tác và làm việc nhóm hiệu quả:** Đồng bộ nội dung trực tuyến độ trễ thấp, tự động hợp nhất dữ liệu khi rớt mạng tạm thời, hiển thị danh sách cộng tác viên đang online, phân quyền chia sẻ (`Owner`, `Editor`, `Viewer`) và trao đổi qua thanh Bình luận có đánh dấu giải quyết (`Resolved`).
5. **Quản lý phiên bản và xuất bản:** Cho phép theo dõi thống kê từ thêm/bớt qua từng phiên bản, đặt tên mốc quan trọng, khôi phục phiên bản cũ và kết xuất tệp PDF khổ A4 hỗ trợ phông chữ tiếng Việt Unicode.

---

## 6.2. Ưu điểm và hạn chế của hệ thống

### 6.2.1. Ưu điểm
- **Trải nghiệm mượt mà, quen thuộc:** Giao diện trang giấy A4 trực quan, phản hồi nhanh, tự động lưu ngầm không làm gián đoạn mạch gõ của người dùng.
- **Độ tin cậy khi cộng tác:** Nhờ cơ chế CRDT của Yjs và bước hợp nhất `clientState` khi kết nối lại phòng Socket.IO, dữ liệu không bị mất hoặc ghi đè chéo ngay cả khi nhiều người gõ cùng một dòng hoặc mạng chập chờn.
- **Mã nguồn sạch, dễ mở rộng:** Cấu trúc tách biệt từng module độc lập trên NestJS giúp việc bổ sung tính năng mới không làm ảnh hưởng đến các phân hệ sẵn có.

### 6.2.2. Hạn chế còn tồn tại
- **Lưu trữ ngoại tuyến dài hạn:** Hệ thống đã xử lý tốt việc rớt mạng tạm thời khi tab trình duyệt còn mở, nhưng chưa tích hợp kho lưu trữ cục bộ (`IndexedDB`) để cho phép đóng/mở lại trình duyệt soạn thảo khi hoàn toàn không có Internet.
- **Định dạng nhập/xuất tệp:** Chức năng xuất tệp hiện mới hỗ trợ định dạng PDF phía máy chủ, chưa hỗ trợ nhập (import) hoặc xuất (export) trực tiếp tệp Microsoft Word (`.docx`) và Markdown (`.md`).
- **Phương thức chia sẻ:** Hiện mới hỗ trợ chia sẻ qua email của người dùng đã có tài khoản trên hệ thống, chưa có tính năng chia sẻ nhanh bằng liên kết công khai (Public Link).
- **Khả năng mở rộng đa máy chủ (Horizontal Scaling):** Trạng thái phòng cộng tác Yjs hiện lưu trên bộ nhớ RAM của một tiến trình Backend đơn lẻ, chưa gắn tầng trung gian Redis để chạy phân tải trên cụm nhiều máy chủ.

---

## 6.3. Hướng phát triển trong tương lai

Từ nền tảng kiến trúc đã xây dựng, hệ thống có thể tiếp tục nâng cấp theo các hướng giá trị cao sau:

1. **Hỗ trợ Offline-first toàn diện với `y-indexeddb`:** Lưu bền vững trạng thái nhị phân của `Y.Doc` ngay trong `IndexedDB` của trình duyệt kết hợp Progressive Web App (PWA), cho phép người dùng làm việc hoàn toàn ngoại tuyến và tự động đồng bộ CRDT ngay khi có mạng trở lại.
2. **Tích hợp Trợ lý AI soạn thảo & Bộ kiểm tra văn phong tiếng Việt:**
   - Kết nối mô hình ngôn ngữ lớn (LLM API qua luồng SSE Streaming) hỗ trợ tóm tắt, dịch thuật, viết lại câu và sửa lỗi chính tả ngữ cảnh ngay trên đoạn văn bôi đen.
   - Bổ sung bộ kiểm tra quy tắc trình bày tiếng Việt thời gian thực trên ProseMirror Decoration (cảnh báo từ viết tắt, lỗi dấu câu, câu quá dài).
3. **Mở rộng Nhập/Xuất đa định dạng và Chia sẻ liên kết công khai:** Hỗ trợ nhập/xuất tệp `.docx`, `.md`, `.html`; bổ sung tính năng tạo liên kết chia sẻ công khai kèm tùy chọn đặt mật khẩu bảo vệ và thời hạn hiệu lực.
4. **Bình luận gắn neo theo vùng văn bản (Inline Anchored Comments) & Thông báo thời gian thực:** Gắn bình luận trực tiếp vào đoạn chữ được bôi đen kèm nhắc tên `@mention` và trung tâm thông báo trực tuyến.
5. **Mở rộng hạ tầng chịu tải cao:** Tích hợp `@socket.io/redis-adapter` để đồng bộ sự kiện WebSocket giữa nhiều instance NestJS chạy song song và lưu trữ hình ảnh đính kèm lên dịch vụ Object Storage (S3 / MinIO / Cloudinary).

---

## TÀI LIỆU THAM KHẢO

[1] K. Jahns, *"Yjs – Shared Data Types for Building Collaborative Software,"* Yjs Official Documentation, [Trực tuyến]. Địa chỉ: https://docs.yjs.dev/

[2] P. Nicolaescu, K. Jahns, M. Derntl, and R. Klamma, *"Near Real-Time Peer-to-Peer Shared Editing on Extensible Data Types,"* in *Proceedings of the 19th International Conference on Supporting Group Work (GROUP '16)*, ACM, 2016, pp. 39–49. (Giải thuật YATA CRDT nền tảng của Yjs).

[3] M. Shapiro, N. Preguiça, C. Baquero, and M. Zawirski, *"Conflict-Free Replicated Data Types,"* in *Stabilization, Safety, and Security of Distributed Systems (SSS 2011)*, Lecture Notes in Computer Science, vol. 6976, Springer, 2011, pp. 386–400.

[4] Kamil Myśliwiec, *"NestJS – A progressive Node.js framework for building efficient, reliable and scalable server-side applications,"* NestJS Documentation, [Trực tuyến]. Địa chỉ: https://docs.nestjs.com/

[5] Meta Open Source, *"React 19 Official Documentation,"* [Trực tuyến]. Địa chỉ: https://react.dev/

[6] Tiptap GmbH, *"Tiptap Headless Rich-Text Editor & Collaboration Documentation,"* [Trực tuyến]. Địa chỉ: https://tiptap.dev/docs

[7] Marijn Haverbeke, *"ProseMirror Library Guide,"* [Trực tuyến]. Địa chỉ: https://prosemirror.net/docs/guide/

[8] Guillermo Rauch and Contributors, *"Socket.IO v4 Documentation,"* [Trực tuyến]. Địa chỉ: https://socket.io/docs/v4/

[9] TypeORM Contributors, *"TypeORM – ORM for TypeScript and JavaScript,"* [Trực tuyến]. Địa chỉ: https://typeorm.io/

[10] The PostgreSQL Global Development Group, *"PostgreSQL 16 Documentation,"* [Trực tuyến]. Địa chỉ: https://www.postgresql.org/docs/

[11] I. Fette and A. Melnikov, *"The WebSocket Protocol,"* Internet Engineering Task Force (IETF), RFC 6455, Dec. 2011.

[12] M. Jones, J. Bradley, and N. Sakimura, *"JSON Web Token (JWT),"* Internet Engineering Task Force (IETF), RFC 7519, May 2015.

[13] E. W. Myers, *"An O(ND) Difference Algorithm and Its Variations,"* *Algorithmica*, vol. 1, no. 1–4, pp. 251–266, 1986.

