'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { publicAPI } from '@/services/api';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import { Package, ArrowLeft, Grid3X3, ChevronDown, ChevronRight, ShoppingCart, Pill, Heart, Sparkles, Shield, Baby, Stethoscope } from 'lucide-react';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';
const iconMap: Record<string, any> = { pill: Pill, heart: Heart, sparkles: Sparkles, shield: Shield, baby: Baby, stethoscope: Stethoscope };
const defaultIcons = [Pill, Heart, Shield, Sparkles, Stethoscope, Baby];
const bgColors = ['bg-blue-50', 'bg-green-50', 'bg-purple-50', 'bg-amber-50', 'bg-rose-50', 'bg-cyan-50'];
const iconColors = ['text-blue-500', 'text-green-500', 'text-purple-500', 'text-amber-500', 'text-rose-500', 'text-cyan-500'];

export default function CategoryDetailPage() {
  const { id } = useParams();
  const [allCats, setAllCats] = useState<any[]>([]);
  const [category, setCategory] = useState<any>(null);
  const [children, setChildren] = useState<any[]>([]);
  const [parent, setParent] = useState<any>(null);
  const [isParent, setIsParent] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedParent, setExpandedParent] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
    publicAPI.categories().then(res => {
      const cats = res.data || [];
      setAllCats(cats);
      const found = cats.find((c: any) => c.slug === id || c.id === id);
      setCategory(found || null);
      if (found) {
        const kids = cats.filter((c: any) => c.parent_id === found.id);
        if (kids.length > 0) {
          setIsParent(true);
          setChildren(kids);
          setParent(null);
          setLoading(false);
        } else {
          setIsParent(false);
          setChildren([]);
          const par = cats.find((c: any) => c.id === found.parent_id);
          setParent(par || null);
          if (par) setExpandedParent(par.id);
        }
      }
    }).catch(() => { setLoading(false); });
  }, [id]);

  useEffect(() => {
    if (!category || isParent) return;
    setLoading(true);
    publicAPI.products(`category_id=${category.id}&page=${page}&limit=12`).then(res => {
      setProducts(res.data?.data || []);
      setTotal(res.data?.total || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [category, isParent, page]);

  const totalPages = Math.ceil(total / 12);
  const parents = allCats.filter(c => !c.parent_id);

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
            <Link href="/" className="hover:text-blue-600">Trang chủ</Link>
            <span>/</span>
            {parent && (
              <>
                <Link href={`/danh-muc/${parent.id}`} className="hover:text-blue-600">{parent.name}</Link>
                <span>/</span>
              </>
            )}
            <span className="text-gray-800 font-medium">{category?.name || 'Danh mục'}</span>
          </nav>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-8 mb-6">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold mb-1">{category?.name || 'Danh mục sản phẩm'}</h1>
            {category?.description && <p className="text-blue-100 text-sm">{category.description}</p>}
            {!isParent && <p className="text-blue-200 text-xs mt-1">{total} sản phẩm</p>}
            {isParent && <p className="text-blue-200 text-xs mt-1">{children.length} danh mục con</p>}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 pb-12">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Sidebar */}
            <div className="lg:w-60 flex-shrink-0">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-3 sticky top-20">
                <h3 className="font-semibold text-gray-800 text-sm mb-2 flex items-center gap-2 px-2"><Grid3X3 className="w-4 h-4" /> Danh mục</h3>
                <div className="space-y-0.5">
                  {parents.map((p: any) => {
                    const kids = allCats.filter(c => c.parent_id === p.id);
                    const isExpanded = expandedParent === p.id;
                    const isCurrent = p.id === category?.id || p.id === parent?.id;
                    return (
                      <div key={p.id}>
                        <div className="flex items-center">
                          <Link href={`/danh-muc/${p.id}`}
                            className={`flex-1 px-2.5 py-2 rounded-lg text-sm transition-colors ${isCurrent ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                            {p.name}
                          </Link>
                          {kids.length > 0 && (
                            <button onClick={() => setExpandedParent(isExpanded ? null : p.id)} className="p-1.5 text-gray-400 hover:text-gray-600">
                              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                            </button>
                          )}
                        </div>
                        {kids.length > 0 && isExpanded && (
                          <div className="ml-3 pl-2 border-l border-gray-100 space-y-0.5 mt-0.5 mb-1">
                            {kids.map((k: any) => (
                              <Link key={k.id} href={`/danh-muc/${k.id}`}
                                className={`block px-2.5 py-1.5 rounded-md text-xs transition-colors ${k.id === category?.id ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-500 hover:text-blue-600 hover:bg-gray-50'}`}>
                                {k.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1">
              {isParent ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {children.map((sub: any, i: number) => {
                    const Icon = (sub.icon && iconMap[sub.icon]) || defaultIcons[i % defaultIcons.length];
                    return (
                      <Link key={sub.id} href={`/danh-muc/${sub.id}`}
                        className="flex flex-col items-center gap-3 p-5 bg-white rounded-xl border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all group">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgColors[i % bgColors.length]} group-hover:scale-110 transition-transform`}>
                          <Icon className={`w-6 h-6 ${iconColors[i % iconColors.length]}`} />
                        </div>
                        <span className="text-sm font-medium text-gray-700 text-center">{sub.name}</span>
                        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                      </Link>
                    );
                  })}
                </div>
              ) : loading ? (
                <div className="flex justify-center py-20">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-20">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Chưa có sản phẩm trong danh mục này</p>
                  <Link href="/" className="text-blue-600 hover:underline mt-3 inline-flex items-center gap-1 text-sm"><ArrowLeft className="w-4 h-4" /> Về trang chủ</Link>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {products.map((p: any) => (
                      <Link key={p.id} href={`/san-pham/${p.id}`} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-all group flex flex-col">
                        <div className="aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                          {p.images?.length > 0 ? (
                            <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          ) : (
                            <Package className="w-12 h-12 text-gray-200" />
                          )}
                        </div>
                        <div className="p-3 flex flex-col flex-1">
                          <p className="text-[13px] text-gray-800 line-clamp-2 min-h-[2.25rem] font-medium group-hover:text-blue-600 transition-colors">{p.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{p.unit}</p>
                          <p className="text-sm font-bold text-blue-600 mt-1.5">{fmt(p.retail_price)}</p>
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
                      <span className="text-sm text-gray-500 px-3">Trang {page}/{totalPages}</span>
                      <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="px-4 py-2 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-50">Sau</button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
