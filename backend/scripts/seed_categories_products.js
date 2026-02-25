// Seed danh mục cha/con + sản phẩm mẫu với ảnh thật
// Chạy: mongosh hoanganh_erp /opt/hoanganh.best/backend/scripts/seed_categories_products.js

const db = db.getSiblingDB('hoanganh_erp');
const now = new Date();

// ========== XÓA DỮ LIỆU CŨ ==========
db.categories.drop();
db.products.drop();
print('🗑️ Đã xóa categories và products cũ');

// ========== DANH MỤC CHA ==========
const parentCategories = [
  { name: 'Thuốc', slug: 'thuoc', icon: 'pill', sort_order: 1 },
  { name: 'Thực phẩm chức năng', slug: 'thuc-pham-chuc-nang', icon: 'heart', sort_order: 2 },
  { name: 'Dược mỹ phẩm', slug: 'duoc-my-pham', icon: 'sparkles', sort_order: 3 },
  { name: 'Chăm sóc cá nhân', slug: 'cham-soc-ca-nhan', icon: 'shield', sort_order: 4 },
  { name: 'Thiết bị y tế', slug: 'thiet-bi-y-te', icon: 'stethoscope', sort_order: 5 },
  { name: 'Mẹ và bé', slug: 'me-va-be', icon: 'baby', sort_order: 6 },
];

const parentIds = {};
parentCategories.forEach(cat => {
  const res = db.categories.insertOne({
    ...cat, parent_id: null, is_active: true, created_at: now, updated_at: now
  });
  parentIds[cat.slug] = res.insertedId;
  print('  ✅ Danh mục cha: ' + cat.name);
});

// ========== DANH MỤC CON ==========
const subCategories = {
  'thuoc': [
    { name: 'Thuốc kê đơn', slug: 'thuoc-ke-don' },
    { name: 'Thuốc không kê đơn', slug: 'thuoc-khong-ke-don' },
    { name: 'Thuốc giảm đau', slug: 'thuoc-giam-dau' },
    { name: 'Thuốc ho - cảm', slug: 'thuoc-ho-cam' },
    { name: 'Thuốc tiêu hóa', slug: 'thuoc-tieu-hoa' },
    { name: 'Thuốc kháng sinh', slug: 'thuoc-khang-sinh' },
    { name: 'Thuốc dị ứng', slug: 'thuoc-di-ung' },
    { name: 'Thuốc mắt - tai - mũi', slug: 'thuoc-mat-tai-mui' },
  ],
  'thuc-pham-chuc-nang': [
    { name: 'Vitamin tổng hợp', slug: 'vitamin-tong-hop' },
    { name: 'Bổ sung canxi', slug: 'bo-sung-canxi' },
    { name: 'Omega 3 - Dầu cá', slug: 'omega-3-dau-ca' },
    { name: 'Hỗ trợ xương khớp', slug: 'ho-tro-xuong-khop' },
    { name: 'Hỗ trợ tiêu hóa', slug: 'ho-tro-tieu-hoa' },
    { name: 'Hỗ trợ tim mạch', slug: 'ho-tro-tim-mach' },
    { name: 'Tăng cường miễn dịch', slug: 'tang-cuong-mien-dich' },
    { name: 'Hỗ trợ giảm cân', slug: 'ho-tro-giam-can' },
  ],
  'duoc-my-pham': [
    { name: 'Chống nắng', slug: 'chong-nang' },
    { name: 'Dưỡng ẩm', slug: 'duong-am' },
    { name: 'Trị mụn', slug: 'tri-mun' },
    { name: 'Serum & Tinh chất', slug: 'serum-tinh-chat' },
    { name: 'Tẩy trang', slug: 'tay-trang' },
    { name: 'Chăm sóc tóc', slug: 'cham-soc-toc' },
  ],
  'cham-soc-ca-nhan': [
    { name: 'Chăm sóc răng miệng', slug: 'cham-soc-rang-mieng' },
    { name: 'Dầu gội - Sữa tắm', slug: 'dau-goi-sua-tam' },
    { name: 'Chăm sóc da tay chân', slug: 'cham-soc-da-tay-chan' },
    { name: 'Vệ sinh phụ nữ', slug: 've-sinh-phu-nu' },
    { name: 'Khử mùi', slug: 'khu-mui' },
  ],
  'thiet-bi-y-te': [
    { name: 'Máy đo huyết áp', slug: 'may-do-huyet-ap' },
    { name: 'Nhiệt kế', slug: 'nhiet-ke' },
    { name: 'Máy đo đường huyết', slug: 'may-do-duong-huyet' },
    { name: 'Khẩu trang y tế', slug: 'khau-trang-y-te' },
    { name: 'Bông - băng - gạc', slug: 'bong-bang-gac' },
  ],
  'me-va-be': [
    { name: 'Sữa cho bé', slug: 'sua-cho-be' },
    { name: 'Sữa cho mẹ', slug: 'sua-cho-me' },
    { name: 'Tã - Bỉm', slug: 'ta-bim' },
    { name: 'Chăm sóc bé', slug: 'cham-soc-be' },
    { name: 'Dinh dưỡng bà bầu', slug: 'dinh-duong-ba-bau' },
  ],
};

