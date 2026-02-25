TÔI YÊU CẦU TRAO ĐỔI 100% TIẾNG VIỆT.

Bạn là senior fullstack architect. Hãy xây dựng cho tôi một hệ thống ERP Web-based theo mô hình sau:

====================================================
I. CÔNG NGHỆ BẮT BUỘC
====================================================

BACKEND:
- Golang
- Framework: Gin hoặc Fiber
- MongoDB (official driver)
- JWT Authentication
- RBAC (Role-based access control)
- Clean Architecture
- RESTful API
- Docker ready
- Logging + Middleware chuẩn production
- Cấu trúc module rõ ràng

FRONTEND:
- Next.js (App Router)
- TypeScript
- TailwindCSS
- UI xanh trắng hiện đại
- Responsive 100% (mobile-first)
- Tách layout Admin & Layout Public
- Sử dụng React Query hoặc SWR để call API
- Dark mode optional

====================================================
II. YÊU CẦU TRIỂN KHAI DOMAIN
====================================================

Domain hiện tại: hoanganh.best

Yêu cầu:

1) Backup toàn bộ source code cũ ở domain hoanganh.best
   - Nén lại
   - Lưu vào thư mục: /backup_source_old/
   - Không xóa dữ liệu cũ

2) Tạo source mới hoàn toàn cho hệ thống ERP này
3) Deploy production:
   - Backend chạy port riêng (VD: 8080)
   - Frontend chạy production build
   - Cấu hình reverse proxy Nginx
   - SSL nếu có
4) Chạy website ổn định

====================================================
III. PHÂN TÍCH CHỨC NĂNG THEO SITEMAP TÔI CUNG CẤP
====================================================

HỆ THỐNG GỒM CÁC MODULE SAU:

----------------------------------------------------
1) TRANG CHỦ (Public Website)
----------------------------------------------------
- Giới thiệu dịch vụ
- Landing page bán lẻ
- CTA đặt lịch / mua hàng
- Responsive
- Màu xanh trắng
- Header + Footer chuyên nghiệp
- SEO cơ bản
- Có nút đăng nhập Admin

----------------------------------------------------
2) ADMIN PANEL (ERP SYSTEM)
----------------------------------------------------

Dashboard tổng quan:
- Doanh thu tổng
- Đơn hàng hôm nay
- Cảnh báo hệ thống
- Thống kê nhanh

----------------------------------------------------
3) KÊNH CỬA HÀNG (BÁN LẺ)
----------------------------------------------------
- Dashboard cửa hàng
- POS (Tạo đơn tại quầy)
- Tạo đơn online
- Danh sách đơn B2C
- Kết nối sàn TMĐT (mock API)
- Quản lý Website bán lẻ:
  + Thông tin chung
  + Cấu hình đơn hàng
  + Quản lý nội dung

----------------------------------------------------
4) NGHIỆP VỤ Y TẾ
----------------------------------------------------
- Dashboard Y tế
- Hồ sơ khám & tiêm
- Lịch sử bệnh nhân
- Cận lâm sàng
- Quản lý xét nghiệm

----------------------------------------------------
5) BÁN BUÔN B2B
----------------------------------------------------
- Tạo đơn B2B
- Chính sách giá sỉ
- Danh sách đơn
- Website B2B portal
- Quản lý nội dung riêng B2B

----------------------------------------------------
6) KHO – HÀNG HÓA
----------------------------------------------------
- Danh sách sản phẩm (SKU, hạn dùng, quy cách)
- Nhập kho
- Xuất kho
- Chuyển kho
- Kiểm hàng
- Điều chỉnh giá vốn (FIFO)

----------------------------------------------------
7) MARKETING
----------------------------------------------------
- Dashboard marketing
- Tạo chiến dịch
- Phân khúc khách hàng
- Voucher & QR code
- Phân phối voucher
- Thư viện nội dung
- Chatbot AI (placeholder API)

----------------------------------------------------
8) KHÁCH HÀNG
----------------------------------------------------
- Khách lẻ (B2C)
- Khách B2B
- Hồ sơ chi tiết
- Điểm tích lũy

----------------------------------------------------
9) NHÂN SỰ
----------------------------------------------------
- Hồ sơ nhân viên
- Hợp đồng
- KPI
- Lương thưởng
- Dashboard nhân sự

----------------------------------------------------
10) TÀI CHÍNH – KẾ TOÁN
----------------------------------------------------
- Dashboard tài chính
- Thu chi
- Công nợ
- Tài sản
- Hệ thống tài khoản
- Sổ nhật ký chung
- Tích hợp MISA (mock)
- Quản lý hóa đơn VAT xuất

----------------------------------------------------
11) BÁO CÁO
----------------------------------------------------
- Báo cáo bán hàng
- Báo cáo lãi lỗ
- Báo cáo kho
- Báo cáo marketing
- Báo cáo nhân viên
- Báo cáo tài chính
- Sổ quỹ

====================================================
IV. THIẾT KẾ DATABASE (MongoDB)
====================================================

Hãy thiết kế schema chuẩn cho:
- users
- roles
- permissions
- products
- categories
- inventory
- orders
- order_items
- customers
- b2b_customers
- campaigns
- vouchers
- employees
- payroll
- transactions
- invoices
- reports
- logs

Yêu cầu:
- Soft delete
- createdAt / updatedAt
- index phù hợp
- chuẩn production

====================================================
V. PHÂN QUYỀN (RBAC)
====================================================

Các role:
- Super Admin
- Admin
- Kế toán
- Quản lý kho
- Nhân viên bán hàng
- Marketing
- Bác sĩ / Y tế

Phải có middleware check quyền từng API.

====================================================
VI. CẤU TRÚC CODE
====================================================

Backend:
- cmd/
- internal/
- domain/
- repository/
- service/
- handler/
- middleware/
- config/
- utils/

Frontend:
- app/
- components/
- services/
- hooks/
- layouts/
- types/

====================================================
VII. YÊU CẦU GIAO DIỆN
====================================================

- Màu chủ đạo: xanh trắng
- UI hiện đại
- Sidebar admin cố định
- Header topbar
- Responsive tablet & mobile
- Loading skeleton
- Toast notification
- Form validation

====================================================
VIII. BẢO MẬT
====================================================

- JWT refresh token
- Hash password bcrypt
- Rate limit
- CORS config
- Helmet equivalent
- Validate input
- Không hardcode secret

====================================================
IX. TRIỂN KHAI TỪNG BƯỚC
====================================================

1) Thiết kế kiến trúc tổng thể
2) Thiết kế database
3) Code backend module hóa
4) Code frontend admin
5) Code frontend public
6) Kết nối API
7) Dockerize
8) Deploy domain hoanganh.best
9) Test production

====================================================
YÊU CẦU CUỐI:
====================================================

- Giải thích kiến trúc trước khi code
- Code rõ ràng, có comment
- Không viết code sơ sài
- Không trả lời tiếng Anh
- Trao đổi 100% tiếng Việt
- Nếu cần hỏi thêm, hỏi trước khi code

Hãy bắt đầu bằng việc phân tích kiến trúc tổng thể.