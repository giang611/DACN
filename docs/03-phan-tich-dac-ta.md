# CHƯƠNG 3: PHÂN TÍCH VÀ ĐẶC TẢ YÊU CẦU

---

## 3.1. Xác định tác nhân (Actors)

Hệ thống **Google Docs** phục vụ các nhóm tác nhân tương tác trực tiếp như sau:

| Tác nhân | Mô tả vai trò trong hệ thống |
|----------|------------------------------|
| **Người dùng (Chủ sở hữu – Owner)** | Người dùng đã đăng ký và đăng nhập vào hệ thống; có quyền tạo thư mục, tạo tài liệu mới, toàn quyền chỉnh sửa, chia sẻ quyền truy cập cho người khác, xem/khôi phục lịch sử phiên bản, bình luận, xuất PDF và xóa tài liệu của mình. |
| **Người cộng tác chỉnh sửa (Editor)** | Người dùng đã có tài khoản được chủ sở hữu chia sẻ tài liệu với quyền `editor`; có thể cùng soạn thảo nội dung thời gian thực, bình luận, xem/khôi phục lịch sử phiên bản và xuất tệp PDF, nhưng không có quyền xóa tài liệu hoặc thay đổi danh sách chia sẻ. |
| **Người xem (Viewer)** | Người dùng được chia sẻ tài liệu với quyền `viewer`; chỉ có quyền đọc nội dung tài liệu ở chế độ chỉ xem (read-only), theo dõi cập nhật trực tuyến, tham gia bình luận và xuất tệp PDF. |

---

## 3.2. Phân tích yêu cầu hệ thống

### 3.2.1. Yêu cầu chức năng (Functional Requirements)

| Mã | Tên yêu cầu | Mô tả chi tiết | Mức ưu tiên |
|----|-------------|----------------|-------------|
| **FR-01** | Đăng ký tài khoản | Người dùng đăng ký tài khoản mới bằng họ tên, email và mật khẩu. Hệ thống chuẩn hóa email, kiểm tra trùng lặp và mã hóa mật khẩu bằng `bcrypt`. | Cao |
| **FR-02** | Đăng nhập | Người dùng đăng nhập bằng email và mật khẩu; hệ thống xác thực thông tin và cấp mã JWT Access Token. | Cao |
| **FR-03** | Đăng xuất | Người dùng đăng xuất khỏi hệ thống, xóa phiên lưu trữ token phía trình duyệt và quay về màn hình đăng nhập. | Cao |
| **FR-04** | Quản lý hồ sơ & Đổi mật khẩu | Người dùng xem, cập nhật họ tên, ảnh đại diện (avatar) và đổi mật khẩu sau khi xác minh mật khẩu hiện tại. | Trung bình |
| **FR-05** | Tạo tài liệu mới | Người dùng tạo tài liệu mới từ Dashboard (hoặc ngay trong một thư mục đang chọn) với tiêu đề mặc định `"Tài liệu không có tiêu đề"`. | Cao |
| **FR-06** | Soạn thảo văn bản Rich-Text | Hỗ trợ phông chữ, cỡ chữ, tiêu đề `H1–H3`, in đậm, in nghiêng, gạch chân, gạch ngang, màu chữ, tô sáng (highlight), căn lề, danh sách, bảng kéo giãn cột, liên kết và hình ảnh. | Cao |
| **FR-07** | Đổi tên & Xóa mềm tài liệu | Chủ sở hữu đổi tiêu đề trực tiếp trên trình soạn thảo hoặc từ menu chuột phải trên Dashboard; xóa tài liệu theo cơ chế xóa mềm (`isDeleted = true`). | Cao |
| **FR-08** | Cộng tác thời gian thực | Nhiều người dùng cùng chỉnh sửa một tài liệu đồng thời qua WebSocket và Yjs CRDT; tự động hợp nhất các thay đổi ngoại tuyến ngay khi kết nối lại. | Cao |
| **FR-09** | Hiển thị người dùng trực tuyến | Hiển thị danh sách cộng tác viên đang mở tài liệu theo thời gian thực cùng trạng thái đồng bộ đám mây. | Trung bình |
| **FR-10** | Tự động lưu (Auto-save) | Tự động lưu nội dung sau khi người dùng ngừng gõ (debounce `1.5s`), đồng thời ghi nhận phiên bản thay đổi mà không cần bấm lưu thủ công. | Cao |
| **FR-11** | Chia sẻ & Phân quyền tài liệu | Chủ sở hữu chia sẻ tài liệu qua email với quyền `viewer` hoặc `editor`, xem danh sách người được chia sẻ và thu hồi quyền truy cập bất kỳ lúc nào. | Cao |
| **FR-12** | Quản lý thư mục lồng nhau | Tạo, đổi tên, xóa thư mục; hỗ trợ cây thư mục cha – con nhiều cấp và lọc danh sách tài liệu theo từng thư mục. | Trung bình |
| **FR-13** | Bình luận tài liệu | Thêm bình luận trao đổi trên tài liệu, chỉnh sửa, đánh dấu đã giải quyết (`resolved`) và xóa bình luận. | Trung bình |
| **FR-14** | Lịch sử phiên bản & Khôi phục | Tự động lưu lịch sử phiên bản theo cơ chế Snapshot kết hợp Delta Diff, thống kê số từ thêm/bớt, đặt tên phiên bản, xem trước nội dung cũ và khôi phục phiên bản. | Cao |
| **FR-15** | Xuất tài liệu PDF | Xuất nội dung tài liệu sang tệp PDF khổ A4 phía máy chủ hỗ trợ tiếng Việt Unicode, giữ cấu trúc tiêu đề, đoạn văn, danh sách và hình ảnh. | Trung bình |
| **FR-16** | Tìm kiếm tài liệu | Tìm kiếm và lọc nhanh danh sách tài liệu trên Dashboard theo từ khóa tiêu đề kết hợp với thư mục hiện tại. | Trung bình |
| **FR-17** | Mục lục tự động (Outline) | Tự động trích xuất cấu trúc các thẻ tiêu đề `H1–H3` thành thanh mục lục bên trái, cho phép nhấp để cuộn nhanh tới phần tương ứng. | Thấp |
| **FR-18** | Định dạng trang & Chế độ xem | Hỗ trợ thu phóng (`Zoom`), bật/tắt thước đo (`Ruler`), chỉnh lề trang (`Normal/Narrow/Wide`), xoay giấy dọc/ngang, giãn dòng, đổi màu nền giấy và in ấn. | Thấp |
| **FR-19** | Tìm – Thay thế & Đếm từ | Hỗ trợ hộp thoại Tìm kiếm & Thay thế văn bản (`Ctrl + F`) ngay trong trình soạn thảo cùng bảng thống kê số từ, số ký tự. | Thấp |

