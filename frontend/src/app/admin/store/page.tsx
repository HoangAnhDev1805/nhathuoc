'use client';

import { useEffect, useState } from 'react';
import { ShoppingCart, TrendingUp, Users, Package, DollarSign, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { ordersAPI, productsAPI, customersAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

export default function StoreDashboardPage() {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, customers: 0, products: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      ordersAPI.list('limit=5&type=b2c').catch(() => ({ data: { data: [], total: 0 } })),
      ordersAPI.list('limit=1&type=online').catch(() => ({ data: { total: 0 } })),
      productsAPI.list('limit=1').catch(() => ({ data: { total: 0 } })),
      customersAPI.list('limit=1').catch(() => ({ data: { total: 0 } })),
    ]).then(([b2c, online, prods, custs]) => {
      const orders = b2c.data?.data || [];
      const totalOrders = (b2c.data?.total || 0) + (online.data?.total || 0);
      const revenue = orders.reduce((s: number, o: any) => s + (o.total_amount || 0), 0);
      setStats({ orders: totalOrders, revenue, customers: custs.data?.total || 0, products: prods.data?.total || 0 });
      setRecentOrders(orders);
      setLoading(false);
    });
  }, []);

  const cards = [
    { label: 'Đơn hàng', value: stats.orders, icon: ShoppingCart, color: 'bg-blue-500', change: '+12%', up: true },
    { label: 'Doanh thu', value: fmt(stats.revenue), icon: DollarSign, color: 'bg-green-500', change: '+8%', up: true },
    { label: 'Khách hàng', value: stats.customers, icon: Users, color: 'bg-purple-500', change: '+5%', up: true },
    { label: 'Sản phẩm', value: stats.products, icon: Package, color: 'bg-amber-500', change: '0%', up: true },
  ];

  const statusMap: Record<string, string> = { pending: 'Chờ xử lý', confirmed: 'Đã xác nhận', processing: 'Đang xử lý', shipped: 'Đang giao', delivered: 'Hoàn thành', cancelled: 'Đã hủy' };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-800">Cửa hàng</h1><p className="text-sm text-gray-500">Tổng quan hoạt động bán hàng</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 ${c.color} rounded-lg flex items-center justify-center`}>
                <c.icon className="w-5 h-5 text-white" />
              </div>
              <span className={`text-xs font-medium flex items-center gap-0.5 ${c.up ? 'text-green-600' : 'text-red-500'}`}>
                {c.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />} {c.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{loading ? '...' : c.value}</p>
            <p className="text-sm text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100"><h3 className="font-bold text-gray-800">Đơn hàng gần đây</h3></div>
        <table className="w-full">
          <thead><tr className="bg-gray-50">
            <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Mã đơn</th>
            <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
            <th className="text-right px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
            <th className="text-center px-4 py-2.5 text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
          </tr></thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400 text-sm">Đang tải...</td></tr>
            : recentOrders.length === 0 ? <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400 text-sm">Chưa có đơn hàng</td></tr>
            : recentOrders.map(o => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-blue-600">{o.order_number}</td>
                <td className="px-4 py-3 text-sm text-gray-700">{o.customer_name || '-'}</td>
                <td className="px-4 py-3 text-sm text-right font-medium">{fmt(o.total_amount)}</td>
                <td className="px-4 py-3 text-center"><span className="text-xs px-2 py-0.5 bg-gray-100 rounded font-medium">{statusMap[o.status] || o.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
