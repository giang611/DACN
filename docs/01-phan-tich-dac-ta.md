# PHÂN TÍCH VÀ ĐẶC TẢ YÊU CẦU

## Dự án: VietDocs - Ứng dụng soạn thảo tài liệu trực tuyến

---

## 1. Giới thiệu

### 1.1. Mục đích

Tài liệu này trình bày kết quả phân tích và đặc tả yêu cầu cho hệ thống **VietDocs** — một ứng dụng web soạn thảo tài liệu trực tuyến hỗ trợ cộng tác thời gian thực, tương tự Google Docs. Hệ thống cho phép nhiều người dùng cùng chỉnh sửa một tài liệu đồng thời, quản lý tài liệu theo thư mục, chia sẻ tài liệu với các quyền khác nhau, bình luận, và xuất tài liệu sang định dạng PDF.

Mục đích của tài liệu là xác định rõ ràng các yêu cầu chức năng và phi chức năng, làm cơ sở cho các giai đoạn thiết kế, cài đặt và kiểm thử tiếp theo.

### 1.2. Phạm vi

Hệ thống VietDocs bao gồm các phạm vi sau:

- **Quản lý tài khoản người dùng**: Đăng ký, đăng nhập, quản lý thông tin cá nhân.
- **Quản lý tài liệu**: Tạo mới, chỉnh sửa, xóa, tìm kiếm tài liệu.
- **Soạn thảo văn bản**: Hỗ trợ rich-text editing với đầy đủ định dạng (in đậm, in nghiêng, tiêu đề, danh sách, bảng, hình ảnh...).
- **Cộng tác thời gian thực**: Nhiều người dùng chỉnh sửa đồng thời trên cùng một tài liệu với đồng bộ hóa qua CRDT (Yjs).
- **Quản lý thư mục**: Tổ chức tài liệu theo cấu trúc thư mục.
- **Chia sẻ tài liệu**: Chia sẻ với quyền xem (viewer) hoặc chỉnh sửa (editor).
- **Bình luận**: Thêm, sửa, xóa bình luận trên tài liệu.
- **Lịch sử phiên bản**: Xem và khôi phục các phiên bản trước của tài liệu.
- **Xuất PDF**: Xuất tài liệu sang định dạng PDF.
- **Tìm kiếm**: Tìm kiếm tài liệu theo tiêu đề và nội dung.

### 1.3. Đối tượng sử dụng

| Đối tượng | Mô tả |
|-----------|-------|
| **Người dùng cuối (End User)** | Cá nhân sử dụng hệ thống để tạo, chỉnh sửa và quản lý tài liệu. Bao gồm sinh viên, nhân viên văn phòng, freelancer... |
| **Người cộng tác (Collaborator)** | Người dùng được chia sẻ quyền truy cập tài liệu (xem hoặc chỉnh sửa) bởi chủ sở hữu tài liệu. |
| **Quản trị viên hệ thống (Admin)** | Người quản trị và vận hành hệ thống (phạm vi mở rộng trong tương lai). |

### 1.4. Tài liệu tham khảo

