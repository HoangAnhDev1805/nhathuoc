'use client';

import { useEffect, useState } from 'react';
import { publicAPI } from '@/services/api';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import { Clock, Eye, ChevronRight, FileText } from 'lucide-react';

const categories = [
  { key: '', label: 'Tất cả' },
  { key: 'suc-khoe', label: 'Sức khỏe' },
  { key: 'benh-ly', label: 'Bệnh lý' },
  { key: 'dinh-duong', label: 'Dinh dưỡng' },
  { key: 'lam-dep', label: 'Làm đẹp' },
  { key: 'me-be', label: 'Mẹ & Bé' },
];

export default function ArticlesListPage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    let params = `page=${page}&limit=12`;
    if (category) params += `&category=${category}`;
    publicAPI.articles(params).then(res => {
      setArticles(res.data?.data || []);
      setTotal(res.data?.total || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page, category]);

  const totalPages = Math.ceil(total / 12);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        {/* Hero */}
        <div className="bg-gradient-to-r from-blue-600 to-green-500 text-white py-12">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-3">Kiến Thức Sức Khỏe</h1>
            <p className="text-blue-100 text-lg max-w-2xl mx-auto">Cập nhật thông tin y tế, sức khỏe, dinh dưỡng và làm đẹp từ đội ngũ dược sĩ chuyên nghiệp</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Category filter */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(c => (
              <button key={c.key} onClick={() => { setCategory(c.key); setPage(1); }}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${category === c.key ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-blue-50 hover:text-blue-600'}`}>
                {c.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-20">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Chưa có bài viết nào</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((a: any) => (
                  <Link key={a.id} href={`/bai-viet/${a.id}`} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
                    <div className="aspect-[16/9] bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center overflow-hidden">
                      {a.thumbnail ? (
                        <img src={a.thumbnail} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <FileText className="w-12 h-12 text-blue-200" />
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{categories.find(c => c.key === a.category)?.label || a.category}</span>
                      </div>
                      <h2 className="text-lg font-semibold text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors mb-2">{a.title}</h2>
                      {a.excerpt && <p className="text-sm text-gray-500 line-clamp-2 mb-3">{a.excerpt}</p>}
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(a.created_at).toLocaleDateString('vi-VN')}</span>
                          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {a.view_count || 0}</span>
                        </div>
                        <span className="flex items-center gap-1 text-blue-500 font-medium">Đọc thêm <ChevronRight className="w-3.5 h-3.5" /></span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Trước</button>
                  <span className="text-sm text-gray-500 px-3">Trang {page}/{totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Sau</button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
