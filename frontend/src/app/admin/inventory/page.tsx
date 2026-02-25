'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import { inventoryAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n);

export default function InventoryPage() {
  const [rk] = useState(0);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await inventoryAPI.list(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const columns: any[] = [
    { field: 'product_sku', headerName: 'SKU', width: 130, cellStyle: { fontFamily: 'monospace', color: '#2563eb' } },
    { field: 'product_name', headerName: 'Sản phẩm', flex: 2, minWidth: 200 },
    { field: 'warehouse', headerName: 'Kho', width: 130, valueFormatter: (p: any) => p.value || 'Kho chính' },
    { field: 'quantity', headerName: 'Số lượng', width: 120, type: 'numericColumn',
      cellRenderer: (p: any) => {
        const low = (p.value || 0) <= 10;
        return <span className={low ? 'font-medium text-red-600' : 'font-medium text-gray-800'}>{fmt(p.value || 0)}{low ? ' ⚠' : ''}</span>;
      }
    },
    { field: 'cost_price', headerName: 'Giá vốn', width: 130, type: 'numericColumn', valueFormatter: (p: any) => fmt(p.value || 0) + 'đ' },
    { field: 'batch_number', headerName: 'Lô', width: 130, valueFormatter: (p: any) => p.value || '-' },
    { field: 'expiry_date', headerName: 'Hạn dùng', width: 130, valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '-' },
  ];

  return (
    <DataGrid title="Tồn kho" columnDefs={columns} fetchData={fetchData} searchPlaceholder="Tìm sản phẩm..." />
  );
}
