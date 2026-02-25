'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import { User, ShoppingBag, Heart, MapPin, LogOut, ArrowLeft, Mail, Phone, Edit3, Save } from 'lucide-react';

export default function AccountPage() {
  const [user, setUser] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', address: '' });

  useEffect(() => {
    try {
      const cu = localStorage.getItem('customer_user');
      if (cu) {
        const u = JSON.parse(cu);
        setUser(u);
        setForm({
          full_name: u.full_name || u.username || '',
          email: u.email || '',
          phone: u.phone || '',
          address: u.address || '',
        });
      }
    } catch {}
  }, []);

  const handleSave = () => {
    const updated = { ...user, ...form };
    localStorage.setItem('customer_user', JSON.stringify(updated));
    setUser(updated);
    setEditing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('customer_token');
    localStorage.removeItem('customer_user');
    window.location.href = '/';
  };

  if (!user) return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <User className="w-16 h-16 text-gray-300" />
        <p className="text-gray-500">Vui lòng đăng nhập để xem trang cá nhân</p>
        <Link href="/dang-nhap" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
          Đăng nhập
        </Link>
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-6">
            <Link href="/" className="text-gray-400 hover:text-blue-600"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-xl font-bold text-gray-800">Trang cá nhân</h1>
          </div>

          {/* Profile card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">{(user.full_name || user.username || 'U')[0].toUpperCase()}</span>
                </div>
                <div className="text-white">
                  <h2 className="text-lg font-bold">{user.full_name || user.username}</h2>
                  <p className="text-blue-100 text-sm">{user.email || user.phone || 'Khách hàng'}</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Thông tin cá nhân</h3>
                {!editing ? (
                  <button onClick={() => setEditing(true)} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                    <Edit3 className="w-3 h-3" /> Chỉnh sửa
                  </button>
                ) : (
                  <button onClick={handleSave} className="text-xs text-green-600 hover:underline flex items-center gap-1">
                    <Save className="w-3 h-3" /> Lưu
                  </button>
                )}
              </div>

              {editing ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Họ tên</label>
                    <input type="text" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Số điện thoại</label>
                    <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Địa chỉ</label>
                    <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400" />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{user.full_name || user.username || '—'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{user.email || '—'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{user.phone || '—'}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{user.address || '—'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <Link href="/don-hang" className="flex items-center gap-3 px-6 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-700 flex-1">Đơn hàng của tôi</span>
              <span className="text-gray-300">›</span>
            </Link>
            <Link href="/cart" className="flex items-center gap-3 px-6 py-4 hover:bg-gray-50 transition-colors border-b border-gray-50">
              <Heart className="w-5 h-5 text-red-500" />
              <span className="text-sm font-medium text-gray-700 flex-1">Giỏ hàng</span>
              <span className="text-gray-300">›</span>
            </Link>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-6 py-4 hover:bg-red-50 transition-colors text-left">
              <LogOut className="w-5 h-5 text-red-500" />
              <span className="text-sm font-medium text-red-500">Đăng xuất</span>
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
