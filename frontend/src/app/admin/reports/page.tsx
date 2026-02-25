'use client';

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import { dashboardAPI } from '@/services/api';
import { TrendingUp, Package, Users, DollarSign, BarChart3 } from 'lucide-react';

const fmtC = (n: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

export default function ReportsPage() {
  const [tab, setTab] = useState('sales');
  const [rk, setRk] = useState(0);

  const tabs = [
    { key: 'sales', label: 'Bán hàng', icon: TrendingUp },
    { key: 'inventory', label: 'Tồn kho', icon: Package },
    { key: 'customers', label: 'Khách hàng', icon: Users },
    { key: 'revenue', label: 'Doanh thu', icon: DollarSign },
    { key: 'products', label: 'Top sản phẩm', icon: BarChart3 },
  ];

  const salesCols = useMemo(() => [
    { field: '_id', headerName: 'Ngày', flex: 1, minWidth: 120 },
    { field: 'total', headerName: 'Doanh thu', width: 160, type: 'numericColumn' as const, valueFormatter: (p: any) => fmtC(p.value || 0), cellStyle: { color: '#16a34a', fontWeight: 600 } },
    { field: 'order_count', headerName: 'Số đơn', width: 120, type: 'numericColumn' as const },
  ], []);

  const invCols = useMemo(() => [
    { field: 'product_sku', headerName: 'SKU', width: 120 },
    { field: 'product_name', headerName: 'Sản phẩm', flex: 1, minWidth: 200 },
    { field: 'quantity', headerName: 'Tồn kho', width: 120, type: 'numericColumn' as const, cellRenderer: (p: any) => <span className={p.value <= 10 ? 'text-red-600 font-bold' : ''}>{p.value}</span> },
    { field: 'cost_price', headerName: 'Giá vốn', width: 140, type: 'numericColumn' as const, valueFormatter: (p: any) => fmtC(p.value || 0) },
  ], []);

  const custCols = useMemo(() => [
    { field: 'full_name', headerName: 'Khách hàng', flex: 1, minWidth: 180 },
    { field: 'phone', headerName: 'SĐT', width: 140 },
    { field: 'total_spent', headerName: 'Tổng chi', width: 160, type: 'numericColumn' as const, valueFormatter: (p: any) => fmtC(p.value || 0), cellStyle: { color: '#16a34a', fontWeight: 600 } },
    { field: 'order_count', headerName: 'Số đơn', width: 100, type: 'numericColumn' as const },
    { field: 'loyalty_points', headerName: 'Điểm', width: 100, type: 'numericColumn' as const, cellStyle: { color: '#ea580c', fontWeight: 600 } },
  ], []);

  const fetchReport = useCallback(async () => {
    const res = await dashboardAPI.reports(tab);
    const items = res.data || [];
    return { data: items, total: items.length };
  }, [tab, rk]);

  const currentCols = tab === 'sales' || tab === 'revenue' || tab === 'products' ? salesCols : tab === 'inventory' ? invCols : custCols;
  const subtitle = tab === 'sales' ? 'Doanh thu theo ngày' : tab === 'inventory' ? 'Tình trạng tồn kho' : tab === 'customers' ? 'Top khách hàng' : tab === 'revenue' ? 'Doanh thu tổng hợp' : 'Top sản phẩm bán chạy';

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-gray-800">Báo cáo</h1><p className="text-sm text-gray-500">Thống kê và phân tích dữ liệu kinh doanh</p></div>

      <div className="flex gap-1 border-b border-gray-200 pb-0 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setRk(k => k + 1); }}
            className={`flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-[1px] whitespace-nowrap
              ${tab === t.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      <DataGrid key={`${tab}-${rk}`} title="" subtitle={subtitle} columnDefs={currentCols} fetchData={fetchReport} searchPlaceholder="Tìm kiếm..." />
    </div>
  );
}
