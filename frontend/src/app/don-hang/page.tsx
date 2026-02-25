'use client';

import { useEffect, useState } from 'react';
import { publicAPI } from '@/services/api';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import { Package, ShoppingBag, Clock, CheckCircle, XCircle, Truck, ArrowLeft } from 'lucide-react';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

const statusMap: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Chờ xử lý', color: 'text-yellow-600 bg-yellow-50', icon: Clock },
  confirmed: { label: 'Đã xác nhận', color: 'text-blue-600 bg-blue-50', icon: CheckCircle },
  processing: { label: 'Đang xử lý', color: 'text-indigo-600 bg-indigo-50', icon: Package },
  shipping: { label: 'Đang giao', color: 'text-purple-600 bg-purple-50', icon: Truck },
  delivered: { label: 'Đã giao', color: 'text-green-600 bg-green-50', icon: CheckCircle },
  cancelled: { label: 'Đã hủy', color: 'text-red-600 bg-red-50', icon: XCircle },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    try {
      const cu = localStorage.getItem('customer_user');
      if (cu) {
        const u = JSON.parse(cu);
        setUser(u);
        const phone = u.phone || u.email || '';
        if (phone) {
          publicAPI.customerOrders(phone).then(res => {
            setOrders(res.data?.data || []);
          }).catch(() => {}).finally(() => setLoading(false));
        } else {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    } catch { setLoading(false); }
  }, []);

  if (!user) return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
        <ShoppingBag className="w-16 h-16 text-gray-300" />
        <p className="text-gray-500">Vui lòng đăng nhập để xem đơn hàng</p>
        <Link href="/dang-nhap" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
          Đăng nhập
        </Link>
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-6">
            <Link href="/" className="text-gray-400 hover:text-blue-600"><ArrowLeft className="w-5 h-5" /></Link>
            <h1 className="text-xl font-bold text-gray-800">Đơn hàng của tôi</h1>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
              <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Bạn chưa có đơn hàng nào</p>
              <Link href="/" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium inline-block">
                Mua sắm ngay
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order: any) => {
                const st = statusMap[order.status] || statusMap.pending;
                const StatusIcon = st.icon;
                return (
                  <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="flex items-center justify-between px-5 py-3 border-b border-gray-50">
                      <div>
                        <span className="text-sm font-semibold text-gray-800">#{order.order_number}</span>
                        <span className="text-xs text-gray-400 ml-3">{new Date(order.created_at).toLocaleDateString('vi-VN')}</span>
                      </div>
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${st.color}`}>
                        <StatusIcon className="w-3 h-3" /> {st.label}
                      </span>
                    </div>
                    <div className="px-5 py-3">
                      {order.items?.map((item: any, i: number) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                          <div className="flex-1">
                            <p className="text-sm text-gray-700">{item.product_name}</p>
                            <p className="text-xs text-gray-400">{item.unit} × {item.quantity}</p>
                          </div>
                          <p className="text-sm font-medium text-gray-800">{fmt(item.total)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center justify-between px-5 py-3 bg-gray-50">
                      <span className="text-sm text-gray-500">Tổng cộng</span>
                      <span className="text-base font-bold text-blue-600">{fmt(order.total_amount)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
