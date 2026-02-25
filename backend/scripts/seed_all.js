// Seed dữ liệu mẫu đầy đủ cho tất cả module
// Chạy: mongosh hoanganh_erp /opt/hoanganh.best/backend/scripts/seed_all.js

const db = db.getSiblingDB('hoanganh_erp');
const now = new Date();

// ========== EMPLOYEES ==========
print('🔧 Seed nhân viên...');
const employees = [
  { employee_code: 'NV001', full_name: 'Nguyễn Văn An', department: 'Bán hàng', position: 'Trưởng phòng', phone: '0901234001', email: 'an@hoanganh.best', base_salary: 15000000, allowance: 3000000, status: 'active', hire_date: new Date('2024-01-15'), created_at: now, updated_at: now },
  { employee_code: 'NV002', full_name: 'Trần Thị Bình', department: 'Bán hàng', position: 'Nhân viên', phone: '0901234002', email: 'binh@hoanganh.best', base_salary: 8000000, allowance: 1500000, status: 'active', hire_date: new Date('2024-03-01'), created_at: now, updated_at: now },
  { employee_code: 'NV003', full_name: 'Lê Hoàng Cường', department: 'Kho', position: 'Quản lý kho', phone: '0901234003', email: 'cuong@hoanganh.best', base_salary: 12000000, allowance: 2000000, status: 'active', hire_date: new Date('2024-02-10'), created_at: now, updated_at: now },
  { employee_code: 'NV004', full_name: 'Phạm Thị Dung', department: 'Y tế', position: 'Dược sĩ', phone: '0901234004', email: 'dung@hoanganh.best', base_salary: 14000000, allowance: 2500000, status: 'active', hire_date: new Date('2024-01-20'), created_at: now, updated_at: now },
  { employee_code: 'NV005', full_name: 'Hoàng Minh Đức', department: 'Y tế', position: 'Bác sĩ', phone: '0901234005', email: 'duc@hoanganh.best', base_salary: 20000000, allowance: 5000000, status: 'active', hire_date: new Date('2024-04-01'), created_at: now, updated_at: now },
  { employee_code: 'NV006', full_name: 'Vũ Thị Hương', department: 'Kế toán', position: 'Kế toán trưởng', phone: '0901234006', email: 'huong@hoanganh.best', base_salary: 13000000, allowance: 2000000, status: 'active', hire_date: new Date('2024-01-10'), created_at: now, updated_at: now },
  { employee_code: 'NV007', full_name: 'Đỗ Quang Huy', department: 'Marketing', position: 'Trưởng nhóm MKT', phone: '0901234007', email: 'huy@hoanganh.best', base_salary: 11000000, allowance: 2000000, status: 'active', hire_date: new Date('2024-05-15'), created_at: now, updated_at: now },
  { employee_code: 'NV008', full_name: 'Ngô Thị Kim', department: 'Bán hàng', position: 'Nhân viên', phone: '0901234008', email: 'kim@hoanganh.best', base_salary: 7500000, allowance: 1500000, status: 'active', hire_date: new Date('2025-01-05'), created_at: now, updated_at: now },
  { employee_code: 'NV009', full_name: 'Bùi Văn Long', department: 'Kho', position: 'Nhân viên kho', phone: '0901234009', email: 'long@hoanganh.best', base_salary: 7000000, allowance: 1000000, status: 'active', hire_date: new Date('2025-02-01'), created_at: now, updated_at: now },
  { employee_code: 'NV010', full_name: 'Mai Thị Ngọc', department: 'Bán hàng', position: 'Nhân viên online', phone: '0901234010', email: 'ngoc@hoanganh.best', base_salary: 8000000, allowance: 1500000, status: 'active', hire_date: new Date('2025-03-01'), created_at: now, updated_at: now },
];
if (db.employees.countDocuments() < 5) {
  db.employees.insertMany(employees);
  print('  ✅ Đã seed ' + employees.length + ' nhân viên');
} else { print('  ⏭ Đã có nhân viên, bỏ qua'); }