const subIds = {};
let sortIdx = 100;
Object.keys(subCategories).forEach(parentSlug => {
  subCategories[parentSlug].forEach(sub => {
    const res = db.categories.insertOne({
      ...sub, parent_id: parentIds[parentSlug], icon: '', sort_order: sortIdx++, is_active: true, created_at: now, updated_at: now
    });
    subIds[sub.slug] = { id: res.insertedId, name: sub.name, parentSlug };
  });
});
print('  ✅ Đã seed ' + Object.keys(subIds).length + ' danh mục con');

// ========== SẢN PHẨM ==========
// Dùng ảnh placeholder từ placehold.co với text tên sản phẩm
function img(name) {
  const colors = ['0D6EFD/fff', '198754/fff', 'DC3545/fff', 'FFC107/000', '6F42C1/fff', '0DCAF0/000', 'FD7E14/fff', '20C997/fff'];
  const c = colors[Math.floor(Math.random() * colors.length)];
  const text = encodeURIComponent(name.substring(0, 20));
  return 'https://placehold.co/400x400/' + c + '?text=' + text;
}

const allProducts = [];
let skuIdx = 1;

function addProducts(subSlug, products) {
  const sub = subIds[subSlug];
  if (!sub) return;
  products.forEach(p => {
    const sku = 'SP' + String(skuIdx++).padStart(4, '0');
    allProducts.push({
      sku,
      name: p.name,
      slug: p.name.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-'),
      description: p.desc || '',
      category_id: sub.id,
      category_name: sub.name,
      unit: p.unit || 'Hộp',
      images: [img(p.name)],
      cost_price: p.cost || Math.round(p.price * 0.6),
      retail_price: p.price,
      wholesale_price: Math.round(p.price * 0.85),
      vat_rate: 5,
      min_stock: 10,
      is_active: true,
      attributes: p.attr || {},
      created_at: now,
      updated_at: now,
    });
  });
}

