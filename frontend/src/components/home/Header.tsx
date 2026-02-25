'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, Phone, ShoppingCart, Menu, X, User, ChevronDown, ChevronRight, MapPin, Truck } from 'lucide-react';
import { publicAPI } from '@/services/api';

interface Category { id: string; name: string; description?: string; }

function toSlug(s: string) {
  return s.toLowerCase()
    .replace(/ă|â|á|à|ả|ã|ạ|ắ|ằ|ẳ|ẵ|ặ|ấ|ầ|ẩ|ẫ|ậ/g, 'a')
    .replace(/đ/g, 'd')
    .replace(/é|è|ẻ|ẽ|ẹ|ê|ế|ề|ể|ễ|ệ/g, 'e')
    .replace(/í|ì|ỉ|ĩ|ị/g, 'i')
    .replace(/ó|ò|ỏ|õ|ọ|ô|ố|ồ|ổ|ỗ|ộ|ơ|ớ|ờ|ở|ỡ|ợ/g, 'o')
    .replace(/ú|ù|ủ|ũ|ụ|ư|ứ|ừ|ử|ữ|ự/g, 'u')
    .replace(/ý|ỳ|ỷ|ỹ|ỵ/g, 'y')
    .replace(/[^a-z0-9]+/g, '-').replace(/--+/g, '-').replace(/^-|-$/g, '');
}

const navItems = [
  { label: 'Thuốc', key: 'thuoc', subs: ['Thuốc kê đơn', 'Thuốc không kê đơn', 'Thuốc giảm đau', 'Thuốc ho - cảm', 'Thuốc tiêu hóa', 'Thuốc kháng sinh', 'Thuốc dị ứng', 'Thuốc mắt - tai - mũi'] },
  { label: 'Thực phẩm chức năng', key: 'tpcn', subs: ['Vitamin tổng hợp', 'Bổ sung canxi', 'Omega 3 - Dầu cá', 'Hỗ trợ xương khớp', 'Hỗ trợ tiêu hóa', 'Hỗ trợ tim mạch', 'Tăng cường miễn dịch', 'Hỗ trợ giảm cân'] },
  { label: 'Dược mỹ phẩm', key: 'dmp', subs: ['Chống nắng', 'Dưỡng ẩm', 'Trị mụn', 'Serum & Tinh chất', 'Tẩy trang', 'Chăm sóc tóc', 'Son môi dưỡng'] },
  { label: 'Chăm sóc cá nhân', key: 'cscd', subs: ['Chăm sóc răng miệng', 'Dầu gội - Sữa tắm', 'Chăm sóc da tay chân', 'Vệ sinh phụ nữ', 'Khử mùi'] },
  { label: 'Thiết bị y tế', key: 'tbyt', subs: ['Máy đo huyết áp', 'Nhiệt kế', 'Máy đo đường huyết', 'Máy xông khí dung', 'Khẩu trang y tế', 'Bông - băng - gạc'] },
  { label: 'Mẹ và bé', key: 'mebe', subs: ['Sữa cho bé', 'Sữa cho mẹ', 'Tã - Bỉm', 'Chăm sóc bé', 'Dinh dưỡng bà bầu'] },
  { label: 'Tiêm chủng', key: 'tiemchung' },
  { label: 'Góc sức khỏe', key: 'suckhoe' },
];

