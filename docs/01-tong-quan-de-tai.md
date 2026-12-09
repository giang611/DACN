# CHƯƠNG 1: TỔNG QUAN ĐỀ TÀI

---

## 1.1. Đặt vấn đề

Trong kỷ nguyên chuyển đổi số hiện nay, phương thức làm việc nhóm, học tập trực tuyến và cộng tác từ xa đã trở thành xu thế tất yếu trong cả môi trường giáo dục lẫn doanh nghiệp. Thay vì soạn thảo văn bản bằng các phần mềm cài đặt cục bộ trên máy tính cá nhân rồi gửi tệp đính kèm qua lại qua email hoặc ứng dụng nhắn tin — vốn dễ dẫn đến tình trạng thất lạc tệp, trùng lặp nhiều bản nháp (`bao-cao-v1`, `bao-cao-final`, `bao-cao-sua-lan-cuoi`) và khó tổng hợp ý kiến — người dùng ngày càng ưu tiên các nền tảng soạn thảo tài liệu trực tuyến ngay trên trình duyệt web.

Tuy nhiên, việc xây dựng một hệ thống soạn thảo văn bản trực tuyến hỗ trợ cộng tác thời gian thực đặt ra nhiều bài toán kỹ thuật phức tạp trong lĩnh vực hệ thống phân tán và phát triển ứng dụng web hiện đại:

1. **Đồng bộ hóa dữ liệu thời gian thực không xung đột:** Khi nhiều người dùng cùng gõ, xóa hoặc định dạng văn bản tại cùng một vị trí trong cùng một thời điểm với độ trễ mạng khác nhau, hệ thống phải đảm bảo mọi máy trạm đều hội tụ về cùng một nội dung nhất quán mà không làm mất chữ hay đảo lộn thứ tự câu.
2. **Quản lý lịch sử phiên bản tiết kiệm dung lượng:** Việc tự động lưu tài liệu liên tục nếu chỉ lưu toàn bộ bản sao văn bản (full snapshot) sau mỗi lần chỉnh sửa sẽ nhanh chóng gây phình đại cơ sở dữ liệu. Do đó, cần một cơ chế kết hợp lưu mốc phiên bản và lưu phần khác biệt (delta diff) hiệu quả.
3. **Bảo mật và phân quyền linh hoạt:** Tài liệu cá nhân và nhóm đòi hỏi kiểm soát chặt chẽ quyền truy cập (`Owner`, `Editor`, `Viewer`) trên cả hai kênh giao tiếp RESTful API và kết nối thời gian thực WebSocket.
4. **Trải nghiệm soạn thảo trực quan:** Người dùng cần một trình soạn thảo phong phú (Rich-Text Editor) hỗ trợ đầy đủ định dạng phông chữ, bảng biểu, hình ảnh, căn lề trang A4, mục lục tự động, tìm kiếm – thay thế và xuất tệp PDF hiển thị chuẩn tiếng Việt.

Xuất phát từ nhu cầu thực tiễn và các thách thức công nghệ nêu trên, đề tài **"Xây dựng ứng dụng soạn thảo tài liệu trực tuyến hỗ trợ cộng tác thời gian thực (Google Docs)"** được lựa chọn thực hiện nhằm nghiên cứu sâu cơ chế đồng bộ CRDT (Yjs), giao tiếp hai chiều qua WebSocket và kiến trúc phát triển web full-stack với NestJS và React.

---

## 1.2. Mục tiêu đề tài

### 1.2.1. Mục tiêu về mặt kiến thức và kỹ thuật
- Nghiên cứu nguyên lý hoạt động của các giải thuật đồng bộ văn bản cộng tác, đặc biệt là cấu trúc dữ liệu **CRDT (Conflict-free Replicated Data Types)** thông qua thư viện **Yjs**.
- Làm chủ kiến trúc phát triển ứng dụng web hiện đại tách biệt Frontend – Backend sử dụng **TypeScript** xuyên suốt: **React 19 + Vite + Zustand + TipTap** ở phía máy khách và **NestJS + TypeORM + PostgreSQL + Socket.IO** ở phía máy chủ.
- Thiết kế và triển khai cơ chế lưu trữ lịch sử phiên bản lai (**Hybrid Snapshot + Unified Diff Patch**) tối ưu hóa dung lượng lưu trữ và cho phép khôi phục tài liệu về bất kỳ thời điểm nào.