// ========== CUSTOMERS ==========
print('🔧 Seed khách hàng...');
const customers = [
  { full_name: 'Nguyễn Thị Lan', phone: '0911111001', email: 'lan.nguyen@gmail.com', address: '45 Lê Lợi, Q.1, TP.HCM', type: 'b2c', total_orders: 5, total_spent: 1250000, created_at: now, updated_at: now },
  { full_name: 'Trần Văn Minh', phone: '0911111002', email: 'minh.tran@gmail.com', address: '78 Nguyễn Trãi, Q.5, TP.HCM', type: 'b2c', total_orders: 3, total_spent: 780000, created_at: now, updated_at: now },
  { full_name: 'Phạm Hồng Nhung', phone: '0911111003', email: 'nhung.pham@yahoo.com', address: '12 Trần Hưng Đạo, Q.1, TP.HCM', type: 'b2c', total_orders: 8, total_spent: 3200000, created_at: now, updated_at: now },
  { full_name: 'Lê Quốc Phong', phone: '0911111004', email: 'phong.le@gmail.com', address: '234 Cách Mạng Tháng 8, Q.3, TP.HCM', type: 'b2c', total_orders: 2, total_spent: 450000, created_at: now, updated_at: now },
  { full_name: 'Hoàng Thị Quỳnh', phone: '0911111005', email: 'quynh@outlook.com', address: '56 Hai Bà Trưng, Q.1, TP.HCM', type: 'b2c', total_orders: 12, total_spent: 5600000, created_at: now, updated_at: now },
  { full_name: 'Công ty TNHH Dược Phẩm Sài Gòn', phone: '0911111006', email: 'duocsg@company.vn', company_name: 'Dược Phẩm Sài Gòn', tax_code: '0301234567', address: '100 Võ Văn Tần, Q.3, TP.HCM', type: 'b2b', total_orders: 15, total_spent: 45000000, created_at: now, updated_at: now },
  { full_name: 'Nhà thuốc Phúc An', phone: '0911111007', email: 'phucan@nhathuoc.vn', company_name: 'Nhà thuốc Phúc An', tax_code: '0301234568', address: '88 Điện Biên Phủ, Q. Bình Thạnh, TP.HCM', type: 'b2b', total_orders: 20, total_spent: 82000000, created_at: now, updated_at: now },
  { full_name: 'Phòng khám Đa khoa Hòa Bình', phone: '0911111008', email: 'hoabinh@clinic.vn', company_name: 'PK Đa khoa Hòa Bình', tax_code: '0301234569', address: '200 Nguyễn Đình Chiểu, Q.3, TP.HCM', type: 'b2b', total_orders: 8, total_spent: 28000000, created_at: now, updated_at: now },
];
if (db.customers.countDocuments() < 3) {
  db.customers.insertMany(customers);
  print('  ✅ Đã seed ' + customers.length + ' khách hàng');
} else { print('  ⏭ Đã có khách hàng, bỏ qua'); }

