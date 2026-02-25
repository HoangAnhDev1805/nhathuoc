'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, ShoppingCart, Package, Users, Warehouse,
  TrendingUp, Heart, Megaphone, DollarSign, BarChart3,
  ChevronDown, ChevronRight, Menu, X, LogOut, User,
  Settings, Bell, Store, FileText, UserCheck
} from 'lucide-react';
import { authAPI, dashboardAPI, clearTokens } from '@/services/api';

interface NavItem {
  label: string;
  href?: string;
  icon: any;
  children?: { label: string; href: string }[];
}

const navItems: NavItem[] = [
  { label: 'Tổng quan', href: '/admin', icon: LayoutDashboard },
  {
    label: 'Cửa hàng', icon: Store, children: [
      { label: 'Dashboard', href: '/admin/store' },
      { label: 'POS - Tạo đơn', href: '/admin/store/pos' },
      { label: 'Đơn hàng B2C', href: '/admin/orders?type=b2c' },
      { label: 'Đơn hàng online', href: '/admin/orders?type=online' },
    ]
  },
  {
    label: 'Y tế', icon: Heart, children: [
      { label: 'Dashboard', href: '/admin/medical' },
      { label: 'Hồ sơ khám', href: '/admin/medical/records' },
    ]
  },
  {
    label: 'Bán buôn B2B', icon: ShoppingCart, children: [
      { label: 'Tạo đơn B2B', href: '/admin/orders/create?type=b2b' },
      { label: 'Danh sách đơn', href: '/admin/orders?type=b2b' },
    ]
  },
  {
    label: 'Kho hàng', icon: Warehouse, children: [
      { label: 'Sản phẩm', href: '/admin/products' },
      { label: 'Danh mục', href: '/admin/categories' },
      { label: 'Tồn kho', href: '/admin/inventory' },
      { label: 'Nhập/Xuất kho', href: '/admin/inventory/movements' },
    ]
  },
  {
    label: 'Marketing', icon: Megaphone, children: [
      { label: 'Chiến dịch', href: '/admin/marketing/campaigns' },
      { label: 'Voucher', href: '/admin/marketing/vouchers' },
    ]
  },
  { label: 'Khách hàng', href: '/admin/customers', icon: Users },
  {
    label: 'Nhân sự', icon: UserCheck, children: [
      { label: 'Nhân viên', href: '/admin/employees' },
      { label: 'Bảng lương', href: '/admin/payroll' },
    ]
  },
  {
    label: 'Tài chính', icon: DollarSign, children: [
      { label: 'Thu chi', href: '/admin/finance/transactions' },
      { label: 'Hóa đơn', href: '/admin/finance/invoices' },
    ]
  },
  { label: 'Bài viết', href: '/admin/articles', icon: FileText },
  { label: 'Báo cáo', href: '/admin/reports', icon: BarChart3 },
  { label: 'Tài khoản', href: '/admin/users', icon: UserCheck },
  { label: 'Cài đặt', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [badges, setBadges] = useState<Record<string, number>>({});
  const [lastOrderCount, setLastOrderCount] = useState<number | null>(null);

  // Nếu đang ở trang login thì không cần auth check
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }
    authAPI.me().then(res => {
      setUser(res.data);
      setLoading(false);
    }).catch(() => {
      clearTokens();
      router.push('/admin/login');
    });
  }, [router, isLoginPage]);

  // Fetch badge counts + check new orders for notification
  useEffect(() => {
    if (isLoginPage || loading) return;
    const fetchBadges = () => {
      dashboardAPI.get().then(res => {
        const d = res.data;
        if (d) {
          setBadges({
            orders: d.pending_orders || 0,
            products: d.total_products || 0,
            customers: d.total_customers || 0,
            employees: d.total_employees || 0,
          });
          // Browser notification for new orders
          if (lastOrderCount !== null && d.today_orders > lastOrderCount) {
            if (Notification.permission === 'granted') {
              new Notification('Đơn hàng mới!', { body: `Có ${d.today_orders - lastOrderCount} đơn hàng mới`, icon: '/favicon.ico' });
            }
          }
          setLastOrderCount(d.today_orders);
        }
      }).catch(() => {});
    };
    // Request notification permission
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    fetchBadges();
    const interval = setInterval(fetchBadges, 30000);
    return () => clearInterval(interval);
  }, [isLoginPage, loading, lastOrderCount]);

  // Tự động mở menu cha khi đang ở trang con
  useEffect(() => {
    navItems.forEach(item => {
      if (item.children?.some(c => pathname.startsWith(c.href.split('?')[0]))) {
        setExpandedMenus(prev => prev.includes(item.label) ? prev : [...prev, item.label]);
      }
    });
  }, [pathname]);

  const toggleMenu = (label: string) => {
    setExpandedMenus(prev =>
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    );
  };

  const handleLogout = () => {
    clearTokens();
    router.push('/admin/login');
  };

  // Trang login hiển thị trực tiếp, không cần sidebar
  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const fullUrl = pathname + (searchParams.toString() ? '?' + searchParams.toString() : '');
  
  const isActive = (href: string) => {
    const [hrefBase, hrefQuery] = href.split('?');
    // Nếu href có query params, phải match chính xác cả path + query
    if (hrefQuery) {
      return pathname === hrefBase && searchParams.get(hrefQuery.split('=')[0]) === hrefQuery.split('=')[1];
    }
    // Nếu không có query, match path nhưng KHÔNG match nếu current URL có type query khác
    if (hrefBase === '/admin') return pathname === '/admin';
    if (pathname === hrefBase && !searchParams.get('type')) return true;
    if (pathname.startsWith(hrefBase + '/')) return true;
    return false;
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar Desktop */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} hidden lg:flex flex-col bg-white border-r border-gray-200 transition-all duration-300`}>
        {/* Logo */}
        <div className="flex items-center h-16 px-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">ERP</span>
            </div>
            {sidebarOpen && <span className="font-bold text-gray-800 text-lg">HoangAnh</span>}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navItems.map(item => (
            <div key={item.label} className="mb-1">
              {item.children ? (
                <>
                  <button
                    onClick={() => toggleMenu(item.label)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                      ${item.children.some(c => isActive(c.href)) ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && (
                      <>
                        <span className="flex-1 text-left">{item.label}</span>
                        {expandedMenus.includes(item.label) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </>
                    )}
                  </button>
                  {sidebarOpen && expandedMenus.includes(item.label) && (
                    <div className="ml-8 mt-1 space-y-1">
                      {item.children.map(child => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`flex items-center px-3 py-2 rounded-lg text-sm transition-colors
                            ${isActive(child.href) ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'}`}
                        >
                          <span className="flex-1">{child.label}</span>
                          {child.href.includes('orders') && badges.orders > 0 && <span className={`ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full ${isActive(child.href) ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'}`}>{badges.orders}</span>}
                          {child.href === '/admin/products' && badges.products > 0 && <span className={`ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full ${isActive(child.href) ? 'bg-white/20 text-white' : 'bg-blue-100 text-blue-600'}`}>{badges.products}</span>}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href={item.href!}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                    ${isActive(item.href!) ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span className="flex-1">{item.label}</span>}
                  {sidebarOpen && item.href === '/admin/customers' && badges.customers > 0 && <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold bg-orange-100 text-orange-600 rounded-full">{badges.customers}</span>}
                  {sidebarOpen && item.href === '/admin/reports' && badges.orders > 0 && <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold bg-red-100 text-red-600 rounded-full">{badges.orders}</span>}
                </Link>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="fixed left-0 top-0 bottom-0 w-72 bg-white z-50 overflow-y-auto">
            <div className="flex items-center justify-between h-16 px-4 border-b">
              <span className="font-bold text-gray-800 text-lg">ERP HoangAnh</span>
              <button onClick={() => setMobileOpen(false)}><X className="w-6 h-6" /></button>
            </div>
            <nav className="py-4 px-3">
              {navItems.map(item => (
                <div key={item.label} className="mb-1">
                  {item.href ? (
                    <Link href={item.href} onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                        ${isActive(item.href) ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
                      <item.icon className="w-5 h-5" /><span>{item.label}</span>
                    </Link>
                  ) : (
                    <>
                      <button onClick={() => toggleMenu(item.label)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100">
                        <item.icon className="w-5 h-5" /><span className="flex-1 text-left">{item.label}</span>
                        {expandedMenus.includes(item.label) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                      {expandedMenus.includes(item.label) && item.children?.map(child => (
                        <Link key={child.href} href={child.href} onClick={() => setMobileOpen(false)}
                          className={`block ml-8 px-3 py-2 rounded-lg text-sm
                            ${isActive(child.href) ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
                          {child.label}
                        </Link>
                      ))}
                    </>
                  )}
                </div>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-700">
              <Menu className="w-5 h-5" />
            </button>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden lg:block p-2 rounded-lg hover:bg-gray-100 text-gray-700">
              <Menu className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg hover:bg-gray-100 relative" onClick={() => { if (typeof Notification !== 'undefined' && Notification.permission === 'default') Notification.requestPermission(); }}>
              <Bell className="w-5 h-5 text-gray-500" />
              {badges.orders > 0 && <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">{badges.orders}</span>}
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-700">{user?.full_name || user?.username}</p>
                <p className="text-xs text-gray-400">{user?.role_code}</p>
              </div>
              <button onClick={handleLogout} className="ml-2 p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500" title="Đăng xuất">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
