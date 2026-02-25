'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Lock, Mail, Phone, ArrowRight, Eye, EyeOff } from 'lucide-react';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ full_name: '', username: '', email: '', phone: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.full_name || !form.username || !form.password) {
      setError('Vui lòng nhập đầy đủ họ tên, tên đăng nhập và mật khẩu');
      return;
    }
    if (form.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.full_name,
          username: form.username,
          email: form.email,
          phone: form.phone,
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || 'Đăng ký thất bại');
        return;
      }
      if (data.data?.access_token) {
        localStorage.setItem('customer_token', data.data.access_token);
        localStorage.setItem('customer_user', JSON.stringify(data.data.user || {}));
      }
      router.push('/');
    } catch {
      setError('Lỗi kết nối, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-gray-900">Đăng ký tài khoản</h1>
            <p className="text-sm text-gray-500 mt-1">Tạo tài khoản để mua hàng và theo dõi đơn hàng</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            {error && <div className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}

            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Họ và tên *</label>
              <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                <User className="w-4 h-4 text-gray-400 ml-3" />
                <input type="text" placeholder="Nguyễn Văn A" value={form.full_name}
                  onChange={e => setForm({ ...form, full_name: e.target.value })}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Tên đăng nhập *</label>
              <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                <User className="w-4 h-4 text-gray-400 ml-3" />
                <input type="text" placeholder="nguyenvana" value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Email</label>
                <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                  <Mail className="w-4 h-4 text-gray-400 ml-3" />
                  <input type="email" placeholder="email@mail.com" value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Số điện thoại</label>
                <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                  <Phone className="w-4 h-4 text-gray-400 ml-3" />
                  <input type="tel" placeholder="0901234567" value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Mật khẩu *</label>
              <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                <Lock className="w-4 h-4 text-gray-400 ml-3" />
                <input type={showPw ? 'text' : 'password'} placeholder="Tối thiểu 6 ký tự" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="px-3 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Xác nhận mật khẩu *</label>
              <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                <Lock className="w-4 h-4 text-gray-400 ml-3" />
                <input type="password" placeholder="Nhập lại mật khẩu" value={form.confirm}
                  onChange={e => setForm({ ...form, confirm: e.target.value })}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-[#1a56db] text-white text-sm font-semibold rounded-lg hover:bg-[#1648c0] disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
              {loading ? 'Đang xử lý...' : <><ArrowRight className="w-4 h-4" /> Đăng ký</>}
            </button>

            <p className="text-center text-sm text-gray-500">
              Đã có tài khoản?{' '}
              <Link href="/dang-nhap" className="text-[#1a56db] font-medium hover:underline">Đăng nhập</Link>
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