// ========== ORDERS ==========
print('🔧 Seed đơn hàng...');
const orders = [
  { order_number: 'DH20260201', type: 'b2c', source: 'store', customer_name: 'Nguyễn Thị Lan', customer_phone: '0911111001', items: [{product_name: 'Paracetamol 500mg', quantity: 2, unit_price: 35000, unit: 'Hộp', discount: 0, total: 70000}], sub_total: 70000, discount_amount: 0, total_amount: 70000, status: 'delivered', payment_status: 'paid', payment_method: 'cash', created_by: 'admin', created_at: new Date('2026-02-01'), updated_at: now },
  { order_number: 'DH20260202', type: 'b2c', source: 'store', customer_name: 'Trần Văn Minh', customer_phone: '0911111002', items: [{product_name: 'Vitamin C 1000mg', quantity: 3, unit_price: 125000, unit: 'Hộp', discount: 0, total: 375000}], sub_total: 375000, discount_amount: 0, total_amount: 375000, status: 'delivered', payment_status: 'paid', payment_method: 'card', created_by: 'admin', created_at: new Date('2026-02-02'), updated_at: now },
  { order_number: 'DH20260203', type: 'online', source: 'website', customer_name: 'Phạm Hồng Nhung', customer_phone: '0911111003', shipping_address: '12 Trần Hưng Đạo, Q.1', items: [{product_name: 'Omega 3 Fish Oil', quantity: 1, unit_price: 350000, unit: 'Hộp', discount: 0, total: 350000}, {product_name: 'Vitamin E 400IU', quantity: 1, unit_price: 180000, unit: 'Hộp', discount: 0, total: 180000}], sub_total: 530000, discount_amount: 30000, total_amount: 500000, status: 'shipped', payment_status: 'paid', payment_method: 'transfer', created_by: 'system', created_at: new Date('2026-02-03'), updated_at: now },
  { order_number: 'DH20260204', type: 'online', source: 'website', customer_name: 'Hoàng Thị Quỳnh', customer_phone: '0911111005', shipping_address: '56 Hai Bà Trưng, Q.1', items: [{product_name: 'La Roche-Posay Effaclar', quantity: 1, unit_price: 420000, unit: 'Tuýp', discount: 0, total: 420000}], sub_total: 420000, discount_amount: 0, total_amount: 420000, status: 'confirmed', payment_status: 'paid', payment_method: 'transfer', created_by: 'system', created_at: new Date('2026-02-04'), updated_at: now },
  { order_number: 'POS20260205', type: 'pos', source: 'pos', customer_name: 'Khách lẻ', items: [{product_name: 'Efferalgan 500mg', quantity: 1, unit_price: 45000, unit: 'Hộp', discount: 0, total: 45000}, {product_name: 'Thuốc ho Bảo Thanh', quantity: 2, unit_price: 55000, unit: 'Chai', discount: 0, total: 110000}], sub_total: 155000, discount_amount: 0, total_amount: 155000, status: 'delivered', payment_status: 'paid', payment_method: 'cash', created_by: 'admin', created_at: new Date('2026-02-05'), updated_at: now },
  { order_number: 'B2B20260206', type: 'b2b', source: 'b2b', customer_name: 'Nhà thuốc Phúc An', customer_phone: '0911111007', company_name: 'Nhà thuốc Phúc An', tax_code: '0301234568', items: [{product_name: 'Paracetamol 500mg', quantity: 100, unit_price: 28000, unit: 'Hộp', discount: 5, total: 2660000}, {product_name: 'Amoxicillin 500mg', quantity: 50, unit_price: 65000, unit: 'Hộp', discount: 5, total: 3087500}], sub_total: 5747500, discount_amount: 0, vat_amount: 459800, total_amount: 6207300, status: 'confirmed', payment_status: 'pending', payment_method: 'transfer', created_by: 'admin', created_at: new Date('2026-02-06'), updated_at: now },
  { order_number: 'B2B20260207', type: 'b2b', source: 'b2b', customer_name: 'Dược Phẩm Sài Gòn', customer_phone: '0911111006', company_name: 'Dược Phẩm Sài Gòn', items: [{product_name: 'Vitamin C 1000mg', quantity: 200, unit_price: 100000, unit: 'Hộp', discount: 10, total: 18000000}], sub_total: 18000000, discount_amount: 0, vat_amount: 1440000, total_amount: 19440000, status: 'processing', payment_status: 'partial', payment_method: 'transfer', created_by: 'admin', created_at: new Date('2026-02-07'), updated_at: now },
  { order_number: 'DH20260210', type: 'b2c', source: 'store', customer_name: 'Lê Quốc Phong', customer_phone: '0911111004', items: [{product_name: 'Máy đo huyết áp Omron', quantity: 1, unit_price: 1200000, unit: 'Cái', discount: 0, total: 1200000}], sub_total: 1200000, discount_amount: 100000, total_amount: 1100000, status: 'delivered', payment_status: 'paid', payment_method: 'card', created_by: 'admin', created_at: new Date('2026-02-10'), updated_at: now },
  { order_number: 'DH20260215', type: 'online', source: 'website', customer_name: 'Nguyễn Thị Lan', customer_phone: '0911111001', shipping_address: '45 Lê Lợi, Q.1', items: [{product_name: 'CeraVe Moisturizing Cream', quantity: 2, unit_price: 380000, unit: 'Hộp', discount: 0, total: 760000}], sub_total: 760000, discount_amount: 0, total_amount: 760000, status: 'pending', payment_status: 'pending', payment_method: 'cod', created_by: 'system', created_at: new Date('2026-02-15'), updated_at: now },
  { order_number: 'POS20260220', type: 'pos', source: 'pos', customer_name: 'Khách lẻ', items: [{product_name: 'Sữa Ensure Gold', quantity: 1, unit_price: 850000, unit: 'Hộp', discount: 0, total: 850000}], sub_total: 850000, discount_amount: 0, total_amount: 850000, status: 'delivered', payment_status: 'paid', payment_method: 'cash', created_by: 'admin', created_at: new Date('2026-02-20'), updated_at: now },
];
if (db.orders.countDocuments() < 3) {
  db.orders.insertMany(orders);
  print('  ✅ Đã seed ' + orders.length + ' đơn hàng');
} else { print('  ⏭ Đã có đơn hàng, bỏ qua'); }