// --- THUỐC ---
addProducts('thuoc-ke-don', [
  { name: 'Amoxicillin 500mg', price: 85000, unit: 'Hộp 20 viên', desc: 'Kháng sinh phổ rộng điều trị nhiễm khuẩn đường hô hấp, tiết niệu' },
  { name: 'Augmentin 625mg', price: 165000, unit: 'Hộp 14 viên', desc: 'Kháng sinh kết hợp Amoxicillin + Acid Clavulanic' },
  { name: 'Cefixime 200mg', price: 120000, unit: 'Hộp 10 viên', desc: 'Kháng sinh Cephalosporin thế hệ 3' },
]);
addProducts('thuoc-khong-ke-don', [
  { name: 'Paracetamol 500mg Typ', price: 25000, unit: 'Hộp 100 viên', desc: 'Thuốc giảm đau, hạ sốt thông dụng' },
  { name: 'Decolgen Forte', price: 42000, unit: 'Hộp 25 viên', desc: 'Thuốc trị cảm cúm, nhức đầu, sổ mũi' },
  { name: 'Efferalgan 500mg sủi', price: 68000, unit: 'Tuýp 16 viên', desc: 'Viên sủi giảm đau hạ sốt vị cam' },
]);
addProducts('thuoc-giam-dau', [
  { name: 'Ibuprofen 400mg', price: 35000, unit: 'Hộp 30 viên', desc: 'Giảm đau, kháng viêm không steroid' },
  { name: 'Celecoxib 200mg', price: 95000, unit: 'Hộp 30 viên', desc: 'Giảm đau xương khớp, viêm khớp dạng thấp' },
  { name: 'Daflon 500mg', price: 125000, unit: 'Hộp 30 viên', desc: 'Trị suy giãn tĩnh mạch, trĩ' },
]);
addProducts('thuoc-ho-cam', [
  { name: 'Prospan siro ho', price: 115000, unit: 'Chai 100ml', desc: 'Siro ho thảo dược lá thường xuân cho cả gia đình' },
  { name: 'Thuốc ho Bảo Thanh', price: 55000, unit: 'Chai 125ml', desc: 'Siro ho thảo dược truyền thống Việt Nam' },
  { name: 'Tiffy Dey', price: 38000, unit: 'Hộp 25 viên', desc: 'Thuốc trị cảm cúm, nghẹt mũi, đau đầu' },
]);
addProducts('thuoc-tieu-hoa', [
  { name: 'Smecta 3g', price: 78000, unit: 'Hộp 30 gói', desc: 'Thuốc trị tiêu chảy, bảo vệ niêm mạc dạ dày' },
  { name: 'Omeprazol 20mg', price: 45000, unit: 'Hộp 30 viên', desc: 'Thuốc trị loét dạ dày, trào ngược' },
  { name: 'Domperidon 10mg', price: 32000, unit: 'Hộp 30 viên', desc: 'Thuốc chống nôn, đầy hơi, khó tiêu' },
]);
addProducts('thuoc-khang-sinh', [
  { name: 'Azithromycin 250mg', price: 72000, unit: 'Hộp 6 viên', desc: 'Kháng sinh Macrolid điều trị viêm phổi, viêm họng' },
  { name: 'Ciprofloxacin 500mg', price: 55000, unit: 'Hộp 20 viên', desc: 'Kháng sinh Quinolone trị nhiễm trùng đường tiểu' },
]);
addProducts('thuoc-di-ung', [
  { name: 'Loratadin 10mg', price: 22000, unit: 'Hộp 100 viên', desc: 'Thuốc kháng histamin chống dị ứng, mề đay' },
  { name: 'Cetirizin 10mg', price: 28000, unit: 'Hộp 30 viên', desc: 'Thuốc chống dị ứng thế hệ 2' },
  { name: 'Fexofenadin 180mg', price: 85000, unit: 'Hộp 10 viên', desc: 'Chống dị ứng không gây buồn ngủ' },
]);
addProducts('thuoc-mat-tai-mui', [
  { name: 'Tobradex nhỏ mắt', price: 95000, unit: 'Lọ 5ml', desc: 'Thuốc nhỏ mắt kháng sinh + corticoid' },
  { name: 'Nước muối sinh lý NaCl 0.9%', price: 18000, unit: 'Hộp 30 ống', desc: 'Rửa mắt, mũi hàng ngày' },
]);