- Google Docs (docs.google.com) — Ứng dụng tham chiếu chính
- Yjs Documentation (https://docs.yjs.dev/)
- TipTap Editor Documentation (https://tiptap.dev/docs)
- NestJS Documentation (https://docs.nestjs.com/)

---

## 2. Phân tích yêu cầu

### 2.1. Yêu cầu chức năng (Functional Requirements)

| Mã | Yêu cầu | Mô tả chi tiết | Mức ưu tiên |
|----|----------|-----------------|-------------|
| FR-01 | Đăng ký tài khoản | Người dùng có thể đăng ký tài khoản mới bằng email, mật khẩu và họ tên. Hệ thống kiểm tra tính hợp lệ của email và độ mạnh mật khẩu. | Cao |
| FR-02 | Đăng nhập | Người dùng đăng nhập bằng email và mật khẩu. Hệ thống xác thực và cấp JWT token. | Cao |
| FR-03 | Đăng xuất | Người dùng có thể đăng xuất khỏi hệ thống, hủy phiên làm việc hiện tại. | Cao |
| FR-04 | Quản lý hồ sơ cá nhân | Người dùng có thể xem và cập nhật thông tin cá nhân (họ tên, avatar). | Trung bình |
| FR-05 | Tạo tài liệu mới | Người dùng có thể tạo tài liệu mới với tiêu đề mặc định hoặc tùy chỉnh. | Cao |
| FR-06 | Chỉnh sửa tài liệu | Người dùng có thể chỉnh sửa nội dung tài liệu với các công cụ rich-text editing (in đậm, in nghiêng, gạch chân, tiêu đề H1-H6, danh sách, bảng, link, hình ảnh, code block...). | Cao |
| FR-07 | Xóa tài liệu | Chủ sở hữu có thể xóa tài liệu. Tài liệu bị xóa sẽ chuyển vào thùng rác trước khi xóa vĩnh viễn. | Cao |
| FR-08 | Cộng tác thời gian thực | Nhiều người dùng có thể chỉnh sửa cùng một tài liệu đồng thời. Các thay đổi được đồng bộ hóa real-time qua WebSocket và CRDT (Yjs). Hiển thị con trỏ và vùng chọn của người dùng khác. | Cao |
| FR-09 | Chia sẻ tài liệu | Chủ sở hữu có thể chia sẻ tài liệu với người dùng khác bằng email, với quyền xem (viewer) hoặc chỉnh sửa (editor). Có thể thu hồi quyền chia sẻ. | Cao |
| FR-10 | Quản lý thư mục | Người dùng có thể tạo, đổi tên, xóa thư mục. Di chuyển tài liệu giữa các thư mục. Hỗ trợ thư mục lồng nhau. | Trung bình |
| FR-11 | Bình luận tài liệu | Người dùng có thể thêm bình luận trên tài liệu, trả lời bình luận, chỉnh sửa và xóa bình luận của mình. | Trung bình |
| FR-12 | Lịch sử phiên bản | Hệ thống tự động lưu các phiên bản của tài liệu. Người dùng có thể xem danh sách phiên bản, xem nội dung phiên bản cũ và khôi phục phiên bản trước. | Trung bình |
| FR-13 | Xuất PDF | Người dùng có thể xuất tài liệu hiện tại sang định dạng PDF và tải về máy. | Trung bình |
| FR-14 | Tìm kiếm tài liệu | Người dùng có thể tìm kiếm tài liệu theo tiêu đề. Kết quả tìm kiếm hiển thị danh sách tài liệu phù hợp. | Trung bình |
| FR-15 | Danh sách tài liệu gần đây | Hệ thống hiển thị danh sách tài liệu được truy cập gần đây trên trang chủ (dashboard). | Thấp |
| FR-16 | Đổi tên tài liệu | Người dùng có thể thay đổi tiêu đề tài liệu trực tiếp trên giao diện soạn thảo. | Cao |
| FR-17 | Tự động lưu | Hệ thống tự động lưu nội dung tài liệu khi người dùng chỉnh sửa, không cần thao tác lưu thủ công. | Cao |
| FR-18 | Hiển thị trạng thái người dùng online | Trong chế độ cộng tác, hiển thị danh sách người dùng đang truy cập tài liệu cùng avatar/tên. | Trung bình |

### 2.2. Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã | Loại | Yêu cầu | Mô tả chi tiết |
|----|------|----------|-----------------|
| NFR-01 | Hiệu năng | Thời gian phản hồi API | API phải phản hồi trong vòng 500ms cho các request thông thường (CRUD operations). |
| NFR-02 | Hiệu năng | Độ trễ real-time | Độ trễ đồng bộ hóa giữa các client trong chế độ cộng tác phải dưới 200ms trong điều kiện mạng bình thường. |
| NFR-03 | Hiệu năng | Khả năng chịu tải | Hệ thống hỗ trợ tối thiểu 100 người dùng đồng thời và 10 người cộng tác trên cùng một tài liệu. |
| NFR-04 | Bảo mật | Mã hóa mật khẩu | Mật khẩu người dùng phải được mã hóa bằng bcrypt trước khi lưu vào cơ sở dữ liệu. |
| NFR-05 | Bảo mật | Xác thực JWT | Sử dụng JSON Web Token (JWT) để xác thực. Access token có thời hạn 24 giờ. Refresh token có thời hạn 7 ngày. |
| NFR-06 | Bảo mật | Phân quyền truy cập | Chỉ chủ sở hữu và người được chia sẻ mới có thể truy cập tài liệu. Phân biệt quyền viewer/editor. |
| NFR-07 | Bảo mật | Phòng chống tấn công | Hệ thống phải phòng chống XSS, SQL Injection, CSRF. Input phải được validate và sanitize. |
| NFR-08 | Khả dụng | Uptime | Hệ thống đạt uptime tối thiểu 99% trong điều kiện vận hành bình thường. |
| NFR-09 | Khả dụng | Tương thích trình duyệt | Hỗ trợ các trình duyệt: Chrome (v90+), Firefox (v88+), Safari (v14+), Edge (v90+). |
| NFR-10 | Khả năng mở rộng | Kiến trúc module | Hệ thống được thiết kế theo kiến trúc module, cho phép thêm tính năng mới mà không ảnh hưởng đến các module hiện có. |
| NFR-11 | Khả năng sử dụng | Giao diện thân thiện | Giao diện trực quan, dễ sử dụng, phù hợp với người dùng không chuyên kỹ thuật. Hỗ trợ responsive design. |
| NFR-12 | Bảo trì | Mã nguồn | Mã nguồn tuân thủ coding convention, sử dụng TypeScript cho type safety, có comment đầy đủ. |

---

## 3. Sơ đồ Use Case

### 3.1. Sơ đồ Use Case tổng quan

```mermaid
graph TB
    subgraph "Hệ thống VietDocs"
        UC1["Đăng ký tài khoản"]
        UC2["Đăng nhập"]
        UC3["Đăng xuất"]
        UC4["Quản lý hồ sơ"]
        UC5["Tạo tài liệu"]
        UC6["Chỉnh sửa tài liệu"]
        UC7["Xóa tài liệu"]
        UC8["Đổi tên tài liệu"]
        UC9["Tìm kiếm tài liệu"]
        UC10["Chia sẻ tài liệu"]
        UC11["Cộng tác real-time"]
        UC12["Bình luận"]
        UC13["Xem lịch sử phiên bản"]
        UC14["Khôi phục phiên bản"]
        UC15["Xuất PDF"]
        UC16["Quản lý thư mục"]
        UC17["Xem tài liệu gần đây"]
        UC18["Tự động lưu"]
    end

    User(("👤 Người dùng"))
    System(("⚙️ Hệ thống"))

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC10
    User --> UC11
    User --> UC12
    User --> UC13
    User --> UC14
    User --> UC15
    User --> UC16
    User --> UC17

    System --> UC18
    UC11 -.->|"«include»"| UC6
    UC14 -.->|"«include»"| UC13
    UC6 -.->|"«include»"| UC18
```

### 3.2. Phân nhóm Use Case

```mermaid
graph LR
    subgraph "Quản lý tài khoản"
        A1["Đăng ký"]
        A2["Đăng nhập"]
        A3["Đăng xuất"]
        A4["Quản lý hồ sơ"]
    end

    subgraph "Quản lý tài liệu"
        B1["Tạo tài liệu"]
        B2["Chỉnh sửa tài liệu"]
        B3["Xóa tài liệu"]
        B4["Đổi tên tài liệu"]
        B5["Tìm kiếm tài liệu"]
        B6["Xem tài liệu gần đây"]
    end

    subgraph "Cộng tác"
        C1["Chia sẻ tài liệu"]
        C2["Cộng tác real-time"]
        C3["Bình luận"]
    end

    subgraph "Phiên bản & Xuất"
        D1["Xem lịch sử phiên bản"]
        D2["Khôi phục phiên bản"]
        D3["Xuất PDF"]
    end

    subgraph "Tổ chức"
        E1["Quản lý thư mục"]
    end
```

---

## 4. Đặc tả Use Case chi tiết

### 4.1. UC-02: Đăng nhập

| Thuộc tính | Mô tả |
|------------|-------|
| **Mã Use Case** | UC-02 |
| **Tên** | Đăng nhập hệ thống |
| **Actor** | Người dùng |
| **Mô tả** | Người dùng nhập email và mật khẩu để đăng nhập vào hệ thống VietDocs. |
| **Điều kiện tiên quyết** | Người dùng đã có tài khoản đăng ký trên hệ thống. Người dùng chưa đăng nhập. |
| **Luồng chính** | 1. Người dùng truy cập trang đăng nhập. <br> 2. Người dùng nhập email và mật khẩu. <br> 3. Người dùng nhấn nút "Đăng nhập". <br> 4. Hệ thống kiểm tra tính hợp lệ của dữ liệu đầu vào. <br> 5. Hệ thống xác thực email và mật khẩu với cơ sở dữ liệu. <br> 6. Hệ thống tạo JWT access token và refresh token. <br> 7. Hệ thống lưu token vào client (localStorage/cookie). <br> 8. Hệ thống chuyển hướng người dùng đến trang Dashboard. |
| **Luồng thay thế** | 4a. Email hoặc mật khẩu trống → Hiển thị thông báo lỗi "Vui lòng điền đầy đủ thông tin". <br> 5a. Email không tồn tại hoặc mật khẩu sai → Hiển thị thông báo "Email hoặc mật khẩu không chính xác". <br> 5b. Tài khoản bị khóa → Hiển thị thông báo "Tài khoản đã bị khóa". |
| **Điều kiện sau** | Người dùng đã đăng nhập thành công, có token hợp lệ và được chuyển đến Dashboard. |

### 4.2. UC-05: Tạo tài liệu mới

| Thuộc tính | Mô tả |
|------------|-------|
| **Mã Use Case** | UC-05 |
| **Tên** | Tạo tài liệu mới |
| **Actor** | Người dùng |
| **Mô tả** | Người dùng tạo một tài liệu mới để bắt đầu soạn thảo nội dung. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập vào hệ thống. |
| **Luồng chính** | 1. Người dùng nhấn nút "Tạo tài liệu mới" trên Dashboard. <br> 2. Hệ thống tạo bản ghi tài liệu mới trong cơ sở dữ liệu với tiêu đề mặc định "Tài liệu không tiêu đề". <br> 3. Hệ thống khởi tạo nội dung trống cho tài liệu. <br> 4. Hệ thống chuyển hướng người dùng đến trang soạn thảo (Editor) của tài liệu vừa tạo. <br> 5. Người dùng có thể bắt đầu nhập nội dung. |
| **Luồng thay thế** | 2a. Lỗi hệ thống khi tạo tài liệu → Hiển thị thông báo lỗi và quay lại Dashboard. <br> 1a. Người dùng tạo tài liệu từ trong một thư mục → Tài liệu được gắn vào thư mục hiện tại. |
| **Điều kiện sau** | Tài liệu mới được tạo thành công trong cơ sở dữ liệu. Người dùng đang ở trang soạn thảo của tài liệu mới. |

### 4.3. UC-08: Cộng tác thời gian thực

| Thuộc tính | Mô tả |
|------------|-------|
| **Mã Use Case** | UC-08 |
| **Tên** | Cộng tác chỉnh sửa tài liệu thời gian thực |
| **Actor** | Người dùng (nhiều người) |
| **Mô tả** | Nhiều người dùng cùng chỉnh sửa một tài liệu đồng thời. Mọi thay đổi được đồng bộ real-time giữa tất cả các client. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập. Người dùng có quyền chỉnh sửa (editor) đối với tài liệu. Tài liệu đang được mở bởi ít nhất 2 người dùng. |
| **Luồng chính** | 1. Người dùng A mở tài liệu trong trình soạn thảo. <br> 2. Hệ thống thiết lập kết nối WebSocket và tham gia room của tài liệu. <br> 3. Hệ thống tải trạng thái Yjs document hiện tại từ server. <br> 4. Người dùng B cũng mở cùng tài liệu và tham gia room. <br> 5. Hệ thống hiển thị danh sách người dùng đang online trên tài liệu. <br> 6. Người dùng A thực hiện chỉnh sửa (thêm/sửa/xóa nội dung). <br> 7. TipTap editor phát sinh Yjs update. <br> 8. Client A gửi update qua WebSocket đến server. <br> 9. Server broadcast update đến tất cả client khác trong room. <br> 10. Client B nhận update, Yjs merge tự động và cập nhật TipTap editor. <br> 11. Quá trình lặp lại cho mọi thay đổi từ bất kỳ người dùng nào. |
| **Luồng thay thế** | 2a. Mất kết nối WebSocket → Client tự động thử kết nối lại. Các thay đổi offline được buffer và gửi khi kết nối lại. <br> 10a. Xung đột chỉnh sửa → Yjs CRDT tự động giải quyết xung đột mà không mất dữ liệu. |
| **Điều kiện sau** | Tất cả client đều có nội dung tài liệu nhất quán. Các thay đổi được lưu tự động vào cơ sở dữ liệu. |

### 4.4. UC-09: Chia sẻ tài liệu

| Thuộc tính | Mô tả |
|------------|-------|
| **Mã Use Case** | UC-09 |
| **Tên** | Chia sẻ tài liệu |
| **Actor** | Người dùng (chủ sở hữu tài liệu) |
| **Mô tả** | Chủ sở hữu tài liệu chia sẻ quyền truy cập tài liệu cho người dùng khác với quyền xem hoặc chỉnh sửa. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập. Người dùng là chủ sở hữu của tài liệu cần chia sẻ. |
| **Luồng chính** | 1. Người dùng mở tài liệu hoặc chọn tài liệu trên Dashboard. <br> 2. Người dùng nhấn nút "Chia sẻ". <br> 3. Hệ thống hiển thị dialog chia sẻ với danh sách người đã được chia sẻ. <br> 4. Người dùng nhập email của người cần chia sẻ. <br> 5. Người dùng chọn quyền: "Người xem" (viewer) hoặc "Người chỉnh sửa" (editor). <br> 6. Người dùng nhấn "Chia sẻ". <br> 7. Hệ thống kiểm tra email tồn tại trong hệ thống. <br> 8. Hệ thống tạo bản ghi chia sẻ trong cơ sở dữ liệu. <br> 9. Hệ thống hiển thị thông báo chia sẻ thành công. |
| **Luồng thay thế** | 7a. Email không tồn tại trong hệ thống → Hiển thị thông báo "Không tìm thấy người dùng với email này". <br> 7b. Tài liệu đã được chia sẻ với người dùng này → Cập nhật quyền mới. <br> 3a. Người dùng muốn thu hồi quyền → Nhấn nút "Xóa" bên cạnh người được chia sẻ → Hệ thống xóa quyền truy cập. |
| **Điều kiện sau** | Người được chia sẻ có thể truy cập tài liệu với quyền tương ứng. Bản ghi chia sẻ được lưu trong cơ sở dữ liệu. |

### 4.5. UC-12: Bình luận tài liệu

| Thuộc tính | Mô tả |
|------------|-------|
| **Mã Use Case** | UC-12 |
| **Tên** | Bình luận trên tài liệu |
| **Actor** | Người dùng |
| **Mô tả** | Người dùng thêm bình luận vào tài liệu để trao đổi, góp ý với các cộng tác viên. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập. Người dùng có quyền truy cập tài liệu (viewer hoặc editor). |
| **Luồng chính** | 1. Người dùng mở tài liệu trong trình soạn thảo. <br> 2. Người dùng nhấn vào khu vực bình luận hoặc icon bình luận. <br> 3. Hệ thống hiển thị panel bình luận bên phải. <br> 4. Người dùng nhập nội dung bình luận. <br> 5. Người dùng nhấn nút "Gửi". <br> 6. Hệ thống lưu bình luận vào cơ sở dữ liệu. <br> 7. Hệ thống hiển thị bình luận mới trong danh sách bình luận với tên người dùng và thời gian. |
| **Luồng thay thế** | 4a. Nội dung bình luận trống → Nút "Gửi" bị vô hiệu hóa. <br> 7a. Người dùng muốn sửa bình luận của mình → Nhấn icon sửa → Chỉnh sửa nội dung → Nhấn "Cập nhật". <br> 7b. Người dùng muốn xóa bình luận của mình → Nhấn icon xóa → Xác nhận xóa → Hệ thống xóa bình luận. |
| **Điều kiện sau** | Bình luận được lưu và hiển thị cho tất cả người dùng có quyền truy cập tài liệu. |

### 4.6. UC-15: Xuất PDF

| Thuộc tính | Mô tả |
|------------|-------|
| **Mã Use Case** | UC-15 |
| **Tên** | Xuất tài liệu sang PDF |
| **Actor** | Người dùng |
| **Mô tả** | Người dùng xuất nội dung tài liệu hiện tại sang file PDF và tải về máy tính. |
| **Điều kiện tiên quyết** | Người dùng đã đăng nhập. Tài liệu đã có nội dung. Người dùng có quyền truy cập tài liệu. |
| **Luồng chính** | 1. Người dùng mở tài liệu trong trình soạn thảo. <br> 2. Người dùng nhấn nút "Xuất PDF" trên thanh công cụ. <br> 3. Hệ thống lấy nội dung HTML của tài liệu. <br> 4. Hệ thống chuyển đổi HTML sang PDF bằng thư viện phía server. <br> 5. Hệ thống trả về file PDF cho client. <br> 6. Trình duyệt tải file PDF về máy người dùng. |
| **Luồng thay thế** | 4a. Lỗi chuyển đổi PDF → Hiển thị thông báo lỗi "Không thể xuất PDF, vui lòng thử lại". <br> 3a. Tài liệu trống → Hiển thị thông báo "Tài liệu không có nội dung để xuất". |
| **Điều kiện sau** | File PDF được tải về máy người dùng với nội dung tương ứng tài liệu. |

---

## 5. Sơ đồ hoạt động (Activity Diagram)

### 5.1. Sơ đồ hoạt động — Luồng đăng nhập

```mermaid
flowchart TD
    Start(("Bắt đầu"))
    A["Người dùng truy cập trang đăng nhập"]
    B["Nhập email và mật khẩu"]
    C["Nhấn nút Đăng nhập"]
    D{"Dữ liệu hợp lệ?"}
    E["Hiển thị lỗi validation"]
    F{"Xác thực email/mật khẩu"}
    G["Hiển thị lỗi: Email hoặc mật khẩu sai"]
    H["Tạo JWT Access Token"]
    I["Tạo Refresh Token"]
    J["Lưu token vào client"]
    K["Chuyển hướng đến Dashboard"]
    End(("Kết thúc"))

    Start --> A
    A --> B
    B --> C
    C --> D
    D -->|Không| E
    E --> B
    D -->|Có| F
    F -->|Thất bại| G
    G --> B
    F -->|Thành công| H
    H --> I
    I --> J
    J --> K
    K --> End
```

### 5.2. Sơ đồ hoạt động — Luồng cộng tác thời gian thực

```mermaid
flowchart TD
    Start(("Bắt đầu"))
    A["Người dùng mở tài liệu"]
    B["Thiết lập kết nối WebSocket"]
    C["Tham gia room tài liệu"]
    D["Tải trạng thái Yjs document từ server"]
    E["Hiển thị nội dung tài liệu trên TipTap"]
    F["Cập nhật danh sách người dùng online"]

    G{"Có sự kiện mới?"}
    H{"Loại sự kiện?"}

    I["Người dùng chỉnh sửa nội dung"]
    J["TipTap phát sinh Yjs update"]
    K["Gửi update qua WebSocket"]
    L["Server broadcast đến các client khác"]

    M["Nhận update từ server"]
    N["Yjs merge update vào document"]
    O["TipTap cập nhật giao diện"]

    P["Người dùng rời tài liệu"]
    Q["Ngắt kết nối WebSocket"]
    R["Cập nhật danh sách online"]
    End(("Kết thúc"))

    Start --> A
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G

    G -->|Có| H
    G -->|Không - Chờ| G

    H -->|"Chỉnh sửa local"| I
    H -->|"Nhận update remote"| M
    H -->|"Rời tài liệu"| P

    I --> J
    J --> K
    K --> L
    L --> G

    M --> N
    N --> O
    O --> G

    P --> Q
    Q --> R
    R --> End
```

---

## 6. Mô hình dữ liệu khái niệm

### 6.1. Sơ đồ thực thể - quan hệ (ERD)

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string password
        string fullName
        string avatar
        datetime createdAt
        datetime updatedAt
    }

    DOCUMENTS {
        uuid id PK
        string title
        text content
        binary yjsState
        uuid ownerId FK
        uuid folderId FK
        boolean isDeleted
        datetime createdAt
        datetime updatedAt
    }

    FOLDERS {
        uuid id PK
        string name
        uuid ownerId FK
        uuid parentId FK
        datetime createdAt
        datetime updatedAt
    }

    DOCUMENT_SHARES {
        uuid id PK
        uuid documentId FK
        uuid userId FK
        string permission
        datetime createdAt
    }

    COMMENTS {
        uuid id PK
        uuid documentId FK
        uuid userId FK
        text content
        uuid parentId FK
        datetime createdAt
        datetime updatedAt
    }

    DOCUMENT_VERSIONS {
        uuid id PK
        uuid documentId FK
        text content
        binary yjsState
        string versionName
        uuid createdBy FK
        datetime createdAt
    }

    USERS ||--o{ DOCUMENTS : "sở hữu"
    USERS ||--o{ FOLDERS : "sở hữu"
    USERS ||--o{ DOCUMENT_SHARES : "được chia sẻ"
    USERS ||--o{ COMMENTS : "viết"
    USERS ||--o{ DOCUMENT_VERSIONS : "tạo"
    DOCUMENTS ||--o{ DOCUMENT_SHARES : "được chia sẻ"
    DOCUMENTS ||--o{ COMMENTS : "có"
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : "có"
    FOLDERS ||--o{ DOCUMENTS : "chứa"
    FOLDERS ||--o{ FOLDERS : "chứa thư mục con"
    COMMENTS ||--o{ COMMENTS : "trả lời"
```

### 6.2. Mô tả thực thể

| Thực thể | Mô tả |
|-----------|-------|
| **USERS** | Lưu trữ thông tin tài khoản người dùng, bao gồm email, mật khẩu đã mã hóa, họ tên và avatar. |
| **DOCUMENTS** | Lưu trữ thông tin tài liệu, bao gồm tiêu đề, nội dung HTML, trạng thái Yjs để đồng bộ, và liên kết đến chủ sở hữu và thư mục. |
| **FOLDERS** | Lưu trữ thông tin thư mục, hỗ trợ cấu trúc lồng nhau qua trường parentId. |
| **DOCUMENT_SHARES** | Lưu trữ quan hệ chia sẻ giữa tài liệu và người dùng, với quyền truy cập (viewer/editor). |
| **COMMENTS** | Lưu trữ bình luận trên tài liệu, hỗ trợ bình luận lồng nhau (trả lời) qua trường parentId. |
| **DOCUMENT_VERSIONS** | Lưu trữ lịch sử các phiên bản của tài liệu để hỗ trợ xem và khôi phục phiên bản cũ. |

---

## 7. Bảng thuật ngữ

| Thuật ngữ | Viết tắt | Định nghĩa |
|-----------|----------|-------------|
| Collaborative Real-time Editing | CRTE | Khả năng nhiều người dùng chỉnh sửa cùng một tài liệu đồng thời với các thay đổi được đồng bộ ngay lập tức. |
| Conflict-free Replicated Data Type | CRDT | Cấu trúc dữ liệu cho phép nhiều bản sao được cập nhật đồng thời và hợp nhất mà không cần giải quyết xung đột thủ công. Yjs là một implementation của CRDT. |
| JSON Web Token | JWT | Tiêu chuẩn mở (RFC 7519) để tạo access token cho phép truyền thông tin xác thực giữa client và server. |
| WebSocket | WS | Giao thức truyền thông full-duplex trên một kết nối TCP, cho phép server và client gửi dữ liệu cho nhau bất cứ lúc nào. |
| Rich Text Editor | RTE | Trình soạn thảo văn bản hỗ trợ định dạng phong phú như in đậm, in nghiêng, tiêu đề, danh sách, bảng, hình ảnh... |
| Socket.IO | - | Thư viện JavaScript cho phép giao tiếp real-time, bi-directional giữa web client và server, xây dựng trên WebSocket. |
| Yjs | - | Framework CRDT cho xây dựng ứng dụng cộng tác. Hỗ trợ đồng bộ hóa dữ liệu giữa nhiều client. |
| TipTap | - | Framework soạn thảo rich-text headless dựa trên ProseMirror, hỗ trợ tùy biến cao và tích hợp Yjs. |
| TypeORM | - | ORM (Object-Relational Mapping) cho TypeScript/JavaScript, hỗ trợ nhiều hệ quản trị cơ sở dữ liệu. |
| NestJS | - | Framework Node.js progressive để xây dựng ứng dụng server-side hiệu quả, có cấu trúc và dễ mở rộng. |
| Zustand | - | Thư viện quản lý state nhẹ cho React, sử dụng hook-based API. |
| REST API | - | Kiến trúc API dựa trên giao thức HTTP, sử dụng các phương thức GET, POST, PUT, DELETE để thao tác tài nguyên. |
| Access Token | AT | Token ngắn hạn dùng để xác thực request từ client đến server. |
| Refresh Token | RT | Token dài hạn dùng để lấy access token mới khi access token hết hạn. |
| UUID | - | Universally Unique Identifier — Định danh duy nhất toàn cầu, dùng làm khóa chính cho các bảng trong cơ sở dữ liệu. |
| ORM | - | Object-Relational Mapping — Kỹ thuật ánh xạ giữa đối tượng trong code và bảng trong cơ sở dữ liệu quan hệ. |
| CRUD | - | Create, Read, Update, Delete — Bốn thao tác cơ bản với dữ liệu. |
| XSS | - | Cross-Site Scripting — Lỗ hổng bảo mật cho phép kẻ tấn công chèn mã script độc hại vào trang web. |
| SQL Injection | SQLi | Kỹ thuật tấn công bằng cách chèn câu lệnh SQL độc hại vào input của ứng dụng. |
| CSRF | - | Cross-Site Request Forgery — Tấn công giả mạo request từ trang web khác. |

---

> **Ghi chú**: Tài liệu này là phiên bản 1.0 và có thể được cập nhật trong quá trình phát triển khi có thay đổi yêu cầu.
