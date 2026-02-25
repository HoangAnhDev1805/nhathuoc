'use client';

import { useState, useEffect } from 'react';
import { ChevronRight, FileText } from 'lucide-react';
import { publicAPI } from '@/services/api';
import Link from 'next/link';

const colorMap: Record<string, string> = {
  'suc-khoe': 'bg-blue-500', 'benh-ly': 'bg-red-500', 'dinh-duong': 'bg-green-500',
  'lam-dep': 'bg-purple-500', 'me-be': 'bg-pink-500',
};
const defaultColors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-amber-500'];

export default function HealthArticles() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicAPI.articles('limit=4').then(res => {
      setArticles(res.data?.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (!loading && articles.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[15px] sm:text-lg font-bold text-gray-900">Góc sức khỏe</h2>
        <Link href="/bai-viet" className="text-[13px] text-[#1a56db] hover:underline font-medium flex items-center gap-0.5">
          Xem tất cả <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="h-32 bg-gray-100" />
              <div className="p-3.5 space-y-2"><div className="h-3 bg-gray-100 rounded w-full" /><div className="h-3 bg-gray-100 rounded w-2/3" /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {articles.map((a: any, i: number) => {
            const bgColor = colorMap[a.category] || defaultColors[i % defaultColors.length];
            return (
              <Link key={a.id} href={`/bai-viet/${a.id}`} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all cursor-pointer group">
                <div className={`h-32 ${bgColor} flex items-end p-4 relative overflow-hidden`}>
                  {a.thumbnail ? (
                    <img src={a.thumbnail} alt={a.title} className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <FileText className="absolute top-3 right-3 w-8 h-8 text-white/20" />
                  )}
                  <span className="text-[10px] font-semibold text-white/90 bg-white/20 px-2 py-0.5 rounded-full relative z-10">{a.category || 'Sức khỏe'}</span>
                </div>
                <div className="p-3.5">
                  <p className="text-[13px] font-medium text-gray-800 line-clamp-2 leading-snug group-hover:text-[#1a56db] transition-colors">{a.title}</p>
                  <p className="text-[11px] text-gray-400 mt-2">{new Date(a.created_at).toLocaleDateString('vi-VN')}</p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
