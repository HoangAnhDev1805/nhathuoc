'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { publicAPI } from '@/services/api';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import { Clock, Eye, User, ArrowLeft, FileText, Tag } from 'lucide-react';

export default function ArticleDetailPage() {
  const { id } = useParams();
  const [article, setArticle] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [related, setRelated] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    publicAPI.article(id as string).then(res => {
      setArticle(res.data);
      if (res.data?.category) {
        publicAPI.articles(`category=${res.data.category}&limit=4`).then(r => {
          setRelated((r.data?.data || []).filter((a: any) => a.id !== id));
        }).catch(() => {});
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
      <Footer />
    </>
  );

  if (!article) return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <FileText className="w-16 h-16 text-gray-300" />
        <p className="text-gray-500 text-lg">Không tìm thấy bài viết</p>
        <Link href="/bai-viet" className="text-blue-600 hover:underline flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Danh sách bài viết</Link>
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        {/* Breadcrumb */}
        <div className="max-w-4xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-blue-600">Trang chủ</Link>
            <span>/</span>
            <Link href="/bai-viet" className="hover:text-blue-600">Bài viết</Link>
            <span>/</span>
            <span className="text-gray-800 font-medium truncate">{article.title}</span>
          </nav>
        </div>

        {/* Article content */}
        <div className="max-w-4xl mx-auto px-4 pb-12">
          <article className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Thumbnail */}
            {article.thumbnail && (
              <div className="aspect-[21/9] overflow-hidden">
                <img src={article.thumbnail} alt={article.title} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="p-6 md:p-10">
              {/* Category badge */}
              {article.category && (
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-4 inline-block">{article.category}</span>
              )}

              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">{article.title}</h1>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-8 pb-6 border-b border-gray-100">
                <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> {article.author || 'Dược sĩ'}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {new Date(article.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
                <span className="flex items-center gap-1.5"><Eye className="w-4 h-4" /> {article.view_count || 0} lượt xem</span>
              </div>

              {/* Excerpt */}
              {article.excerpt && (
                <div className="text-lg text-gray-600 italic mb-6 pl-4 border-l-4 border-blue-200">{article.excerpt}</div>
              )}

              {/* Content */}
              <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed whitespace-pre-line">
                {article.content || 'Nội dung đang được cập nhật...'}
              </div>

              {/* Tags */}
              {article.tags?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-gray-100">
                  <Tag className="w-4 h-4 text-gray-400" />
                  {article.tags.map((tag: string, i: number) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">{tag}</span>
                  ))}
                </div>
              )}
            </div>
          </article>

          {/* Related articles */}
          {related.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-bold text-gray-800 mb-5">Bài viết liên quan</h2>
              <div className="grid md:grid-cols-3 gap-5">
                {related.slice(0, 3).map((a: any) => (
                  <Link key={a.id} href={`/bai-viet/${a.id}`} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group">
                    <div className="aspect-[16/9] bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center overflow-hidden">
                      {a.thumbnail ? (
                        <img src={a.thumbnail} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <FileText className="w-10 h-10 text-blue-200" />
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 group-hover:text-blue-600 transition-colors">{a.title}</h3>
                      <p className="text-xs text-gray-400 mt-2">{new Date(a.created_at).toLocaleDateString('vi-VN')}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Back link */}
          <div className="mt-8 text-center">
            <Link href="/bai-viet" className="inline-flex items-center gap-2 text-blue-600 hover:underline font-medium">
              <ArrowLeft className="w-4 h-4" /> Xem tất cả bài viết
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
