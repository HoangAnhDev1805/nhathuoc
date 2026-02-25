'use client';

import { useState } from 'react';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import { publicAPI } from '@/services/api';
import { Send, AlertTriangle, MessageSquare, Bug, CheckCircle } from 'lucide-react';

export default function ReportPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', content: '', type: 'feedback' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const types = [
    { key: 'bug', label: 'Báo lỗi', icon: Bug, desc: 'Phát hiện lỗi trên website' },
    { key: 'feedback', label: 'Góp ý', icon: MessageSquare, desc: 'Đề xuất cải thiện' },
    { key: 'complaint', label: 'Khiếu nại', icon: AlertTriangle, desc: 'Phản ánh vấn đề' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.subject || !form.content) {
      setError('Vui lòng nhập tiêu đề và nội dung');
      return;
    }
    setLoading(true);
    try {
      await publicAPI.submitReport(form);
      setSuccess(true);
      setForm({ name: '', email: '', phone: '', subject: '', content: '', type: 'feedback' });
    } catch (err: any) {
      setError(err.message || 'Gửi thất bại, vui lòng thử lại');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="text-center max-w-md">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Gửi thành công!</h2>
            <p className="text-gray-500 mb-6">Cảm ơn bạn đã gửi phản hồi. Chúng tôi sẽ xem xét và phản hồi sớm nhất có thể.</p>
            <button onClick={() => setSuccess(false)} className="px-6 py-2.5 bg-[#1a56db] text-white rounded-lg hover:bg-[#1648c0] text-sm font-medium">
              Gửi phản hồi khác
            </button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex flex-col">
      <Header />
      <main className="flex-1 px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Báo cáo & Góp ý</h1>
            <p className="text-sm text-gray-500 mt-1">Gửi phản hồi để giúp chúng tôi cải thiện dịch vụ</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
            {error && <div className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</div>}

            {/* Loại phản hồi */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-2 block">Loại phản hồi</label>
              <div className="grid grid-cols-3 gap-3">
                {types.map(t => (
                  <button key={t.key} type="button" onClick={() => setForm({ ...form, type: t.key })}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${form.type === t.key ? 'border-[#1a56db] bg-blue-50' : 'border-gray-100 hover:border-gray-200'}`}>
                    <t.icon className={`w-5 h-5 mx-auto mb-1 ${form.type === t.key ? 'text-[#1a56db]' : 'text-gray-400'}`} />
                    <span className={`text-xs font-medium ${form.type === t.key ? 'text-[#1a56db]' : 'text-gray-600'}`}>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Thông tin liên hệ */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Họ tên</label>
                <input type="text" placeholder="Tên của bạn" value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#1a56db]" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Email</label>
                <input type="email" placeholder="email@mail.com" value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#1a56db]" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">SĐT</label>
                <input type="tel" placeholder="0901234567" value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#1a56db]" />
              </div>
            </div>

            {/* Tiêu đề */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Tiêu đề *</label>
              <input type="text" placeholder="Tóm tắt vấn đề" value={form.subject}
                onChange={e => setForm({ ...form, subject: e.target.value })}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#1a56db]" />
            </div>

            {/* Nội dung */}
            <div>
              <label className="text-xs font-medium text-gray-600 mb-1 block">Nội dung chi tiết *</label>
              <textarea rows={5} placeholder="Mô tả chi tiết vấn đề bạn gặp phải..." value={form.content}
                onChange={e => setForm({ ...form, content: e.target.value })}
                className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-[#1a56db] resize-none" />
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-[#1a56db] text-white text-sm font-semibold rounded-lg hover:bg-[#1648c0] disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
              {loading ? 'Đang gửi...' : <><Send className="w-4 h-4" /> Gửi phản hồi</>}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
