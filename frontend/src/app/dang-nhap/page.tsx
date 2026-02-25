'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.username || !form.password) {
      setError('Vui lòng nhập tên đăng nhập và mật khẩu');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || 'Đăng nhập thất bại');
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
            <h1 className="text-xl font-bold text-gray-900">Đăng nhập tài khoản</h1>
            <p className="text-sm text-gray-500 mt-1">Đăng nhập để mua hàng và theo dõi đơn hàng</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            {error && <div className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}

            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Tên đăng nhập / Email / SĐT</label>
              <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                <User className="w-4 h-4 text-gray-400 ml-3" />
                <input type="text" placeholder="Nhập tên đăng nhập" value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Mật khẩu</label>
              <div className="flex items-center border border-gray-200 rounded-lg focus-within:border-[#1a56db] focus-within:ring-1 focus-within:ring-[#1a56db]/20 transition-all">
                <Lock className="w-4 h-4 text-gray-400 ml-3" />
                <input type={showPw ? 'text' : 'password'} placeholder="Nhập mật khẩu" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="flex-1 px-3 py-2.5 text-sm outline-none bg-transparent" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="px-3 text-gray-400 hover:text-gray-600">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-[#1a56db] text-white text-sm font-semibold rounded-lg hover:bg-[#1648c0] disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
              {loading ? 'Đang xử lý...' : <><ArrowRight className="w-4 h-4" /> Đăng nhập</>}
            </button>

            <p className="text-center text-sm text-gray-500">
              Chưa có tài khoản?{' '}
              <Link href="/dang-ky" className="text-[#1a56db] font-medium hover:underline">Đăng ký ngay</Link>
            </p>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
