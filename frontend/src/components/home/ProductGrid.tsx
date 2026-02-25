'use client';

import { useState, useEffect } from 'react';
import { ChevronRight, Package, ShoppingCart } from 'lucide-react';
import { publicAPI } from '@/services/api';
import Link from 'next/link';

interface Product {
  id: string;
  name: string;
  sku: string;
  retail_price: number;
  cost_price: number;
  unit: string;
  category_name: string;
  images?: string[];
  description?: string;
}

function formatPrice(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + 'đ';
}

function getDiscount(retail: number, cost: number) {
  if (!cost || cost >= retail) return 0;
  return Math.round(((retail - cost) / retail) * 100);
}

function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

const colors = ['bg-blue-50 text-blue-400', 'bg-green-50 text-green-400', 'bg-purple-50 text-purple-400', 'bg-amber-50 text-amber-400', 'bg-rose-50 text-rose-400', 'bg-cyan-50 text-cyan-400'];

export default function ProductGrid({ title, limit = 12, showViewAll = true }: { title: string; limit?: number; showViewAll?: boolean }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set('limit', String(limit));
    publicAPI.products(params.toString())
      .then((res: any) => {
        setProducts(res.data?.data || []);
        setTotal(res.data?.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [limit]);

  if (!loading && products.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[15px] sm:text-lg font-bold text-gray-900">{title}</h2>
        {showViewAll && total > limit && (
          <Link href={`/san-pham?title=${encodeURIComponent(title)}`} className="text-[13px] text-[#1a56db] hover:underline font-medium flex items-center gap-0.5">
            Xem tất cả ({total}) <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="aspect-square bg-gray-50" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-gray-100 rounded w-full" />
                <div className="h-3 bg-gray-100 rounded w-2/3" />
                <div className="h-4 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {products.map((p, i) => {
            const discount = getDiscount(p.retail_price, p.cost_price);
            const colorClass = colors[i % colors.length];
            return (
              <Link href={`/san-pham/${p.id}`} key={p.id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md hover:border-gray-200 transition-all cursor-pointer group flex flex-col">
                <div className="relative aspect-square flex items-center justify-center overflow-hidden">
                  {discount > 15 && (
                    <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded z-10">-{discount}%</span>
                  )}
                  {p.images && p.images.length > 0 ? (
                    <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center ${colorClass.split(' ')[0]}`}>
                      <span className={`text-2xl sm:text-3xl font-bold ${colorClass.split(' ')[1]}`}>{getInitials(p.name)}</span>
                    </div>
                  )}
                </div>
                <div className="p-2.5 sm:p-3 flex flex-col flex-1">
                  <p className="text-[10px] text-gray-400 font-medium mb-0.5 uppercase tracking-wide">{p.category_name}</p>
                  <p className="text-[13px] text-gray-800 line-clamp-2 min-h-[2.25rem] mb-2 leading-snug font-medium group-hover:text-[#1a56db] transition-colors">{p.name}</p>
                  <div className="mt-auto">
                    <p className="text-[15px] font-bold text-[#1a56db]">{formatPrice(p.retail_price)}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{p.unit}</p>
                  </div>
                  <button onClick={(e) => {
                    e.stopPropagation();
                    const cart = JSON.parse(localStorage.getItem('ha_cart') || '[]');
                    const existing = cart.find((c: any) => c.id === p.id);
                    if (existing) { existing.quantity += 1; }
                    else { cart.push({ id: p.id, name: p.name, unit: p.unit, price: p.retail_price, quantity: 1, category_name: p.category_name }); }
                    localStorage.setItem('ha_cart', JSON.stringify(cart));
                    window.dispatchEvent(new Event('cart-updated'));
                    const btn = e.currentTarget;
                    btn.textContent = '✓ Đã thêm';
                    setTimeout(() => { btn.innerHTML = ''; btn.textContent = ''; }, 1000);
                  }} className="w-full mt-2.5 py-2 text-[12px] font-semibold text-[#1a56db] bg-blue-50 hover:bg-[#1a56db] hover:text-white rounded-lg transition-all flex items-center justify-center gap-1.5">
                    <ShoppingCart className="w-3.5 h-3.5" /> Chọn mua
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
