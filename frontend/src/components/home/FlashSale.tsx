'use client';

import { useState, useEffect } from 'react';
import { Zap, ShoppingCart, ChevronRight } from 'lucide-react';
import { publicAPI } from '@/services/api';
import Link from 'next/link';

interface Product {
  id: string;
  name: string;
  retail_price: number;
  cost_price: number;
  unit: string;
  category_name: string;
  images?: string[];
}

function formatPrice(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + 'đ';
}

function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

const saleColors = ['bg-red-50 text-red-300', 'bg-orange-50 text-orange-300', 'bg-amber-50 text-amber-300', 'bg-rose-50 text-rose-300', 'bg-pink-50 text-pink-300', 'bg-fuchsia-50 text-fuchsia-300'];

export default function FlashSale() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ h: 3, m: 45, s: 0 });

  useEffect(() => {
    publicAPI.products('limit=6')
      .then((res: any) => setProducts(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft(prev => {
        let { h, m, s } = prev;
        if (s > 0) { s--; }
        else if (m > 0) { m--; s = 59; }
        else if (h > 0) { h--; m = 59; s = 59; }
        else { h = 3; m = 45; s = 0; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  if (!loading && products.length === 0) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section className="bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <Zap className="w-5 h-5 text-yellow-300" fill="currentColor" />
          <span className="text-white font-bold text-base sm:text-lg">Flash Sale</span>
          <div className="flex items-center gap-1 ml-2">
            {[pad(timeLeft.h), pad(timeLeft.m), pad(timeLeft.s)].map((v, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className="bg-white/20 backdrop-blur-sm text-white font-bold text-sm px-2 py-1 rounded-md min-w-[32px] text-center">{v}</span>
                {i < 2 && <span className="text-white/70 font-bold">:</span>}
              </span>
            ))}
          </div>
        </div>
        <Link href="/san-pham?title=Flash+Sale" className="text-white/90 text-[13px] font-medium flex items-center gap-0.5 hover:underline">
          Xem tất cả <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl overflow-hidden animate-pulse">
              <div className="aspect-square bg-gray-50" />
              <div className="p-2.5 space-y-2"><div className="h-3 bg-gray-100 rounded" /><div className="h-4 bg-gray-100 rounded w-1/2" /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {products.map((p, i) => {
            const salePrice = Math.round(p.retail_price * (0.55 + Math.random() * 0.2));
            const discount = Math.round(((p.retail_price - salePrice) / p.retail_price) * 100);
            const sold = Math.floor(Math.random() * 80 + 20);
            const colorClass = saleColors[i % saleColors.length];
            return (
              <Link href={`/san-pham/${p.id}`} key={p.id} className="bg-white rounded-xl overflow-hidden hover:shadow-lg transition-all cursor-pointer group flex flex-col">
                <div className="relative aspect-square flex items-center justify-center overflow-hidden">
                  <span className="absolute top-1.5 left-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded z-10">-{discount}%</span>
                  {p.images && p.images.length > 0 ? (
                    <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center ${colorClass.split(' ')[0]}`}>
                      <span className={`text-2xl font-bold ${colorClass.split(' ')[1]}`}>{getInitials(p.name)}</span>
                    </div>
                  )}
                </div>
                <div className="p-2.5 flex flex-col flex-1">
                  <p className="text-[12px] text-gray-700 line-clamp-2 min-h-[2rem] mb-1.5 leading-snug font-medium">{p.name}</p>
                  <div className="mt-auto">
                    <p className="text-[14px] font-bold text-red-500">{formatPrice(salePrice)}</p>
                    <p className="text-[11px] text-gray-400 line-through">{formatPrice(p.retail_price)}</p>
                    <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-400 to-orange-400 rounded-full" style={{ width: `${sold}%` }} />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">Đã bán {sold}%</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