---

### 3.2.2. Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã | Phân loại | Yêu cầu | Mô tả tiêu chuẩn kỹ thuật |
|----|-----------|---------|---------------------------|
| **NFR-01** | Hiệu năng | Thời gian phản hồi API | Các thao tác REST API thông thường phản hồi dưới `300ms – 500ms` trong điều kiện vận hành chuẩn. |
| **NFR-02** | Hiệu năng | Độ trễ đồng bộ Real-time | Độ trễ truyền bản cập nhật Yjs giữa các trình duyệt qua WebSocket đạt dưới `200ms`. |
| **NFR-03** | Lưu trữ | Tối ưu lịch sử phiên bản | Sử dụng cơ chế Snapshot định kỳ (mỗi 15 bản) kết hợp Unified Diff Patch và gộp lưu nhanh trong cửa sổ `2 giây` để tránh phình đại CSDL. |
| **NFR-04** | Bảo mật | Mã hóa mật khẩu | Toàn bộ mật khẩu người dùng bắt buộc băm bằng `bcrypt` (`saltRounds = 10`) trước khi lưu vào PostgreSQL. |
| **NFR-05** | Bảo mật | Xác thực thống nhất | Xác thực bằng JWT Access Token trên cả hai kênh: Header `Authorization: Bearer` của REST API và `handshake` của kết nối Socket.IO. |
| **NFR-06** | Bảo mật | Kiểm soát phân quyền | Chỉ chủ sở hữu và người có trong bảng chia sẻ mới truy cập được tài liệu; phân tách nghiêm ngặt quyền `viewer` (chỉ đọc) và `editor` (được sửa). |
| **NFR-07** | Bảo mật | An toàn dữ liệu đầu vào | Dữ liệu request được kiểm tra qua `ValidationPipe` (`class-validator`), truy vấn CSDL tham số hóa qua TypeORM chống SQL Injection. |
| **NFR-08** | Độ tin cậy | Chịu lỗi gián đoạn mạng | Khi mất kết nối tạm thời, trình soạn thảo vẫn giữ trạng thái `Y.Doc` cục bộ và tự động hợp nhất (`clientState`) lên phòng cộng tác khi có mạng lại. |
| **NFR-09** | Khả dụng | Tương thích trình duyệt | Hoạt động tốt trên các trình duyệt hiện đại: Google Chrome, Microsoft Edge, Mozilla Firefox và Safari, hỗ trợ giao diện đáp ứng (Responsive). |
| **NFR-10** | Bảo trì | Kiến trúc hướng Module | Toàn bộ mã nguồn viết bằng TypeScript tĩnh, phân tách rõ từng module nghiệp vụ độc lập trên NestJS và Component/Store trên React. |

