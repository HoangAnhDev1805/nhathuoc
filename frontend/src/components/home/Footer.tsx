'use client';

import { Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-10">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Về chúng tôi */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-md bg-[#1a56db] flex items-center justify-center">
                <span className="text-white font-bold text-[10px]">HA</span>
              </div>
              <span className="font-bold text-gray-900 text-sm">Nhà Thuốc Hoàng Anh</span>
            </div>
            <ul className="space-y-2">
              {['Giới thiệu', 'Hệ thống cửa hàng', 'Giấy phép kinh doanh', 'Chính sách bảo mật', 'Điều khoản sử dụng'].map((s, i) => (
                <li key={i}><a href="#" className="text-xs text-gray-500 hover:text-[#1a56db] transition-colors">{s}</a></li>
              ))}
            </ul>
          </div>

          {/* Danh mục */}
          <div>
            <h4 className="font-semibold text-gray-900 text-sm mb-4">Danh mục</h4>
            <ul className="space-y-2">
              {['Thuốc', 'Thực phẩm chức năng', 'Dược mỹ phẩm', 'Chăm sóc cá nhân', 'Thiết bị y tế', 'Tiêm chủng'].map((s, i) => (
                <li key={i}><a href="#" className="text-xs text-gray-500 hover:text-[#1a56db] transition-colors">{s}</a></li>
              ))}
            </ul>
          </div>

          {/* Hỗ trợ */}
          <div>
            <h4 className="font-semibold text-gray-900 text-sm mb-4">Tìm hiểu thêm</h4>
            <ul className="space-y-2">
              {['Góc sức khỏe', 'Tra cứu thuốc', 'Bệnh thường gặp', 'Chính sách đổi trả', 'Chính sách giao hàng', 'Hướng dẫn mua hàng'].map((s, i) => (
                <li key={i}><a href="#" className="text-xs text-gray-500 hover:text-[#1a56db] transition-colors">{s}</a></li>
              ))}
            </ul>
          </div>

          {/* Liên hệ */}
          <div>
            <h4 className="font-semibold text-gray-900 text-sm mb-4">Liên hệ</h4>
            <div className="space-y-3">
              <a href="tel:18006928" className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#1a56db] transition-colors">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <div>
                  <p className="font-medium">1800 6928</p>
                  <p className="text-[11px] text-gray-400">8:00 - 22:00 hàng ngày</p>
                </div>
              </a>
              <a href="mailto:info@hoanganh.best" className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#1a56db] transition-colors">
                <Mail className="w-4 h-4 flex-shrink-0" /> info@hoanganh.best
              </a>
              <div className="flex items-start gap-2 text-sm text-gray-500">
                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>TP. Hồ Chí Minh, Việt Nam</span>
              </div>
            </div>

            <h4 className="font-semibold text-gray-900 text-sm mt-5 mb-3">Thanh toán</h4>
            <div className="flex flex-wrap gap-1.5">
              {['VISA', 'MC', 'JCB', 'MoMo', 'ZaloPay', 'VNPay'].map((p, i) => (
                <span key={i} className="px-2 py-1 bg-gray-50 border border-gray-100 rounded text-[10px] font-semibold text-gray-500">{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs text-gray-400">© 2026 Nhà Thuốc Hoàng Anh. Hệ thống nhà thuốc uy tín hàng đầu Việt Nam.</p>
        </div>
      </div>
    </footer>
  );
}
