'use client';

import { useEffect, useState } from 'react';
import { dashboardAPI } from '@/services/api';
import {
  DollarSign, ShoppingCart, Package, Users, TrendingUp,
  AlertTriangle, Clock, CheckCircle, XCircle, Truck
} from 'lucide-react';

interface DashboardData {
  total_revenue: number;
  today_orders: number;
  total_products: number;
  total_customers: number;
  total_employees: number;
  pending_orders: number;
  low_stock_items: number;
  monthly_revenue: { month: string; revenue: number }[];
  recent_orders: any[];
  orders_by_status: Record<string, number>;
}

const formatCurrency = (n: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

const statusLabels: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Chờ xử lý', color: 'text-yellow-600 bg-yellow-50', icon: Clock },
  confirmed: { label: 'Đã xác nhận', color: 'text-blue-600 bg-blue-50', icon: CheckCircle },
  processing: { label: 'Đang xử lý', color: 'text-indigo-600 bg-indigo-50', icon: Package },
  shipped: { label: 'Đang giao', color: 'text-purple-600 bg-purple-50', icon: Truck },
  delivered: { label: 'Hoàn thành', color: 'text-green-600 bg-green-50', icon: CheckCircle },
  cancelled: { label: 'Đã hủy', color: 'text-red-600 bg-red-50', icon: XCircle },
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.get().then(res => {
      setData(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white rounded-xl p-6 border border-gray-100 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
              <div className="h-8 bg-gray-200 rounded w-32"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return <p className="text-gray-500">Không thể tải dữ liệu</p>;

  const stats = [
    { label: 'Tổng doanh thu', value: formatCurrency(data.total_revenue), icon: DollarSign, color: 'text-green-600 bg-green-50', change: '+12.5%' },
    { label: 'Đơn hàng hôm nay', value: data.today_orders.toString(), icon: ShoppingCart, color: 'text-blue-600 bg-blue-50', change: `${data.pending_orders} chờ xử lý` },
    { label: 'Sản phẩm', value: data.total_products.toString(), icon: Package, color: 'text-purple-600 bg-purple-50', change: `${data.low_stock_items} sắp hết` },
    { label: 'Khách hàng', value: data.total_customers.toString(), icon: Users, color: 'text-orange-600 bg-orange-50', change: `${data.total_employees} nhân viên` },
  ];

  const maxRevenue = Math.max(...data.monthly_revenue.map(m => m.revenue), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Tổng quan</h1>
        <p className="text-gray-500 text-sm mt-1">Chào mừng trở lại! Đây là tổng quan hoạt động kinh doanh.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500 font-medium">{stat.label}</span>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-xs text-gray-400 mt-1">{stat.change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Biểu đồ doanh thu */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Doanh thu 6 tháng gần nhất</h2>
          <div className="flex items-end gap-2 h-48">
            {data.monthly_revenue.map((m, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-500 font-medium">
                  {m.revenue > 0 ? formatCurrency(m.revenue) : '0'}
                </span>
                <div
                  className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all min-h-[4px]"
                  style={{ height: `${Math.max((m.revenue / maxRevenue) * 100, 2)}%` }}
                />
                <span className="text-xs text-gray-400">{m.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Đơn hàng theo trạng thái */}
        <div className="bg-white rounded-xl p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Đơn hàng theo trạng thái</h2>
          <div className="space-y-3">
            {Object.entries(data.orders_by_status).map(([status, count]) => {
              const info = statusLabels[status] || { label: status, color: 'text-gray-600 bg-gray-50', icon: Package };
              return (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${info.color}`}>
                      <info.icon className="w-4 h-4" />
                    </div>
                    <span className="text-sm text-gray-600">{info.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-800">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Đơn hàng gần nhất */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-800">Đơn hàng gần nhất</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Mã đơn</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Khách hàng</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Loại</th>
                <th className="text-right px-6 py-3 text-xs font-medium text-gray-500 uppercase">Tổng tiền</th>
                <th className="text-center px-6 py-3 text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.recent_orders.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">Chưa có đơn hàng nào</td></tr>
              ) : data.recent_orders.map((order: any) => {
                const info = statusLabels[order.status] || { label: order.status, color: 'text-gray-600 bg-gray-50' };
                return (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-blue-600">{order.order_number}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{order.customer_name || '-'}</td>
                    <td className="px-6 py-4"><span className="text-xs font-medium px-2 py-1 bg-gray-100 rounded">{order.type?.toUpperCase()}</span></td>
                    <td className="px-6 py-4 text-sm text-right font-medium text-gray-800">{formatCurrency(order.total_amount)}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${info.color}`}>{info.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