---

## 3.3. Mô hình hóa chức năng (Sơ đồ Use Case)

### 3.3.1. Sơ đồ Use Case tổng quát

```mermaid
graph TB
    subgraph "Hệ thống Google Docs"
        UC1["Đăng ký tài khoản"]
        UC2["Đăng nhập / Đăng xuất"]
        UC3["Quản lý hồ sơ & Đổi mật khẩu"]
        UC4["Quản lý thư mục lồng nhau"]
        UC5["Tạo, đổi tên, xóa tài liệu"]
        UC6["Tìm kiếm tài liệu"]
        UC7["Soạn thảo Rich-Text & Định dạng trang"]
        UC8["Cộng tác thời gian thực (Yjs CRDT)"]
        UC9["Chia sẻ & Phân quyền tài liệu"]
        UC10["Bình luận & Giải quyết bình luận"]
        UC11["Xem, đặt tên & Khôi phục phiên bản"]
        UC12["Xuất tài liệu PDF"]
        UC13["Tự động lưu & Ghi phiên bản"]
    end

    Owner(("Chủ sở hữu\n(Owner)"))
    Collab(("Người cộng tác\n(Editor / Viewer)"))

    Owner --> UC1
    Owner --> UC2
    Owner --> UC3
    Owner --> UC4
    Owner --> UC5
    Owner --> UC6
    Owner --> UC7
    Owner --> UC8
    Owner --> UC9
    Owner --> UC10
    Owner --> UC11
    Owner --> UC12

    Collab --> UC2
    Collab --> UC6
    Collab --> UC8
    Collab --> UC10
    Collab --> UC11
    Collab --> UC12

    UC8 -.->|"«include»"| UC7
    UC7 -.->|"«include»"| UC13
```

### 3.3.2. Phân nhóm chức năng Use Case

```mermaid
graph LR
    subgraph "Nhóm Tài khoản"
        A1["Đăng ký"]
        A2["Đăng nhập / Đăng xuất"]
        A3["Cập nhật hồ sơ"]
        A4["Đổi mật khẩu"]
    end

    subgraph "Nhóm Quản lý & Tổ chức"
        B1["Tạo / Đổi tên / Xóa tài liệu"]
        B2["Cây thư mục đa cấp"]
        B3["Tìm kiếm theo tiêu đề"]
    end

    subgraph "Nhóm Soạn thảo & Cộng tác"
        C1["Rich-Text, Bảng, Ảnh, Outline"]
        C2["Định dạng trang, Tìm & Thay thế"]
        C3["Đồng bộ thời gian thực Yjs"]
        C4["Chia sẻ Viewer / Editor"]
        C5["Bình luận & Đánh dấu Resolved"]
    end

    subgraph "Nhóm Phiên bản & Xuất bản"
        D1["Lịch sử Snapshot / Delta Diff"]
        D2["Đặt tên & Khôi phục phiên bản"]
        D3["Xuất tệp PDF tiếng Việt"]
    end
```

---

### 3.3.3. Đặc tả chi tiết các Use Case cốt lõi

#### 1) Đặc tả UC-02: Đăng nhập hệ thống