export default function Header() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeNav, setActiveNav] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<any>(null);
  const [userMenu, setUserMenu] = useState(false);
  const navTimeout = useRef<NodeJS.Timeout | null>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateCart = () => {
      try { const c = JSON.parse(localStorage.getItem('ha_cart') || '[]'); setCartCount(c.reduce((s: number, i: any) => s + (i.quantity || 1), 0)); } catch { setCartCount(0); }
    };
    updateCart();
    window.addEventListener('cart-updated', updateCart);
    window.addEventListener('storage', updateCart);
    // Check login
    try {
      const token = localStorage.getItem('customer_token');
      const cu = localStorage.getItem('customer_user');
      if (token && cu) setUser(JSON.parse(cu));
    } catch {}
    return () => { window.removeEventListener('cart-updated', updateCart); window.removeEventListener('storage', updateCart); };
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('customer_token');
    localStorage.removeItem('customer_user');
    setUser(null);
    setUserMenu(false);
  };

  const handleNavEnter = (key: string) => {
    if (navTimeout.current) clearTimeout(navTimeout.current);
    setActiveNav(key);
  };
  const handleNavLeave = () => {
    navTimeout.current = setTimeout(() => setActiveNav(null), 150);
  };

  return (
    <>
      {/* Top bar */}
      <div className="bg-[#1a56db] text-white text-xs hidden sm:block">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-8">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Truck className="w-3 h-3" /> Giao hàng toàn quốc</span>
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Hệ thống 500+ nhà thuốc</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="tel:18006928" className="flex items-center gap-1 hover:underline"><Phone className="w-3 h-3" /> Tư vấn: 1800 6928</a>
          </div>
        </div>
      </div>

      <header className="bg-white sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center h-[60px] gap-3 lg:gap-5">
            {/* Mobile hamburger */}
            <button onClick={() => setMobileMenu(true)} className="lg:hidden p-1.5 -ml-1.5 text-gray-600">
              <Menu className="w-5 h-5" />
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="w-9 h-9 rounded-lg bg-[#1a56db] flex items-center justify-center shadow-sm">
                <span className="text-white font-extrabold text-[11px]">HA</span>
              </div>
              <div className="hidden sm:block leading-none">
                <p className="text-[10px] font-bold text-[#1a56db] tracking-widest">NHÀ THUỐC</p>
                <p className="text-[15px] font-extrabold text-gray-900 -mt-0.5 tracking-tight">HOÀNG ANH</p>
              </div>
            </Link>

            {/* Search */}
            <div className="flex-1 max-w-[520px]">
              <div className={`flex items-center h-[38px] rounded-lg border transition-all ${searchFocused ? 'border-[#1a56db] shadow-[0_0_0_2px_rgba(26,86,219,0.1)]' : 'border-gray-200'}`}>
                <input type="text" placeholder="Tìm thuốc, thực phẩm chức năng, thiết bị y tế..."
                  onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
                  className="flex-1 h-full px-3 text-sm text-gray-700 placeholder:text-gray-400 outline-none bg-transparent rounded-l-lg" />
                <button className="h-full px-3.5 bg-[#1a56db] hover:bg-[#1648c0] transition-colors rounded-r-lg">
                  <Search className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1">
              <a href="tel:18006928" className="hidden lg:flex flex-col items-center px-2.5 py-1 rounded-lg hover:bg-gray-50 transition-colors">
                <Phone className="w-[18px] h-[18px] text-[#1a56db] mb-0.5" />
                <span className="text-[10px] text-gray-500 font-medium">Tư vấn</span>
              </a>
              {user ? (
                <div ref={userMenuRef} className="relative hidden md:block">
                  <button onClick={() => setUserMenu(!userMenu)} className="flex flex-col items-center px-2.5 py-1 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="w-[18px] h-[18px] rounded-full bg-[#1a56db] flex items-center justify-center mb-0.5">
                      <span className="text-[8px] font-bold text-white">{(user.full_name || user.username || 'U')[0].toUpperCase()}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-medium max-w-[60px] truncate">{user.full_name || user.username || 'Tài khoản'}</span>
                  </button>
                  {userMenu && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 z-50">
                      <div className="px-3 py-2 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-800 truncate">{user.full_name || user.username}</p>
                        <p className="text-xs text-gray-400 truncate">{user.email || user.phone || ''}</p>
                      </div>
                      <Link href="/tai-khoan" onClick={() => setUserMenu(false)} className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-[#1a56db]">Trang cá nhân</Link>
                      <Link href="/don-hang" onClick={() => setUserMenu(false)} className="block px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-[#1a56db]">Đơn hàng của tôi</Link>
                      <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-50">Đăng xuất</button>
                    </div>
                  )}
                </div>
              ) : (
                <Link href="/dang-nhap" className="hidden md:flex flex-col items-center px-2.5 py-1 rounded-lg hover:bg-gray-50 transition-colors">
                  <User className="w-[18px] h-[18px] text-[#1a56db] mb-0.5" />
                  <span className="text-[10px] text-gray-500 font-medium">Đăng nhập</span>
                </Link>
              )}
              <Link href="/cart" className="relative flex flex-col items-center px-2.5 py-1 rounded-lg hover:bg-gray-50 transition-colors">
                <ShoppingCart className="w-[18px] h-[18px] text-[#1a56db] mb-0.5" />
                <span className="text-[10px] text-gray-500 font-medium">Giỏ hàng</span>
                {cartCount > 0 && (
                  <span className="absolute top-0 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{cartCount}</span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Category nav with dropdowns */}
        <div className="border-t border-gray-100 hidden lg:block bg-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center">
              {navItems.map((item) => (
                <div key={item.key} className="relative"
                  onMouseEnter={() => handleNavEnter(item.key)}
                  onMouseLeave={handleNavLeave}>
                  <button className={`flex items-center gap-1 px-3 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors ${activeNav === item.key ? 'text-[#1a56db] bg-blue-50/60' : 'text-gray-600 hover:text-[#1a56db]'}`}>
                    {item.label}
                    {item.subs && <ChevronDown className={`w-3 h-3 transition-transform ${activeNav === item.key ? 'rotate-180' : ''}`} />}
                  </button>

                  {/* Dropdown */}
                  {item.subs && activeNav === item.key && (
                    <div className="absolute top-full left-0 w-56 bg-white rounded-b-xl shadow-lg border border-gray-100 border-t-2 border-t-[#1a56db] py-1.5 z-50"
                      onMouseEnter={() => handleNavEnter(item.key)} onMouseLeave={handleNavLeave}>
                      {item.subs.map((sub, j) => (
                        <Link key={j} href={`/danh-muc/${toSlug(sub)}`} className="flex items-center justify-between px-4 py-2 text-sm text-gray-600 hover:text-[#1a56db] hover:bg-blue-50/40 transition-colors">
                          {sub}
                          <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                        </Link>
                      ))}
                      <Link href={`/danh-muc/${toSlug(item.label)}`} className="flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-[#1a56db] hover:bg-blue-50 border-t border-gray-100 mt-1">
                        Xem tất cả {item.label} →
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenu(false)} />
          <div className="fixed left-0 top-0 bottom-0 w-[280px] bg-white shadow-2xl overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-[#1a56db]">
              <span className="font-bold text-white text-sm">Nhà Thuốc Hoàng Anh</span>
              <button onClick={() => setMobileMenu(false)} className="p-1 text-white/70 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-2">
              {user ? (
                <div className="px-3 py-3 mb-1">
                  <p className="text-sm font-medium text-gray-800">{user.full_name || user.username}</p>
                  <p className="text-xs text-gray-400">{user.email || user.phone || ''}</p>
                  <button onClick={() => { handleLogout(); setMobileMenu(false); }} className="mt-2 text-xs text-red-500 hover:underline">Đăng xuất</button>
                </div>
              ) : (
                <Link href="/dang-nhap" onClick={() => setMobileMenu(false)}
                  className="flex items-center gap-3 px-3 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg mb-1">
                  <User className="w-4 h-4 text-[#1a56db]" /> Đăng nhập / Đăng ký
                </Link>
              )}
              <hr className="my-1 border-gray-100" />
              {navItems.map((item) => (
                <div key={item.key}>
                  <button className="w-full text-left px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 rounded-lg">{item.label}</button>
                  {item.subs && (
                    <div className="pl-6 pb-1">
                      {item.subs.slice(0, 4).map((sub, j) => (
                        <Link key={j} href={`/danh-muc/${toSlug(sub)}`} onClick={() => setMobileMenu(false)} className="block px-3 py-1.5 text-xs text-gray-500 hover:text-[#1a56db]">{sub}</Link>
                      ))}
                      <Link href={`/danh-muc/${toSlug(item.label)}`} onClick={() => setMobileMenu(false)} className="block px-3 py-1.5 text-xs font-semibold text-[#1a56db]">Xem tất cả →</Link>
                    </div>
                  )}
                </div>
              ))}
              <hr className="my-1 border-gray-100" />
              <a href="tel:18006928" className="flex items-center gap-3 px-3 py-3 text-sm text-gray-700 hover:bg-gray-50 rounded-lg">
                <Phone className="w-4 h-4 text-[#1a56db]" /> Hotline: 1800 6928
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