// --- THỰC PHẨM CHỨC NĂNG ---
addProducts('vitamin-tong-hop', [
  { name: 'Centrum Adults', price: 385000, unit: 'Hộp 100 viên', desc: 'Vitamin tổng hợp cho người lớn, bổ sung A-Z' },
  { name: 'Kirkland Signature Daily Multi', price: 320000, unit: 'Hộp 500 viên', desc: 'Vitamin tổng hợp Mỹ hàng ngày' },
  { name: 'Nature Made Multi Complete', price: 275000, unit: 'Hộp 300 viên', desc: 'Vitamin tổng hợp đầy đủ khoáng chất' },
]);
addProducts('bo-sung-canxi', [
  { name: 'Calcium 600mg + D3', price: 195000, unit: 'Hộp 60 viên', desc: 'Bổ sung canxi và vitamin D3 cho xương chắc khỏe' },
  { name: 'Osteocare Original', price: 245000, unit: 'Hộp 90 viên', desc: 'Canxi kết hợp Magie, Kẽm và Vitamin D' },
]);
addProducts('omega-3-dau-ca', [
  { name: 'Kirkland Fish Oil 1000mg', price: 350000, unit: 'Hộp 400 viên', desc: 'Dầu cá Omega 3 nhập khẩu Mỹ, tốt cho tim mạch' },
  { name: 'Blackmores Fish Oil 1000', price: 285000, unit: 'Hộp 200 viên', desc: 'Dầu cá Úc bổ sung EPA DHA' },
  { name: 'Nature Made Fish Oil 1200mg', price: 310000, unit: 'Hộp 200 viên', desc: 'Omega 3 hỗ trợ trí não, mắt, tim mạch' },
]);
addProducts('ho-tro-xuong-khop', [
  { name: 'Glucosamine 1500mg', price: 420000, unit: 'Hộp 180 viên', desc: 'Hỗ trợ tái tạo sụn khớp, giảm đau khớp' },
  { name: 'Kirkland Glucosamine HCl', price: 480000, unit: 'Hộp 375 viên', desc: 'Glucosamine kết hợp MSM bảo vệ khớp' },
]);
addProducts('ho-tro-tieu-hoa', [
  { name: 'Probiotics 50 Billion CFU', price: 365000, unit: 'Hộp 30 viên', desc: 'Lợi khuẩn đường ruột, hỗ trợ tiêu hóa' },
  { name: 'BioGaia Protectis', price: 285000, unit: 'Lọ 10ml', desc: 'Men vi sinh Thụy Điển cho trẻ em' },
]);
addProducts('ho-tro-tim-mach', [
  { name: 'Coenzyme Q10 Nature Made', price: 445000, unit: 'Hộp 72 viên', desc: 'Hỗ trợ sức khỏe tim mạch, chống oxy hóa' },
  { name: 'Nattokinase 2000FU', price: 520000, unit: 'Hộp 120 viên', desc: 'Hỗ trợ tuần hoàn máu, ngăn đông máu' },
]);
addProducts('tang-cuong-mien-dich', [
  { name: 'Vitamin C 1000mg Kirkland', price: 225000, unit: 'Hộp 500 viên', desc: 'Tăng cường miễn dịch, chống oxy hóa' },
  { name: 'Echinacea Purpurea', price: 195000, unit: 'Hộp 60 viên', desc: 'Thảo dược tăng cường hệ miễn dịch' },
  { name: 'Sambucol Black Elderberry', price: 345000, unit: 'Chai 120ml', desc: 'Siro cơm cháy đen tăng đề kháng' },
]);
addProducts('ho-tro-giam-can', [
  { name: 'Garcinia Cambogia', price: 275000, unit: 'Hộp 90 viên', desc: 'Hỗ trợ giảm cân từ quả bứa thiên nhiên' },
  { name: 'CLA 1250mg', price: 320000, unit: 'Hộp 180 viên', desc: 'Acid Linoleic hỗ trợ đốt mỡ' },
]);

// --- DƯỢC MỸ PHẨM ---
addProducts('chong-nang', [
  { name: 'La Roche-Posay Anthelios SPF50+', price: 420000, unit: 'Tuýp 50ml', desc: 'Kem chống nắng kiểm soát dầu, bảo vệ da' },
  { name: 'Anessa Perfect UV SPF50+', price: 485000, unit: 'Chai 60ml', desc: 'Kem chống nắng Nhật Bản chống nước' },
  { name: 'Skin Aqua Tone Up UV', price: 195000, unit: 'Tuýp 80g', desc: 'Kem chống nắng nâng tông da' },
]);
addProducts('duong-am', [
  { name: 'CeraVe Moisturizing Cream', price: 345000, unit: 'Hũ 340g', desc: 'Kem dưỡng ẩm phục hồi hàng rào da' },
  { name: 'Bioderma Atoderm Crème', price: 295000, unit: 'Tuýp 200ml', desc: 'Kem dưỡng ẩm cho da khô, nhạy cảm' },
  { name: 'Eucerin Aquaporin Active', price: 385000, unit: 'Tuýp 50ml', desc: 'Gel dưỡng ẩm cấp nước chuyên sâu' },
]);
addProducts('tri-mun', [
  { name: 'La Roche-Posay Effaclar Duo+', price: 465000, unit: 'Tuýp 40ml', desc: 'Kem trị mụn, giảm thâm, se khít lỗ chân lông' },
  { name: 'Benzac AC 5% Gel', price: 145000, unit: 'Tuýp 60g', desc: 'Gel trị mụn Benzoyl Peroxide 5%' },
  { name: 'Differin Gel 0.1%', price: 185000, unit: 'Tuýp 30g', desc: 'Gel trị mụn Adapalene, ngăn mụn tái phát' },
]);
addProducts('serum-tinh-chat', [
  { name: 'The Ordinary Niacinamide 10%', price: 215000, unit: 'Lọ 30ml', desc: 'Serum kiểm soát dầu, thu nhỏ lỗ chân lông' },
  { name: 'La Roche-Posay Hyalu B5 Serum', price: 685000, unit: 'Lọ 30ml', desc: 'Serum cấp ẩm, phục hồi da với Hyaluronic Acid' },
]);
addProducts('tay-trang', [
  { name: 'Bioderma Sensibio H2O', price: 345000, unit: 'Chai 500ml', desc: 'Nước tẩy trang dịu nhẹ cho da nhạy cảm' },
  { name: 'Garnier Micellar Water', price: 155000, unit: 'Chai 400ml', desc: 'Nước tẩy trang cho mọi loại da' },
]);
addProducts('cham-soc-toc', [
  { name: 'L\'Oreal Elseve Hyaluron', price: 175000, unit: 'Chai 400ml', desc: 'Dầu gội phục hồi, cấp ẩm cho tóc khô' },
  { name: 'Moroccanoil Treatment', price: 580000, unit: 'Lọ 100ml', desc: 'Dầu dưỡng tóc Argan cao cấp' },
]);