| Thuộc tính | Nội dung mô tả |
|------------|----------------|
| **Mã & Tên Use Case** | **UC-02: Đăng nhập hệ thống** |
| **Tác nhân** | Người dùng |
| **Mô tả** | Người dùng sử dụng email và mật khẩu đã đăng ký để xác thực và truy cập vào không gian quản lý tài liệu. |
| **Điều kiện tiên quyết** | Người dùng đã có tài khoản trên hệ thống và hiện chưa đăng nhập. |
| **Luồng sự kiện chính** | 1. Người dùng truy cập màn hình `/login`.<br>2. Người dùng nhập địa chỉ email và mật khẩu, sau đó nhấn nút **"Đăng nhập"**.<br>3. Hệ thống chuẩn hóa email (chữ thường, cắt khoảng trắng) và kiểm tra định dạng hợp lệ.<br>4. Hệ thống truy vấn người dùng theo email và đối chiếu mật khẩu bằng `bcrypt.compare`.<br>5. Hệ thống ký phát mã JWT Access Token chứa `{ sub: user.id, email }` và trả về kèm thông tin hồ sơ.<br>6. Trình duyệt lưu token vào `localStorage`, cập nhật `authStore` và chuyển hướng tới trang **Dashboard**. |
| **Luồng ngoại lệ** | - **3a.** Dữ liệu rỗng hoặc sai định dạng email → Hiển thị thông báo yêu cầu kiểm tra lại thông tin.<br>- **4a.** Email không tồn tại hoặc mật khẩu không khớp → Trả về mã lỗi `401 Unauthorized` với thông báo *"Email hoặc mật khẩu không chính xác"*. |
| **Kết quả sau cùng** | Người dùng đăng nhập thành công và có phiên làm việc hợp lệ cho cả REST API và WebSocket. |

#### 2) Đặc tả UC-05: Tạo tài liệu mới

| Thuộc tính | Nội dung mô tả |
|------------|----------------|
| **Mã & Tên Use Case** | **UC-05: Tạo tài liệu mới** |
| **Tác nhân** | Người dùng (Owner) |
| **Mô tả** | Người dùng khởi tạo một tài liệu văn bản mới trên hệ thống (ở thư mục gốc hoặc trong thư mục đang chọn). |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập hợp lệ. |
| **Luồng sự kiện chính** | 1. Tại trang Dashboard (hoặc menu Tệp trong Editor), người dùng nhấn nút **"Tạo mới"**.<br>2. Client gửi yêu cầu `POST /api/documents` kèm tiêu đề mặc định `"Tài liệu không có tiêu đề"` và `folderId` hiện hành (nếu có).<br>3. Hệ thống lưu bản ghi tài liệu mới vào bảng `documents` với `ownerId` là người dùng hiện tại.<br>4. Hệ thống đồng thời ghi nhận phiên bản khởi tạo số `#1` (`snapshot`) vào bảng `document_versions`.<br>5. Trình duyệt tự động điều hướng sang màn hình soạn thảo `/document/:id`. |
| **Luồng ngoại lệ** | - **3a.** Thư mục đích không tồn tại hoặc không thuộc quyền sở hữu → Báo lỗi không tìm thấy thư mục. |
| **Kết quả sau cùng** | Tài liệu mới được khởi tạo trong CSDL và sẵn sàng cho phiên soạn thảo thời gian thực. |

#### 3) Đặc tả UC-08: Cộng tác chỉnh sửa tài liệu thời gian thực

| Thuộc tính | Nội dung mô tả |
|------------|----------------|
| **Mã & Tên Use Case** | **UC-08: Cộng tác chỉnh sửa tài liệu thời gian thực** |
| **Tác nhân** | Nhiều người dùng (Owner / Editor; Viewer ở chế độ xem trực tuyến) |
| **Mô tả** | Nhiều người dùng mở và chỉnh sửa cùng một tài liệu đồng thời; mọi thao tác được đồng bộ tức thì và tự động giải quyết xung đột bằng Yjs CRDT. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập và có quyền truy cập hợp lệ đối với tài liệu. |
| **Luồng sự kiện chính** | 1. Người dùng mở trang `/document/:id`; Client khởi tạo đối tượng `Y.Doc` và mở kết nối Socket.IO kèm JWT token.<br>2. `CollaborationGateway` xác thực JWT và tiếp nhận sự kiện `joinDocument` từ Client.<br>3. Server kiểm tra quyền truy cập tài liệu, đưa socket vào phòng `documentId`, cập nhật danh sách người đang online và gửi sự kiện `documentState` (chứa nội dung và mảng byte `yjsState` hiện tại) về cho Client.<br>4. Server phát sự kiện `userJoined` tới các thành viên khác trong phòng để cập nhật thanh hiển thị cộng tác viên.<br>5. Khi một Editor gõ hoặc định dạng văn bản, TipTap cập nhật `Y.Doc` cục bộ và phát sinh mảng byte cập nhật nhị phân `yjsUpdate` gửi lên Server.<br>6. Server áp dụng bản cập nhật vào `Y.Doc` của phòng và phát tán (`broadcast`) sự kiện `yjsUpdate` sang tất cả Client còn lại trong phòng.<br>7. Các Client khác nhận `yjsUpdate`, Yjs tự động hợp nhất không xung đột và cập nhật giao diện TipTap ngay lập tức.<br>8. Sau `1.5 giây` ngừng gõ, hệ thống tự động gọi `PUT /api/documents/:id` để lưu bền vững nội dung HTML và lịch sử phiên bản xuống PostgreSQL. |
| **Luồng ngoại lệ** | - **2a.** Token không hợp lệ hoặc người dùng không được chia sẻ tài liệu → Server phát sự kiện `error` và từ chối vào phòng.<br>- **5a.** Mất mạng tạm thời khi đang gõ → Thay đổi vẫn lưu trong `Y.Doc` cục bộ; ngay khi Socket.IO kết nối lại, Client gửi kèm `clientState` trong `joinDocument` để Server gộp và đồng bộ cho cả phòng. |
| **Kết quả sau cùng** | Tất cả người dùng đang mở tài liệu luôn nhìn thấy cùng một nội dung đồng nhất và dữ liệu được lưu an toàn vào CSDL. |