// ========== TRANSACTIONS ==========
print('🔧 Seed thu chi...');
const transactions = [
  { code: 'TX20260201', type: 'income', category: 'Bán hàng', description: 'Thu tiền đơn DH20260201', amount: 70000, payment_method: 'cash', reference: 'DH20260201', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-01'), updated_at: now },
  { code: 'TX20260202', type: 'income', category: 'Bán hàng', description: 'Thu tiền đơn DH20260202', amount: 375000, payment_method: 'card', reference: 'DH20260202', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-02'), updated_at: now },
  { code: 'TX20260203', type: 'income', category: 'Bán hàng online', description: 'Thu tiền đơn DH20260203', amount: 500000, payment_method: 'transfer', reference: 'DH20260203', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-03'), updated_at: now },
  { code: 'TX20260204', type: 'expense', category: 'Tiền thuê mặt bằng', description: 'Tiền thuê nhà thuốc tháng 2/2026', amount: 25000000, payment_method: 'transfer', reference: 'RENT-02-2026', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-05'), updated_at: now },
  { code: 'TX20260205', type: 'expense', category: 'Điện nước', description: 'Tiền điện + nước tháng 1', amount: 3500000, payment_method: 'transfer', reference: 'UTIL-01-2026', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-05'), updated_at: now },
  { code: 'TX20260206', type: 'income', category: 'Bán buôn B2B', description: 'Thu tiền đơn B2B Nhà thuốc Phúc An', amount: 6207300, payment_method: 'transfer', reference: 'B2B20260206', status: 'pending', created_by: 'admin', created_at: new Date('2026-02-06'), updated_at: now },
  { code: 'TX20260207', type: 'expense', category: 'Nhập hàng', description: 'Thanh toán nhập hàng lô SP-02/2026', amount: 15000000, payment_method: 'transfer', reference: 'WH20260207', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-07'), updated_at: now },
  { code: 'TX20260208', type: 'expense', category: 'Lương nhân viên', description: 'Chi lương tháng 1/2026', amount: 85000000, payment_method: 'transfer', reference: 'PAYROLL-01-2026', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-10'), updated_at: now },
  { code: 'TX20260209', type: 'income', category: 'Bán hàng', description: 'Thu tiền POS ngày 20/02', amount: 850000, payment_method: 'cash', reference: 'POS20260220', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-20'), updated_at: now },
  { code: 'TX20260210', type: 'expense', category: 'Marketing', description: 'Chi phí quảng cáo Facebook tháng 2', amount: 5000000, payment_method: 'transfer', reference: 'MKT-02-2026', status: 'completed', created_by: 'admin', created_at: new Date('2026-02-15'), updated_at: now },
];
if (db.transactions.countDocuments() < 3) {
  db.transactions.insertMany(transactions);
  print('  ✅ Đã seed ' + transactions.length + ' giao dịch thu chi');
} else { print('  ⏭ Đã có giao dịch, bỏ qua'); }

// ========== INVOICES ==========
print('🔧 Seed hóa đơn...');
const invoices = [
  { invoice_number: 'INV20260201', type: 'sale', customer_name: 'Nhà thuốc Phúc An', customer_phone: '0911111007', customer_address: '88 Điện Biên Phủ, Q. Bình Thạnh', amount: 5747500, vat_amount: 459800, total_amount: 6207300, status: 'sent', due_date: new Date('2026-03-06'), created_by: 'admin', created_at: new Date('2026-02-06'), updated_at: now },
  { invoice_number: 'INV20260202', type: 'sale', customer_name: 'Dược Phẩm Sài Gòn', customer_phone: '0911111006', customer_address: '100 Võ Văn Tần, Q.3', amount: 18000000, vat_amount: 1440000, total_amount: 19440000, status: 'sent', due_date: new Date('2026-03-07'), created_by: 'admin', created_at: new Date('2026-02-07'), updated_at: now },
  { invoice_number: 'INV20260203', type: 'purchase', customer_name: 'NCC Dược phẩm Trung ương', customer_phone: '0281234567', customer_address: '500 Tô Hiến Thành, Q.10', amount: 15000000, vat_amount: 1200000, total_amount: 16200000, status: 'paid', due_date: new Date('2026-02-28'), created_by: 'admin', created_at: new Date('2026-02-07'), updated_at: now },
  { invoice_number: 'INV20260204', type: 'sale', customer_name: 'PK Đa khoa Hòa Bình', customer_phone: '0911111008', customer_address: '200 Nguyễn Đình Chiểu, Q.3', amount: 8500000, vat_amount: 680000, total_amount: 9180000, status: 'draft', due_date: new Date('2026-03-15'), created_by: 'admin', created_at: new Date('2026-02-15'), updated_at: now },
  { invoice_number: 'INV20260205', type: 'service', customer_name: 'Công ty TNHH ABC', customer_phone: '02812345678', customer_address: '50 Pasteur, Q.1', amount: 5000000, vat_amount: 400000, total_amount: 5400000, status: 'overdue', due_date: new Date('2026-02-10'), created_by: 'admin', created_at: new Date('2026-01-20'), updated_at: now },
];
if (db.invoices.countDocuments() < 2) {
  db.invoices.insertMany(invoices);
  print('  ✅ Đã seed ' + invoices.length + ' hóa đơn');
} else { print('  ⏭ Đã có hóa đơn, bỏ qua'); }

// ========== CAMPAIGNS ==========
print('🔧 Seed chiến dịch marketing...');
const campaigns = [
  { name: 'Flash Sale Tháng 2', description: 'Giảm giá sốc các sản phẩm vitamin và TPCN', type: 'flash_sale', budget: 10000000, start_date: new Date('2026-02-01'), end_date: new Date('2026-02-28'), status: 'active', created_by: 'admin', created_at: now, updated_at: now },
  { name: 'Khuyến mãi 8/3', description: 'Chương trình tri ân ngày Quốc tế Phụ nữ - Giảm 20% dược mỹ phẩm', type: 'promotion', budget: 15000000, start_date: new Date('2026-03-01'), end_date: new Date('2026-03-10'), status: 'draft', created_by: 'admin', created_at: now, updated_at: now },
  { name: 'Khách hàng thân thiết Q1/2026', description: 'Tích điểm đổi quà cho khách hàng thân thiết', type: 'loyalty', budget: 20000000, start_date: new Date('2026-01-01'), end_date: new Date('2026-03-31'), status: 'active', created_by: 'admin', created_at: now, updated_at: now },
  { name: 'Sự kiện Sức khỏe Cộng đồng', description: 'Khám sức khỏe miễn phí và tư vấn dinh dưỡng', type: 'event', budget: 8000000, start_date: new Date('2026-03-15'), end_date: new Date('2026-03-15'), status: 'draft', created_by: 'admin', created_at: now, updated_at: now },
];
if (db.campaigns.countDocuments() < 2) {
  db.campaigns.insertMany(campaigns);
  print('  ✅ Đã seed ' + campaigns.length + ' chiến dịch');
} else { print('  ⏭ Đã có chiến dịch, bỏ qua'); }

// ========== VOUCHERS ==========
print('🔧 Seed voucher...');
const vouchers = [
  { code: 'WELCOME10', name: 'Chào mừng khách mới', type: 'percent', value: 10, min_order: 200000, max_discount: 50000, max_uses: 500, used_count: 45, is_active: true, start_date: new Date('2026-01-01'), end_date: new Date('2026-06-30'), created_at: now, updated_at: now },
  { code: 'SALE30', name: 'Giảm 30% đơn từ 500K', type: 'percent', value: 30, min_order: 500000, max_discount: 150000, max_uses: 100, used_count: 23, is_active: true, start_date: new Date('2026-02-01'), end_date: new Date('2026-02-28'), created_at: now, updated_at: now },
  { code: 'FREESHIP', name: 'Miễn phí vận chuyển', type: 'fixed', value: 30000, min_order: 300000, max_discount: 30000, max_uses: 1000, used_count: 120, is_active: true, start_date: new Date('2026-01-01'), end_date: new Date('2026-12-31'), created_at: now, updated_at: now },
  { code: 'VIP50K', name: 'Ưu đãi VIP 50K', type: 'fixed', value: 50000, min_order: 400000, max_discount: 50000, max_uses: 200, used_count: 67, is_active: true, start_date: new Date('2026-02-01'), end_date: new Date('2026-03-31'), created_at: now, updated_at: now },
  { code: 'SPRING20', name: 'Mùa xuân giảm 20%', type: 'percent', value: 20, min_order: 300000, max_discount: 100000, max_uses: 300, used_count: 0, is_active: false, start_date: new Date('2026-03-01'), end_date: new Date('2026-04-30'), created_at: now, updated_at: now },
];
if (db.vouchers.countDocuments() < 2) {
  db.vouchers.insertMany(vouchers);
  print('  ✅ Đã seed ' + vouchers.length + ' voucher');
} else { print('  ⏭ Đã có voucher, bỏ qua'); }

// ========== MEDICAL RECORDS ==========
print('🔧 Seed hồ sơ y tế...');
const medicals = [
  { record_no: 'MR20260201', patient_name: 'Nguyễn Văn Tài', patient_phone: '0922222001', patient_age: 45, patient_gender: 'male', symptoms: 'Đau đầu, sốt nhẹ, mệt mỏi', diagnosis: 'Cảm cúm thông thường', prescription: 'Paracetamol 500mg x 3 lần/ngày, Vitamin C 1000mg x 1 lần/ngày', doctor_name: 'BS. Hoàng Minh Đức', status: 'completed', note: 'Tái khám sau 5 ngày nếu không đỡ', created_by: 'admin', created_at: new Date('2026-02-01'), updated_at: now },
  { record_no: 'MR20260202', patient_name: 'Trần Thị Mai', patient_phone: '0922222002', patient_age: 32, patient_gender: 'female', symptoms: 'Ho khan, đau họng, khó nuốt', diagnosis: 'Viêm họng cấp', prescription: 'Amoxicillin 500mg x 2 lần/ngày, Thuốc ho Bảo Thanh x 3 lần/ngày', doctor_name: 'BS. Hoàng Minh Đức', status: 'completed', note: '', created_by: 'admin', created_at: new Date('2026-02-03'), updated_at: now },
  { record_no: 'MR20260203', patient_name: 'Lê Văn Hải', patient_phone: '0922222003', patient_age: 58, patient_gender: 'male', symptoms: 'Đau khớp gối, khó đi lại', diagnosis: 'Thoái hóa khớp gối', prescription: 'Glucosamine 1500mg/ngày, Omega 3 Fish Oil 1000mg/ngày, Thuốc giảm đau Ibuprofen khi cần', doctor_name: 'BS. Hoàng Minh Đức', status: 'completed', note: 'Khuyến nghị tập vật lý trị liệu', created_by: 'admin', created_at: new Date('2026-02-05'), updated_at: now },
  { record_no: 'MR20260204', patient_name: 'Phạm Thị Hoa', patient_phone: '0922222004', patient_age: 28, patient_gender: 'female', symptoms: 'Da mặt nổi mụn, ngứa, đỏ', diagnosis: 'Viêm da dị ứng', prescription: 'La Roche-Posay Effaclar Duo+, Thuốc chống dị ứng Cetirizine 10mg/ngày', doctor_name: 'BS. Hoàng Minh Đức', status: 'waiting', note: 'Đợi kết quả xét nghiệm dị ứng', created_by: 'admin', created_at: new Date('2026-02-24'), updated_at: now },
  { record_no: 'MR20260205', patient_name: 'Võ Minh Tuấn', patient_phone: '0922222005', patient_age: 40, patient_gender: 'male', symptoms: 'Mất ngủ, lo âu, stress', diagnosis: 'Rối loạn lo âu', prescription: 'Melatonin 3mg trước khi ngủ, Vitamin B Complex', doctor_name: 'BS. Hoàng Minh Đức', status: 'in_progress', note: 'Hẹn tái khám tâm lý sau 2 tuần', created_by: 'admin', created_at: new Date('2026-02-24'), updated_at: now },
];
if (db.medical_records.countDocuments() < 2) {
  db.medical_records.insertMany(medicals);
  print('  ✅ Đã seed ' + medicals.length + ' hồ sơ y tế');
} else { print('  ⏭ Đã có hồ sơ y tế, bỏ qua'); }

// ========== INVENTORY MOVEMENTS ==========
print('🔧 Seed phiếu kho...');
const movements = [
  { movement_no: 'WH20260201', type: 'import', warehouse: 'Kho chính', reason: 'Nhập hàng lô SP-02/2026 từ NCC Dược phẩm Trung ương', items: [{product_name: 'Paracetamol 500mg', quantity: 500, unit_price: 28000}, {product_name: 'Amoxicillin 500mg', quantity: 200, unit_price: 52000}], total_amount: 24400000, status: 'completed', created_by: 'admin', note: 'Hàng đầy đủ, đúng chất lượng', created_at: new Date('2026-02-01'), updated_at: now },
  { movement_no: 'WH20260202', type: 'import', warehouse: 'Kho chính', reason: 'Nhập hàng vitamin từ NCC Abbott', items: [{product_name: 'Vitamin C 1000mg', quantity: 300, unit_price: 95000}, {product_name: 'Omega 3 Fish Oil', quantity: 150, unit_price: 280000}], total_amount: 70500000, status: 'completed', created_by: 'admin', note: '', created_at: new Date('2026-02-05'), updated_at: now },
  { movement_no: 'WH20260203', type: 'export', warehouse: 'Kho chính', reason: 'Xuất hàng cho đơn B2B Nhà thuốc Phúc An', items: [{product_name: 'Paracetamol 500mg', quantity: 100, unit_price: 28000}, {product_name: 'Amoxicillin 500mg', quantity: 50, unit_price: 52000}], total_amount: 5400000, status: 'completed', created_by: 'admin', note: 'Đơn B2B20260206', created_at: new Date('2026-02-06'), updated_at: now },
  { movement_no: 'WH20260204', type: 'adjust', warehouse: 'Kho chính', reason: 'Kiểm kê - điều chỉnh hao hụt', items: [{product_name: 'Thuốc ho Bảo Thanh', quantity: -5, unit_price: 42000}], total_amount: -210000, status: 'approved', created_by: 'admin', note: 'Hàng hết hạn cần tiêu hủy', created_at: new Date('2026-02-10'), updated_at: now },
  { movement_no: 'WH20260205', type: 'import', warehouse: 'Kho chính', reason: 'Nhập hàng dược mỹ phẩm từ NCC L Oréal', items: [{product_name: 'La Roche-Posay Effaclar', quantity: 50, unit_price: 320000}, {product_name: 'CeraVe Moisturizing Cream', quantity: 80, unit_price: 290000}], total_amount: 39200000, status: 'pending', created_by: 'admin', note: 'Chờ kiểm tra chất lượng', created_at: new Date('2026-02-20'), updated_at: now },
];
if (db.inventory_movements.countDocuments() < 2) {
  db.inventory_movements.insertMany(movements);
  print('  ✅ Đã seed ' + movements.length + ' phiếu kho');
} else { print('  ⏭ Đã có phiếu kho, bỏ qua'); }

// ========== SETTINGS ==========
print('🔧 Seed cài đặt website chuẩn SEO...');
db.settings.drop();
db.settings.insertOne({
  site_name: 'Nhà Thuốc Hoàng Anh',
  site_description: 'Hệ thống nhà thuốc uy tín hàng đầu Việt Nam. Chuyên cung cấp thuốc kê đơn, thuốc không kê đơn, vitamin, thực phẩm chức năng, dược mỹ phẩm, thiết bị y tế chính hãng. Giao hàng nhanh toàn quốc, tư vấn dược sĩ miễn phí.',
  logo_url: '/favicon.svg',
  favicon_url: '/favicon.svg',
  og_image_url: '',
  keywords: 'nhà thuốc, mua thuốc online, thuốc chính hãng, nhà thuốc uy tín, nhà thuốc hoàng anh, thuốc kê đơn, thuốc không kê đơn, vitamin, thực phẩm chức năng, dược mỹ phẩm, thiết bị y tế, dược phẩm, sức khỏe, chăm sóc sức khỏe, giao thuốc tận nơi, tư vấn dược sĩ, thuốc giá tốt, nhà thuốc gần đây, đặt thuốc online, giao hàng nhanh',
  tags: [
    'nhà thuốc', 'nhà thuốc hoàng anh', 'mua thuốc online', 'thuốc chính hãng',
    'vitamin', 'thực phẩm chức năng', 'dược mỹ phẩm', 'thiết bị y tế',
    'thuốc kê đơn', 'thuốc không kê đơn', 'dược phẩm',
    'sức khỏe', 'chăm sóc sức khỏe', 'giao thuốc tận nơi',
    'tư vấn dược sĩ', 'thuốc giá tốt', 'nhà thuốc gần đây',
    'thuốc bổ', 'thuốc giảm đau', 'thuốc cảm cúm', 'thuốc dạ dày',
    'thuốc tim mạch', 'thuốc tiểu đường', 'thuốc huyết áp',
    'collagen', 'omega 3', 'canxi', 'vitamin c', 'vitamin d',
    'men vi sinh', 'sữa non', 'sữa bột', 'bỉm tã', 'sản phẩm mẹ bé',
  ],
  contact_phone: '1900 1234',
  contact_email: 'contact@hoanganh.best',
  contact_address: '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
  facebook_url: 'https://facebook.com/nhathuochoanganh',
  zalo_url: 'https://zalo.me/nhathuochoanganh',
  google_analytics: '',
  meta_title: 'Nhà Thuốc Hoàng Anh | Mua Thuốc Online Chính Hãng - Giao Nhanh Toàn Quốc',
  meta_description: 'Nhà Thuốc Hoàng Anh - Hệ thống nhà thuốc uy tín #1 Việt Nam. Hơn 10.000 sản phẩm thuốc, vitamin, TPCN, dược mỹ phẩm chính hãng. Giao hàng nhanh 2h. Tư vấn dược sĩ miễn phí 24/7. Đổi trả dễ dàng trong 30 ngày.',
  footer_text: '© 2026 Nhà Thuốc Hoàng Anh. Tất cả quyền được bảo lưu. Giấy phép kinh doanh số: XXXXX. Đăng ký bởi Bộ Y tế.',
  maintenance_mode: false,
  updated_at: now,
});
print('  ✅ Đã seed cài đặt website chuẩn SEO');

print('');
print('🎉 Hoàn thành seed dữ liệu mẫu!');
print('📊 Thống kê:');
print('   - Nhân viên: ' + db.employees.countDocuments());
print('   - Khách hàng: ' + db.customers.countDocuments());
print('   - Đơn hàng: ' + db.orders.countDocuments());
print('   - Giao dịch thu chi: ' + db.transactions.countDocuments());
print('   - Hóa đơn: ' + db.invoices.countDocuments());
print('   - Chiến dịch MKT: ' + db.campaigns.countDocuments());
print('   - Voucher: ' + db.vouchers.countDocuments());
print('   - Hồ sơ y tế: ' + db.medical_records.countDocuments());
print('   - Phiếu kho: ' + db.inventory_movements.countDocuments());
print('   - Sản phẩm: ' + db.products.countDocuments());
print('   - Danh mục: ' + db.categories.countDocuments());