// --- CHĂM SÓC CÁ NHÂN ---
addProducts('cham-soc-rang-mieng', [
  { name: 'Sensodyne Repair & Protect', price: 75000, unit: 'Tuýp 100g', desc: 'Kem đánh răng cho răng nhạy cảm' },
  { name: 'Listerine Cool Mint', price: 85000, unit: 'Chai 750ml', desc: 'Nước súc miệng diệt khuẩn' },
  { name: 'Oral-B CrossAction', price: 65000, unit: 'Cái', desc: 'Bàn chải đánh răng lông mềm' },
]);
addProducts('dau-goi-sua-tam', [
  { name: 'Dove Deeply Nourishing', price: 95000, unit: 'Chai 500ml', desc: 'Sữa tắm dưỡng ẩm chuyên sâu' },
  { name: 'Head & Shoulders Cool Menthol', price: 115000, unit: 'Chai 630ml', desc: 'Dầu gội trị gàu mát lạnh' },
]);
addProducts('cham-soc-da-tay-chan', [
  { name: 'Vaseline Healthy White', price: 85000, unit: 'Hũ 350ml', desc: 'Sữa dưỡng thể trắng da, SPF24' },
  { name: 'Neutrogena Hand Cream', price: 125000, unit: 'Tuýp 75ml', desc: 'Kem dưỡng tay đậm đặc chống nứt nẻ' },
]);
addProducts('ve-sinh-phu-nu', [
  { name: 'Betadine Feminine Wash', price: 95000, unit: 'Chai 250ml', desc: 'Dung dịch vệ sinh phụ nữ diệt khuẩn' },
  { name: 'Lactacyd FH', price: 78000, unit: 'Chai 150ml', desc: 'Dung dịch vệ sinh dịu nhẹ hàng ngày' },
]);
addProducts('khu-mui', [
  { name: 'Rexona Shower Clean', price: 62000, unit: 'Lăn 50ml', desc: 'Lăn khử mùi 48h khô thoáng' },
  { name: 'Nivea Dry Comfort', price: 72000, unit: 'Xịt 150ml', desc: 'Xịt khử mùi chống ẩm ướt' },
]);

// --- THIẾT BỊ Y TẾ ---
addProducts('may-do-huyet-ap', [
  { name: 'Omron HEM-7121', price: 850000, unit: 'Cái', desc: 'Máy đo huyết áp bắp tay tự động Omron' },
  { name: 'Microlife B3 Basic', price: 720000, unit: 'Cái', desc: 'Máy đo huyết áp bắp tay Microlife' },
]);
addProducts('nhiet-ke', [
  { name: 'Omron MC-246', price: 85000, unit: 'Cái', desc: 'Nhiệt kế điện tử đầu mềm' },
  { name: 'Infrared Forehead Thermometer', price: 450000, unit: 'Cái', desc: 'Nhiệt kế hồng ngoại đo trán không tiếp xúc' },
]);
addProducts('may-do-duong-huyet', [
  { name: 'Accu-Chek Instant', price: 680000, unit: 'Bộ', desc: 'Máy đo đường huyết Accu-Chek chính hãng' },
  { name: 'OneTouch Select Plus', price: 550000, unit: 'Bộ', desc: 'Máy đo đường huyết OneTouch' },
]);
addProducts('khau-trang-y-te', [
  { name: 'Khẩu trang y tế 4 lớp', price: 45000, unit: 'Hộp 50 cái', desc: 'Khẩu trang y tế kháng khuẩn 4 lớp' },
  { name: 'Khẩu trang N95 3M', price: 35000, unit: 'Cái', desc: 'Khẩu trang N95 lọc bụi mịn PM2.5' },
]);
addProducts('bong-bang-gac', [
  { name: 'Băng keo cá nhân Urgo', price: 32000, unit: 'Hộp 20 miếng', desc: 'Băng cá nhân chống thấm nước' },
  { name: 'Gạc y tế vô trùng', price: 25000, unit: 'Gói 10 miếng', desc: 'Gạc vô trùng dùng trong y tế' },
]);