#### 4) Đặc tả UC-09: Chia sẻ và phân quyền tài liệu

| Thuộc tính | Nội dung mô tả |
|------------|----------------|
| **Mã & Tên Use Case** | **UC-09: Chia sẻ và phân quyền tài liệu** |
| **Tác nhân** | Chủ sở hữu tài liệu (Owner) |
| **Mô tả** | Chủ sở hữu cấp quyền xem (`viewer`) hoặc chỉnh sửa (`editor`) tài liệu cho tài khoản khác qua email, hoặc thu hồi quyền đã cấp. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập và là `Owner` của tài liệu. |
| **Luồng sự kiện chính** | 1. Người dùng mở hộp thoại **"Chia sẻ"** từ trang Dashboard hoặc thanh tiêu đề của trang Editor.<br>2. Hệ thống gọi `GET /api/shares/:documentId` để hiển thị danh sách những người đang được chia sẻ.<br>3. Chủ sở hữu nhập email người nhận, chọn quyền **"Người xem (Viewer)"** hoặc **"Người chỉnh sửa (Editor)"** và nhấn **"Chia sẻ"**.<br>4. Server kiểm tra quyền sở hữu tài liệu, tìm tài khoản người nhận theo email và lưu/cập nhật bản ghi vào bảng `document_shares`.<br>5. Giao diện cập nhật danh sách chia sẻ ngay lập tức. |
| **Luồng ngoại lệ** | - **4a.** Email người nhận chưa đăng ký tài khoản trên hệ thống → Báo lỗi `404` không tìm thấy người dùng.<br>- **4b.** Người dùng tự nhập email của chính mình → Hệ thống từ chối vì đã là chủ sở hữu.<br>- **2a.** Chủ sở hữu nhấn nút thu hồi bên cạnh một người trong danh sách → Gọi `DELETE /api/shares/:id` để xóa quyền truy cập. |
| **Kết quả sau cùng** | Quyền truy cập tài liệu được cập nhật chính xác theo vai trò đã chỉ định. |

#### 5) Đặc tả UC-10: Bình luận và giải quyết bình luận

| Thuộc tính | Nội dung mô tả |
|------------|----------------|
| **Mã & Tên Use Case** | **UC-10: Bình luận trên tài liệu** |
| **Tác nhân** | Owner, Editor, Viewer |
| **Mô tả** | Người dùng trao đổi ý kiến trên tài liệu thông qua thanh bên Bình luận và đánh dấu hoàn tất khi vấn đề đã được xử lý. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập và có quyền truy cập tài liệu. |
| **Luồng sự kiện chính** | 1. Tại trang Editor, người dùng mở **Sidebar Bình luận** ở cạnh phải.<br>2. Hệ thống tải danh sách bình luận qua `GET /api/comments?documentId=...`.<br>3. Người dùng nhập nội dung góp ý và nhấn gửi (`POST /api/comments`).<br>4. Hệ thống lưu bình luận kèm thông tin tác giả và thời gian tạo, hiển thị lên đầu danh sách.<br>5. Khi góp ý đã được xử lý, người dùng nhấn nút đánh dấu giải quyết (`PUT /api/comments/:id` với `resolved: true`). |
| **Luồng ngoại lệ** | - **3a.** Nội dung bình luận để trống → Vô hiệu hóa nút gửi.<br>- **5a.** Người dùng muốn sửa hoặc xóa bình luận của mình → Thực hiện cập nhật nội dung hoặc gọi `DELETE /api/comments/:id`. |
| **Kết quả sau cùng** | Các trao đổi góp ý được lưu trữ gắn liền với tài liệu cùng trạng thái xử lý rõ ràng. |

