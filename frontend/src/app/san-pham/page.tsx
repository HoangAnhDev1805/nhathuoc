'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { publicAPI } from '@/services/api';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import { Package, ShoppingCart, SlidersHorizontal } from 'lucide-react';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function AllProductsPage() {
  return <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" /></div>}><AllProductsContent /></Suspense>;
}

function AllProductsContent() {
  const searchParams = useSearchParams();
  const titleParam = searchParams.get('title') || 'Tất cả sản phẩm';
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    setLoading(true);
    const sortParam = sort === 'price_asc' ? '&sort=retail_price&order=asc' : sort === 'price_desc' ? '&sort=retail_price&order=desc' : '';
    publicAPI.products(`page=${page}&limit=24${sortParam}`).then(res => {
      setProducts(res.data?.data || []);
      setTotal(res.data?.total || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [page, sort]);

  const totalPages = Math.ceil(total / 24);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-blue-600">Trang chủ</Link>
            <span>/</span>
            <span className="text-gray-800 font-medium">{titleParam}</span>
          </nav>
        </div>

        <div className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{titleParam}</h1>
              <p className="text-sm text-gray-500 mt-0.5">{total} sản phẩm</p>
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-gray-400" />
              <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:border-blue-400">
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá tăng dần</option>
                <option value="price_desc">Giá giảm dần</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
                  <div className="aspect-square bg-gray-50" />
                  <div className="p-3 space-y-2"><div className="h-3 bg-gray-100 rounded" /><div className="h-4 bg-gray-100 rounded w-1/2" /></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Không tìm thấy sản phẩm nào</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {products.map((p: any) => (
                  <Link key={p.id} href={`/san-pham/${p.id}`} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all group flex flex-col">
                    <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                      {p.images?.length > 0 ? (
                        <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <Package className="w-12 h-12 text-gray-200" />
                      )}
                    </div>
                    <div className="p-2.5 flex flex-col flex-1">
                      <p className="text-[10px] text-gray-400 font-medium mb-0.5 uppercase tracking-wide">{p.category_name}</p>
                      <p className="text-[13px] text-gray-800 line-clamp-2 min-h-[2.25rem] font-medium group-hover:text-blue-600 transition-colors">{p.name}</p>
                      <p className="text-sm font-bold text-blue-600 mt-1">{fmt(p.retail_price)}</p>
                      <button onClick={(e) => {
                        e.preventDefault(); e.stopPropagation();
                        const cart = JSON.parse(localStorage.getItem('ha_cart') || '[]');
                        const ex = cart.find((c: any) => c.id === p.id);
                        if (ex) ex.quantity += 1;
                        else cart.push({ id: p.id, name: p.name, unit: p.unit, price: p.retail_price, quantity: 1, image: p.images?.[0], category_name: p.category_name });
                        localStorage.setItem('ha_cart', JSON.stringify(cart));
                        window.dispatchEvent(new Event('cart-updated'));
                      }} className="mt-auto w-full py-2 mt-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg transition-all flex items-center justify-center gap-1.5">
                        <ShoppingCart className="w-3.5 h-3.5" /> Chọn mua
                      </button>
                    </div>
                  </Link>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Trước</button>
                  {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                    const p = i + 1;
                    return (
                      <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 text-sm rounded-lg ${page === p ? 'bg-blue-600 text-white' : 'border hover:bg-gray-50'}`}>{p}</button>
                    );
                  })}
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