// --- MẸ VÀ BÉ ---
addProducts('sua-cho-be', [
  { name: 'Nan Optipro 1', price: 385000, unit: 'Lon 800g', desc: 'Sữa bột cho trẻ 0-6 tháng tuổi' },
  { name: 'Enfamil A+ 1', price: 445000, unit: 'Lon 830g', desc: 'Sữa bột bổ sung DHA cho não bộ' },
  { name: 'Similac IQ Plus 3', price: 395000, unit: 'Lon 900g', desc: 'Sữa phát triển trí não cho trẻ 1-3 tuổi' },
]);
addProducts('sua-cho-me', [
  { name: 'Frisomum Gold', price: 425000, unit: 'Lon 900g', desc: 'Sữa bầu bổ sung DHA, Axit Folic' },
  { name: 'Anmum Materna', price: 365000, unit: 'Lon 800g', desc: 'Sữa cho bà bầu và cho con bú' },
]);
addProducts('ta-bim', [
  { name: 'Bobby size M 76 miếng', price: 285000, unit: 'Gói', desc: 'Tã dán Bobby siêu thấm cho bé 6-11kg' },
  { name: 'Huggies Dry size L 68 miếng', price: 295000, unit: 'Gói', desc: 'Tã dán Huggies thấm hút siêu nhanh' },
]);
addProducts('cham-soc-be', [
  { name: 'Johnson Baby Shampoo', price: 75000, unit: 'Chai 500ml', desc: 'Dầu gội dịu nhẹ không cay mắt cho bé' },
  { name: 'Pigeon Baby Lotion', price: 95000, unit: 'Chai 200ml', desc: 'Sữa dưỡng ẩm cho da bé' },
]);
addProducts('dinh-duong-ba-bau', [
  { name: 'Elevit Bayer', price: 485000, unit: 'Hộp 30 viên', desc: 'Vitamin tổng hợp cho bà bầu từ Bayer' },
  { name: 'Axit Folic 5mg', price: 35000, unit: 'Hộp 30 viên', desc: 'Bổ sung Axit Folic trước và trong thai kỳ' },
]);

// Insert tất cả products
if (allProducts.length > 0) {
  db.products.insertMany(allProducts);
  print('  ✅ Đã seed ' + allProducts.length + ' sản phẩm');
}

// ========== SEED MEDICAL RECORDS (fix API 500) ==========
if (db.medical_records.countDocuments() === 0) {
  db.medical_records.insertMany([
    { record_no: 'MR001', patient_name: 'Nguyễn Văn A', patient_phone: '0901234001', symptoms: 'Đau đầu, sốt nhẹ', diagnosis: 'Cảm cúm', treatment: 'Paracetamol 500mg x 3 lần/ngày', doctor_name: 'BS. Hoàng Minh Đức', status: 'completed', created_by: 'admin', created_at: now, updated_at: now },
    { record_no: 'MR002', patient_name: 'Trần Thị B', patient_phone: '0911111002', symptoms: 'Ho kéo dài, khó thở', diagnosis: 'Viêm phế quản', treatment: 'Amoxicillin 500mg, Prospan siro', doctor_name: 'BS. Phạm Thị Dung', status: 'in_progress', created_by: 'admin', created_at: now, updated_at: now },
  ]);
  print('  ✅ Đã seed 2 hồ sơ y tế');
}

// ========== SUMMARY ==========
print('\n📊 Tổng kết:');
print('   Danh mục cha: ' + parentCategories.length);
print('   Danh mục con: ' + Object.keys(subIds).length);
print('   Sản phẩm: ' + db.products.countDocuments());
print('   Hồ sơ y tế: ' + db.medical_records.countDocuments());
print('✅ Hoàn tất seed!');