#### 6) Đặc tả UC-11: Quản lý và khôi phục lịch sử phiên bản

| Thuộc tính | Nội dung mô tả |
|------------|----------------|
| **Mã & Tên Use Case** | **UC-11: Xem, đặt tên và khôi phục lịch sử phiên bản** |
| **Tác nhân** | Owner, Editor |
| **Mô tả** | Người dùng tra cứu danh sách các mốc chỉnh sửa trước đó của tài liệu, đặt tên cho các mốc quan trọng, xem lại nội dung cũ và khôi phục khi cần. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập và có quyền truy cập tài liệu; tài liệu có ít nhất một phiên bản đã lưu. |
| **Luồng sự kiện chính** | 1. Người dùng nhấn nút **"Lịch sử phiên bản"** trên thanh công cụ của trang Editor.<br>2. Hệ thống gọi `GET /api/documents/:documentId/versions` trả về danh sách phiên bản gồm số thứ tự, tác giả, thời gian, nhãn tên và thống kê thay đổi (`+X từ, -Y từ`).<br>3. Người dùng chọn một phiên bản bất kỳ; Server tái tạo nội dung đầy đủ từ mốc `snapshot` gần nhất kết hợp chuỗi các bản vá `delta` (`GET .../versions/:versionId`) để hiển thị bản xem trước.<br>4. Người dùng có thể đặt tên ghi nhớ cho phiên bản (`PATCH .../versions/:versionId/name`).<br>5. Nếu muốn quay lại phiên bản đó, người dùng nhấn **"Khôi phục phiên bản này"** (`POST .../versions/:versionId/restore`).<br>6. Server cập nhật lại nội dung tài liệu về bản đã chọn, đồng thời tự động tạo một phiên bản mới ghi chú *"Khôi phục từ phiên bản #N"* để đảm bảo không bao giờ mất dấu lịch sử. |
| **Luồng ngoại lệ** | - **5a.** Người dùng chỉ có quyền `Viewer` → Không được phép thực hiện thao tác khôi phục nội dung tài liệu. |
| **Kết quả sau cùng** | Tài liệu được khôi phục chính xác về trạng thái phiên bản mong muốn và đồng bộ lại trên trình soạn thảo. |

#### 7) Đặc tả UC-12: Xuất tài liệu sang PDF

| Thuộc tính | Nội dung mô tả |
|------------|----------------|
| **Mã & Tên Use Case** | **UC-12: Xuất tài liệu sang định dạng PDF** |
| **Tác nhân** | Owner, Editor, Viewer |
| **Mô tả** | Người dùng kết xuất nội dung tài liệu hiện hành thành tệp PDF chuẩn khổ A4 để lưu trữ hoặc in ấn. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập và có quyền truy cập tài liệu. |
| **Luồng sự kiện chính** | 1. Trên trang Editor, người dùng nhấn nút **"Tải PDF"**.<br>2. Client gửi yêu cầu `GET /api/export/:documentId/pdf` kèm JWT token.<br>3. `ExportService` truy xuất tài liệu, nạp phông chữ TrueType hỗ trợ tiếng Việt Unicode, phân tách các khối HTML (`h1–h3`, `p`, `li`, `blockquote`, `pre`, `img`) và dựng trang A4 bằng `PDFKit`.<br>4. Server trả về luồng dữ liệu nhị phân với kiểu `application/pdf`.<br>5. Trình duyệt tự động tải tệp `.pdf` về máy người dùng. |
| **Luồng ngoại lệ** | - **3a.** Tài liệu không tồn tại → Trả về mã lỗi `404 Not Found` và thông báo lỗi trên giao diện. |
| **Kết quả sau cùng** | Người dùng nhận được tệp PDF hoàn chỉnh hiển thị đúng tiếng Việt và bố cục nội dung của tài liệu. |

---

## 3.4. Sơ đồ hoạt động (Activity Diagrams)

