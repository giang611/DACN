# PHẦN MỞ ĐẦU & MỤC LỤC BÁO CÁO ĐỒ ÁN CHUYÊN NGÀNH

## Đề tài: Xây dựng ứng dụng soạn thảo tài liệu trực tuyến hỗ trợ cộng tác thời gian thực (Google Docs)

---

## 1. Mẫu Trang Bìa

```text
TRƯỜNG ĐẠI HỌC ........................................
KHOA CÔNG NGHỆ THÔNG TIN
---------------------------------------

BÁO CÁO ĐỒ ÁN CHUYÊN NGÀNH

ĐỀ TÀI:
XÂY DỰNG ỨNG DỤNG SOẠN THẢO TÀI LIỆU TRỰC TUYẾN
HỖ TRỢ CỘNG TÁC THỜI GIAN THỰC (GOOGLE DOCS)

Giảng viên hướng dẫn : ................................
Sinh viên thực hiện  : ................................
Mã số sinh viên      : ................................
Lớp                  : ................................

Năm 2026
```

---

## 2. Lời Cảm Ơn

Trước hết, em xin gửi lời cảm ơn chân thành và sâu sắc đến quý Thầy, Cô trong Khoa Công nghệ Thông tin đã tận tình truyền đạt những kiến thức nền tảng và chuyên sâu quý báu trong suốt quá trình học tập tại trường.

Đặc biệt, em xin bày tỏ lòng biết ơn sâu sắc tới Giảng viên hướng dẫn — người đã định hướng, góp ý chuyên môn và tạo điều kiện thuận lợi để em hoàn thành tốt Đồ án chuyên ngành với đề tài **"Xây dựng ứng dụng soạn thảo tài liệu trực tuyến hỗ trợ cộng tác thời gian thực (Google Docs)"**.

Mặc dù đã cố gắng hoàn thiện hệ thống và tài liệu báo cáo một cách chỉn chu nhất, do thời gian và kinh nghiệm thực tế còn hạn chế nên đồ án khó tránh khỏi những thiếu sót. Em rất mong nhận được những ý kiến đóng góp quý báu từ quý Thầy, Cô để tiếp tục hoàn thiện và phát triển đề tài tốt hơn trong tương lai.

Em xin chân thành cảm ơn!

---

## 3. Lời Cam Đoan

Em xin cam đoan toàn bộ nội dung báo cáo và mã nguồn của đề tài **"Xây dựng ứng dụng soạn thảo tài liệu trực tuyến hỗ trợ cộng tác thời gian thực (Google Docs)"** là kết quả nghiên cứu, tìm hiểu và thực hiện của bản thân dưới sự hướng dẫn của Giảng viên hướng dẫn. Các tài liệu, thư viện mã nguồn mở và kiến thức tham khảo đều được trích dẫn rõ ràng tại danh mục tài liệu tham khảo.

---

## 4. Tóm Tắt Đồ Án (Abstract)

### Tóm tắt (Tiếng Việt)
Trong bối cảnh chuyển đổi số và xu hướng làm việc từ xa ngày càng phổ biến, nhu cầu soạn thảo, chia sẻ và cộng tác trực tiếp trên cùng một tài liệu theo thời gian thực trở thành yêu cầu thiết yếu đối với cá nhân và tổ chức. Đồ án này tập trung nghiên cứu và xây dựng ứng dụng web **Google Docs** — hệ thống soạn thảo văn bản trực tuyến hỗ trợ nhiều người dùng cùng chỉnh sửa đồng thời mà không xảy ra xung đột dữ liệu.

Hệ thống được phát triển theo kiến trúc Client–Server hiện đại với **React 19, TypeScript, TipTap Editor** ở phía Frontend và **NestJS, TypeORM, PostgreSQL, Socket.IO** ở phía Backend. Để giải quyết bài toán đồng bộ dữ liệu phân tán thời gian thực, ứng dụng áp dụng cấu trúc dữ liệu **CRDT (Conflict-free Replicated Data Types)** thông qua thư viện **Yjs**, đồng thời xây dựng cơ chế quản lý lịch sử phiên bản lai (**Hybrid Snapshot & Unified Diff Patch**) giúp tiết kiệm dung lượng lưu trữ. Ngoài ra, hệ thống cung cấp đầy đủ các chức năng quản lý thư mục lồng nhau, phân quyền chia sẻ (`Owner`, `Editor`, `Viewer`), bình luận trực tuyến, định dạng trang in và xuất tài liệu PDF hỗ trợ tiếng Việt Unicode.

### Abstract (English)
With the rapid growth of digital workspaces and remote collaboration, real-time collaborative document editing has become an essential tool for individuals and teams. This project designs and implements **Google Docs**, a web-based rich-text document editor enabling multiple users to edit the same document concurrently without data conflicts.

The application follows a modern Client–Server architecture built with **React 19, TypeScript, and TipTap Editor** on the frontend, paired with **NestJS, TypeORM, PostgreSQL, and Socket.IO** on the backend. To guarantee eventual consistency across concurrent edits, the system leverages **CRDTs (Conflict-free Replicated Data Types)** via **Yjs**, alongside a **Hybrid Snapshot and Unified Diff Patch** versioning mechanism for storage-efficient version history and restoration. Key features also include nested folder organization, role-based document sharing (`Owner`, `Editor`, `Viewer`), document comments, page layout customization, and Unicode-compatible PDF export.

---

## 5. Cấu Trúc Mục Lục Toàn Báo Cáo

