# 🛒 HexonStore - Full-Stack E-commerce Platform

![HexonStore Banner](frontend/image/banner.webp)

Một hệ thống Website Thương Mại Điện Tử chuyên phân phối các thiết bị công nghệ cao cấp . Dự án được xây dựng với kiến trúc Full-stack từ đầu, kết nối Client-Server thông qua RESTful API, quản lý dữ liệu bằng SQL Server.

##  Tính năng nổi bật

### Dành cho Khách hàng (User)
- **Danh mục Sản phẩm Động:** Tải sản phẩm từ Database. Hỗ trợ lọc theo Danh mục, Khoảng giá, Thương hiệu, Tìm kiếm từ khóa và Sắp xếp theo giá.
- **Giỏ hàng :** Quản lý giỏ hàng cục bộ , cập nhật số lượng và tổng tiền realtime.
- **Xác thực Người dùng (Authentication):** Đăng ký và Đăng nhập bảo mật với JSON Web Token (JWT) và mã hóa mật khẩu bằng bcrypt.
- **Thanh toán:** Luồng tạo đơn hàng, tự động lưu thông tin giỏ hàng vào Database và reset giỏ. Hỗ trợ mã giảm giá (Coupons).

### Dành cho Chủ cửa hàng (Admin)
- **Trang Quản Trị (Admin Dashboard):** Giao diện phân quyền chỉ dành riêng cho Admin (dựa trên Role trong DB).
- **Thống kê:** Xem tổng số đơn hàng mới, tổng doanh thu và tổng số sản phẩm.
- **Quản lý Đơn hàng:** Xem toàn bộ lịch sử đặt hàng của tất cả khách. Cập nhật trạng thái đơn (Chờ duyệt -> Đang giao -> Thành công).
- **Quản lý Sản phẩm:** Giao diện xem danh sách toàn bộ sản phẩm và lượng tồn kho.

## 🛠️ Tech Stack (Công nghệ sử dụng)

**Frontend:**
- HTML5, CSS3, Vanilla JavaScript.
- Giao diện Responsive Design và tương tác người dùng mượt mà.

**Backend:**
- **Runtime & Framework:** Node.js, Express.js.
- **Security:** `bcryptjs` (Mã hóa mật khẩu), `jsonwebtoken` (Xác thực JWT), `cors`.
- **Database Driver:** `mssql` & `msnodesqlv8` (Kết nối SQL Server sử dụng Windows Authentication).

**Database:**
- Microsoft SQL Server

## 🚀 Hướng dẫn Cài đặt & Chạy dự án (Local Setup)

### Yêu cầu hệ thống:
- [Node.js](https://nodejs.org/en/) (v14 trở lên)
- [SQL Server](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (Express hoặc Developer)

### Bước 1: Thiết lập Database
1. Mở SSMS (SQL Server Management Studio).
2. Tạo database mới (ví dụ: `HexonStore`).
3. Chạy toàn bộ file script khởi tạo để tạo bảng và dữ liệu mẫu.
4. Đảm bảo SQL Server bật giao thức TCP/IP.

### Bước 2: Khởi động Backend
1. Mở Terminal, di chuyển vào thư mục `backend`:
   ```bash
   cd backend
   ```
2. Cài đặt các gói thư viện:
   ```bash
   npm install
   ```
3. Cấu hình biến môi trường: Đổi tên file `.env.example` thành `.env` và sửa lại `DB_SERVER` cho khớp với SQL Server(ví dụ: `localhost\SQLEXPRESS`).
4. Khởi chạy Server:
   ```bash
   npm run dev
   ```
   *(Server sẽ chạy tại `http://localhost:5000`)*

### Bước 3: Khởi động Frontend
1. Mở thư mục gốc của dự án trên VS Code.
2. Cài đặt extension **Live Server**.
3. Bấm chuột phải vào `frontend/homepage.html` và chọn **"Open with Live Server"**.
4. Website sẽ tự động mở trên trình duyệt (thường ở port `5500`).

*Developed with passion for learning Web Development.*