### 3.4.1. Sơ đồ hoạt động — Luồng đăng nhập và xác thực JWT

```mermaid
flowchart TD
    Start(("Bắt đầu")) --> A["Mở trang Đăng nhập (/login)"]
    A --> B["Nhập Email và Mật khẩu"]
    B --> C["Nhấn nút Đăng nhập"]
    C --> D{"Kiểm tra định dạng\n(ValidationPipe)"}
    D -->|Không hợp lệ| E["Hiển thị thông báo lỗi đầu vào"]
    E --> B
    D -->|Hợp lệ| F["Tìm User theo email đã chuẩn hóa\n& đối chiếu bcrypt.compare()"]
    F -->|Sai email hoặc mật khẩu| G["Trả về 401 Unauthorized:\nEmail hoặc mật khẩu không chính xác"]
    G --> B
    F -->|Khớp thông tin| H["Ký phát JWT Access Token\n{ sub: user.id, email }"]
    H --> I["Lưu token vào localStorage\n& cập nhật Zustand authStore"]
    I --> J["Chuyển hướng tới Dashboard (/)"]
    J --> End(("Kết thúc"))
```

### 3.4.2. Sơ đồ hoạt động — Luồng cộng tác thời gian thực & tự động lưu

```mermaid
flowchart TD
    Start(("Bắt đầu")) --> A["Mở tài liệu (/document/:id)"]
    A --> B["Khởi tạo Y.Doc & kết nối Socket.IO kèm JWT"]
    B --> C{"Xác thực JWT &\nQuyền truy cập?"}
    C -->|Từ chối| Err["Phát sự kiện error &\nQuay về Dashboard"]
    Err --> End(("Kết thúc"))

    C -->|Hợp lệ| D["Vào Room documentId\n(Hợp nhất clientState nếu vừa rớt mạng)"]
    D --> E["Nhận documentState (content, yjsState, users)\n& hiển thị lên TipTap Editor"]

    E --> Loop{"Lắng nghe sự kiện"}
    Loop -->|"Người dùng gõ/sửa local"| L1["Y.Doc sinh bản cập nhật nhị phân\n& gửi sự kiện yjsUpdate lên Server"]
    L1 --> L2["Server cập nhật Y.Doc của Room\n& broadcast cho các Client khác"]
    L2 --> L3["Sau 1.5s ngừng gõ: gọi PUT /api/documents/:id\nLưu HTML & ghi nhận Version (Snapshot/Delta)"]
    L3 --> Loop

    Loop -->|"Nhận yjsUpdate từ người khác"| R1["Yjs tự động merge CRDT không xung đột\n& cập nhật giao diện TipTap"]
    R1 --> Loop

    Loop -->|"Người dùng đóng trang"| Leave["Gửi leaveDocument / Ngắt kết nối\nCập nhật danh sách online cho Room"]
    Leave --> End
```

---

## 3.5. Mô hình dữ liệu khái niệm

Ở mức khái niệm nghiệp vụ, hệ thống bao gồm **6 thực thể cốt lõi** có mối liên kết chặt chẽ với nhau:

| Thực thể | Vai trò nghiệp vụ trong hệ thống |
|----------|----------------------------------|
| **USERS** | Quản lý định danh, thông tin đăng nhập đã băm và hồ sơ hiển thị (họ tên, ảnh đại diện) của người dùng. |
| **FOLDERS** | Tổ chức không gian lưu trữ cá nhân theo cấu trúc cây phân cấp thông qua quan hệ tự tham chiếu (`parent_id`). |
| **DOCUMENTS** | Thực thể trung tâm lưu trữ tiêu đề, nội dung Rich-Text của tài liệu, trạng thái xóa mềm, gắn với chủ sở hữu và thư mục chứa. |
| **DOCUMENT_SHARES** | Thực thể trung gian thể hiện việc cấp quyền cộng tác (`viewer` hoặc `editor`) của một tài liệu cho người dùng khác, ghi nhận cả người nhận lẫn người chia sẻ. |
| **COMMENTS** | Lưu trữ các ý kiến thảo luận gắn với từng tài liệu và tác giả bình luận, kèm cờ trạng thái đã giải quyết (`resolved`). |
| **DOCUMENT_VERSIONS** | Lưu trữ chuỗi lịch sử tiến hóa của tài liệu theo thời gian, phân loại rõ bản chụp đầy đủ (`snapshot`) và bản chênh lệch (`delta`) cùng tóm tắt thay đổi. |