- **Phần mở đầu** (Bìa, Lời cảm ơn, Lời cam đoan, Tóm tắt, Mục lục, Danh mục từ viết tắt)
- **[Chương 1: Tổng quan đề tài](./01-tong-quan-de-tai.md)**
  - 1.1. Đặt vấn đề
  - 1.2. Mục tiêu đề tài
  - 1.3. Đối tượng và phạm vi nghiên cứu
  - 1.4. Khảo sát một số hệ thống thực tế
  - 1.5. Phương pháp thực hiện và bố cục báo cáo
- **[Chương 2: Cơ sở lý thuyết và công nghệ sử dụng](./02-co-so-ly-thuyet.md)**
  - 2.1. Lý thuyết về cộng tác thời gian thực (WebSocket, OT vs CRDT, Yjs)
  - 2.2. Công nghệ phát triển Backend (NestJS, PostgreSQL, TypeORM, JWT, Unified Diff, PDFKit)
  - 2.3. Công nghệ phát triển Frontend (React 19, TypeScript, Vite, TipTap/ProseMirror, Zustand)
- **[Chương 3: Phân tích và đặc tả yêu cầu](./03-phan-tich-dac-ta.md)**
  - 3.1. Xác định tác nhân (Actors)
  - 3.2. Phân tích yêu cầu chức năng và phi chức năng
  - 3.3. Mô hình hóa chức năng (Sơ đồ Use Case & Đặc tả chi tiết)
  - 3.4. Sơ đồ hoạt động (Activity Diagrams)
  - 3.5. Mô hình dữ liệu khái niệm
- **[Chương 4: Thiết kế hệ thống](./04-thiet-ke-he-thong.md)**
  - 4.1. Kiến trúc tổng thể hệ thống
  - 4.2. Thiết kế cơ sở dữ liệu (ERD & Đặc tả bảng)
  - 4.3. Thiết kế RESTful API và sự kiện WebSocket
  - 4.4. Thiết kế cơ chế cộng tác CRDT và lịch sử phiên bản lai (Snapshot + Delta Diff)
  - 4.5. Thiết kế bảo mật và phân quyền
  - 4.6. Thiết kế luồng điều hướng và giao diện người dùng
- **[Chương 5: Cài đặt và kết quả đạt được](./05-cai-dat-trien-khai.md)**
  - 5.1. Môi trường phát triển và cấu trúc mã nguồn
  - 5.2. Triển khai các module chính phía Backend
  - 5.3. Triển khai giao diện và tích hợp TipTap + Yjs phía Frontend
  - 5.4. Hướng dẫn cài đặt và vận hành hệ thống
  - 5.5. Kết quả đạt được và minh họa giao diện ứng dụng
- **[Chương 6: Kết luận và hướng phát triển](./06-ket-luan-huong-phat-trien.md)**
  - 6.1. Kết quả đạt được
  - 6.2. Ưu điểm và hạn chế của hệ thống
  - 6.3. Hướng phát triển trong tương lai
  - Tài liệu tham khảo

---

## 6. Danh Mục Từ Viết Tắt

| Từ viết tắt | Thuật ngữ đầy đủ | Ý nghĩa |
|-------------|------------------|---------|
| **API** | Application Programming Interface | Giao diện lập trình ứng dụng |
| **CRDT** | Conflict-free Replicated Data Type | Kiểu dữ liệu nhân bản không xung đột dùng trong hệ phân tán |
| **CRUD** | Create, Read, Update, Delete | Bốn thao tác dữ liệu cơ bản: Tạo, Đọc, Cập nhật, Xóa |
| **CSDL** | Cơ sở dữ liệu | Hệ thống lưu trữ và tổ chức dữ liệu có cấu trúc |
| **DTO** | Data Transfer Object | Đối tượng vận chuyển và kiểm tra tính hợp lệ dữ liệu đầu vào |
| **ERD** | Entity-Relationship Diagram | Sơ đồ thực thể – mối quan hệ trong thiết kế CSDL |
| **HTML** | HyperText Markup Language | Ngôn ngữ đánh dấu siêu văn bản |
| **HTTP** | HyperText Transfer Protocol | Giao thức truyền tải siêu văn bản |
| **JWT** | JSON Web Token | Chuẩn mở (RFC 7519) tạo mã thông báo xác thực an toàn |
| **ORM** | Object-Relational Mapping | Kỹ thuật ánh xạ đối tượng lập trình sang bảng CSDL quan hệ |
| **OT** | Operational Transformation | Giải thuật biến đổi thao tác trong cộng tác thời gian thực |
| **PDF** | Portable Document Format | Định dạng tài liệu di động chuẩn hóa hiển thị và in ấn |
| **RBAC** | Role-Based Access Control | Kiểm soát truy cập dựa trên vai trò người dùng |
| **REST** | Representational State Transfer | Kiến trúc thiết kế dịch vụ web dựa trên giao thức HTTP |
| **SPA** | Single Page Application | Ứng dụng web đơn trang cập nhật giao diện động |
| **UI / UX** | User Interface / User Experience | Giao diện người dùng / Trải nghiệm người dùng |
| **UUID** | Universally Unique Identifier | Mã định danh duy nhất toàn cầu 128-bit |
| **WS** | WebSocket | Giao thức truyền thông song công (full-duplex) trên kết nối TCP |
| **XSS** | Cross-Site Scripting | Lỗ hổng bảo mật chèn mã kịch bản độc hại vào trang web |