### 1.2.2. Mục tiêu về mặt sản phẩm ứng dụng
Xây dựng hoàn chỉnh ứng dụng web **Google Docs** hoạt động ổn định với các nhóm chức năng cốt lõi:
- **Quản lý tài khoản & bảo mật:** Đăng ký, đăng nhập xác thực bằng JWT, cập nhật thông tin hồ sơ cá nhân và đổi mật khẩu.
- **Quản lý tài liệu & thư mục:** Tạo mới, đổi tên, xóa mềm, tìm kiếm tài liệu và tổ chức theo cấu trúc cây thư mục lồng nhau nhiều cấp.
- **Soạn thảo văn bản Rich-Text chuyên nghiệp:** Hỗ trợ phông chữ, cỡ chữ, màu sắc, tiêu đề `H1–H3`, danh sách, bảng có thể kéo giãn, chèn ảnh/liên kết, thước căn lề, khổ giấy dọc/ngang, màu nền trang, mục lục tự động (`Outline`), thống kê từ và hộp thoại Tìm & Thay thế (`Ctrl + F`).
- **Cộng tác thời gian thực:** Nhiều người dùng cùng chỉnh sửa trên một tài liệu đồng thời qua WebSocket + Yjs CRDT, tự động hợp nhất thay đổi khi mất kết nối tạm thời và hiển thị danh sách người dùng đang trực tuyến.
- **Chia sẻ & Bình luận:** Chia sẻ tài liệu theo địa chỉ email với quyền xem (`Viewer`) hoặc chỉnh sửa (`Editor`), thu hồi quyền, thêm/sửa/xóa và đánh dấu giải quyết (`Resolved`) bình luận.
- **Lịch sử phiên bản & Xuất PDF:** Tự động ghi nhận phiên bản kèm thống kê số từ thêm/bớt, đặt tên phiên bản quan trọng, xem trước và khôi phục phiên bản cũ; xuất tài liệu sang tệp PDF chuẩn khổ A4 hỗ trợ phông chữ tiếng Việt Unicode.

---

## 1.3. Đối tượng và phạm vi nghiên cứu

### 1.3.1. Đối tượng sử dụng
| Nhóm đối tượng | Mô tả vai trò |
|----------------|---------------|
| **Chủ sở hữu tài liệu (Owner)** | Người tạo tài liệu, có toàn quyền chỉnh sửa nội dung, tổ chức thư mục, chia sẻ/thu hồi quyền truy cập, khôi phục phiên bản và xóa tài liệu. |
| **Người cộng tác chỉnh sửa (Editor)** | Người dùng được chủ sở hữu chia sẻ quyền chỉnh sửa; có thể tham gia soạn thảo cộng tác thời gian thực, bình luận, xem lịch sử phiên bản và xuất PDF. |
| **Người xem (Viewer)** | Người dùng được chia sẻ quyền chỉ đọc; có thể xem nội dung cập nhật thời gian thực, trao đổi qua khung bình luận và tải bản xuất PDF nhưng không thể sửa nội dung chính. |

### 1.3.2. Phạm vi nghiên cứu và triển khai
- **Phạm vi triển khai:** Ứng dụng hoạt động trên nền tảng trình duyệt web hiện đại (Chrome, Edge, Firefox, Safari), tập trung vào xử lý văn bản Rich-Text, đồng bộ CRDT thời gian thực qua Socket.IO, lưu trữ bền vững trên PostgreSQL và xuất PDF phía máy chủ.
- **Giới hạn hiện tại:** Hệ thống tập trung vào định dạng văn bản tài liệu (chưa bao gồm bảng tính trang tính hay thiết kế trang trình chiếu); chức năng chia sẻ hiện thực hiện thông qua tài khoản email đã đăng ký trên hệ thống.

---

## 1.4. Khảo sát một số hệ thống thực tế

Trước khi tiến hành phân tích và thiết kế, đề tài khảo sát ba nền tảng soạn thảo trực tuyến tiêu biểu hiện nay:

| Tiêu chí | Google Docs (Bản thương mại của Google) | Notion | Etherpad | Định hướng hệ thống xây dựng |
|----------|-----------------------------------------|--------|----------|------------------------------|
| **Mô hình soạn thảo** | Trang giấy chuẩn in ấn (A4/Letter), Rich-Text truyền thống | Dạng khối (Block-based), linh hoạt dạng Wiki | Văn bản phẳng hoặc Rich-Text rất cơ bản | Khung trang giấy chuẩn A4 giống Google Docs, hỗ trợ lề, hướng giấy, thước đo |
| **Cơ chế đồng bộ** | Operational Transformation (OT) độc quyền trên hạ tầng Google | Đồng bộ theo Block kết hợp CRDT | Giải thuật EasySync (dạng OT cho văn bản thuần) | **Yjs CRDT** qua WebSocket (Socket.IO), tự động hợp nhất không xung đột |
| **Quản lý tổ chức** | Thư mục phân cấp trên Google Drive | Trang lồng trong trang (Nested Pages) | Truy cập theo đường dẫn Pad đơn lẻ, không có thư mục | Cây thư mục phân cấp lồng nhau nhiều tầng trực quan |
| **Lịch sử phiên bản** | Lưu chi tiết từng đợt sửa, đặt tên phiên bản | Lưu snapshot theo gói tài khoản | Thanh trượt tua lại toàn bộ thao tác ký tự | **Hybrid Snapshot + Unified Diff Patch** có đặt tên & thống kê từ |
| **Khả năng tự triển khai** | Đóng (SaaS độc quyền) | Đóng (SaaS độc quyền) | Mã nguồn mở, giao diện cũ | Kiến trúc module rõ ràng (NestJS + React), dễ tự chủ triển khai & mở rộng |

**Nhận xét rút ra:** Bằng cách kết hợp giao diện trang giấy quen thuộc của Google Docs với nền tảng trình soạn thảo hiện đại **TipTap (ProseMirror)** và giải thuật **CRDT (Yjs)**, hệ thống vừa mang lại trải nghiệm thân thiện cho người dùng phổ thông, vừa giải quyết triệt để bài toán đồng bộ thời gian thực mà không cần máy chủ biến đổi thao tác phức tạp như OT truyền thống.

---

## 1.5. Phương pháp thực hiện và bố cục báo cáo

### 1.5.1. Phương pháp thực hiện
- **Phương pháp nghiên cứu tài liệu:** Tìm hiểu tài liệu học thuật và tài liệu kỹ thuật chính thức của Yjs CRDT, ProseMirror/TipTap, NestJS, Socket.IO và TypeORM.
- **Phương pháp phân tích & thiết kế hướng đối tượng:** Sử dụng ngôn ngữ mô hình hóa UML (Use Case Diagram, Activity Diagram, Sequence Diagram, Class/Module Diagram) và sơ đồ ERD để chuẩn hóa hệ thống trước khi lập trình.
- **Phương pháp phát triển lặp tăng trưởng (Iterative Development):** Xây dựng lần lượt từ lõi xác thực → quản lý tài liệu/thư mục → trình soạn thảo TipTap → đồng bộ WebSocket/Yjs → bình luận, lịch sử phiên bản và xuất PDF.

### 1.5.2. Bố cục báo cáo
Nội dung báo cáo được tổ chức thành 6 chương chặt chẽ:
- **Chương 1 – Tổng quan đề tài:** Trình bày bối cảnh, lý do chọn đề tài, mục tiêu, phạm vi, khảo sát hiện trạng và phương pháp thực hiện.
- **Chương 2 – Cơ sở lý thuyết và công nghệ sử dụng:** Trình bày nền tảng lý thuyết về cộng tác thời gian thực (WebSocket, so sánh OT và CRDT, Yjs) cùng các công nghệ Backend và Frontend áp dụng.
- **Chương 3 – Phân tích và đặc tả yêu cầu:** Xác định tác nhân, danh sách yêu cầu chức năng/phi chức năng, sơ đồ Use Case, đặc tả chi tiết Use Case và sơ đồ hoạt động.
- **Chương 4 – Thiết kế hệ thống:** Trình bày kiến trúc 3 tầng, thiết kế cơ sở dữ liệu ERD, đặc tả RESTful API & WebSocket Events, thiết kế cơ chế đồng bộ Yjs, cơ chế lịch sử phiên bản lai và bảo mật phân quyền.
- **Chương 5 – Cài đặt và kết quả đạt được:** Trình bày cấu trúc mã nguồn, chi tiết cài đặt các module tiêu biểu sát với mã nguồn thực tế, hướng dẫn vận hành và hình ảnh minh họa sản phẩm.
- **Chương 6 – Kết luận và hướng phát triển:** Đánh giá kết quả đạt được, chỉ ra ưu điểm, hạn chế còn tồn tại và đề xuất lộ trình nâng cấp hệ thống trong tương lai.

