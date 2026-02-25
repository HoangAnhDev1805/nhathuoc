'use client';

import React, { useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { ordersAPI } from '@/services/api';

const statusMap: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Chờ xử lý', cls: 'text-yellow-700 bg-yellow-50' },
  confirmed: { label: 'Đã xác nhận', cls: 'text-blue-700 bg-blue-50' },
  processing: { label: 'Đang xử lý', cls: 'text-indigo-700 bg-indigo-50' },
  shipped: { label: 'Đang giao', cls: 'text-purple-700 bg-purple-50' },
  delivered: { label: 'Hoàn thành', cls: 'text-green-700 bg-green-50' },
  cancelled: { label: 'Đã hủy', cls: 'text-red-700 bg-red-50' },
};
const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function OrdersPage() {
  const searchParams = useSearchParams();
  const typeFilter = searchParams.get('type') || '';
  const [statusFilter, setStatusFilter] = useState('');
  const [rk, setRk] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [viewOrder, setViewOrder] = useState<any>(null);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    let params = `page=${page}&limit=${limit}`;
    if (search) params += `&search=${search}`;
    if (statusFilter) params += `&status=${statusFilter}`;
    if (typeFilter) params += `&type=${typeFilter}`;
    const res = await ordersAPI.list(params);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk, statusFilter, typeFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await ordersAPI.delete(deleteTarget.id); setRk(k => k + 1); } catch {}
    setDeleting(false); setDeleteTarget(null);
  };

  const title = typeFilter === 'b2b' ? 'Đơn hàng B2B' : typeFilter === 'pos' ? 'Đơn POS' : 'Đơn hàng';

  const columns: any[] = [
    { field: 'order_number', headerName: 'Mã đơn', width: 140, cellStyle: { fontWeight: 600, color: '#2563eb' } },
    { field: 'customer_name', headerName: 'Khách hàng', flex: 1.5, minWidth: 180, valueFormatter: (p: any) => p.value || '-' },
    { field: 'type', headerName: 'Loại', width: 100,
      cellRenderer: (p: any) => <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">{(p.value || '').toUpperCase()}</span>
    },
    { field: 'source', headerName: 'Nguồn', width: 120, valueFormatter: (p: any) => p.value || '-' },
    { field: 'total_amount', headerName: 'Tổng tiền', width: 150, type: 'numericColumn', cellStyle: { fontWeight: 600 }, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'status', headerName: 'Trạng thái', width: 130,
      cellRenderer: (p: any) => { const s = statusMap[p.value] || { label: p.value || '', cls: 'bg-gray-50' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>; }
    },
    { field: 'created_at', headerName: 'Ngày tạo', width: 120, valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
    { headerName: 'Thao tác', width: 120, sortable: false, filter: false,
      cellRenderer: (p: any) => (
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded hover:bg-blue-50 text-blue-600" title="Xem" onClick={() => setViewOrder(p.data)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button className="p-1.5 rounded hover:bg-red-50 text-red-500" title="Xóa" onClick={() => setDeleteTarget(p.data)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      )
    },
  ];

  return (
    <>
      <DataGrid key={rk} title={title} columnDefs={columns} fetchData={fetchData}
        onAdd={() => { window.location.href = `/admin/orders/create${typeFilter ? '?type=' + typeFilter : ''}`; }}
        addLabel="Tạo đơn" searchPlaceholder="Tìm mã đơn, khách hàng..."
        extraFilters={
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setRk(k => k + 1); }}
            className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none">
            <option value="">Tất cả trạng thái</option>
            {Object.entries(statusMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        }
      />
      {/* View Order Modal */}
      <Modal open={!!viewOrder} onClose={() => setViewOrder(null)} title={`Chi tiết đơn hàng ${viewOrder?.order_number || ''}`} size="lg">
        {viewOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Mã đơn</p>
                <p className="text-sm font-semibold text-blue-600">{viewOrder.order_number}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Trạng thái</p>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${(statusMap[viewOrder.status] || { cls: 'bg-gray-50' }).cls}`}>
                  {(statusMap[viewOrder.status] || { label: viewOrder.status }).label}
                </span>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Khách hàng</p>
                <p className="text-sm font-medium">{viewOrder.customer_name || '-'}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">SĐT</p>
                <p className="text-sm font-medium">{viewOrder.customer_phone || '-'}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Loại</p>
                <p className="text-sm font-medium">{(viewOrder.type || '').toUpperCase()}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Nguồn</p>
                <p className="text-sm font-medium">{viewOrder.source || '-'}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Tổng tiền</p>
                <p className="text-sm font-bold text-green-600">{fmt(viewOrder.total_amount || 0)}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Ngày tạo</p>
                <p className="text-sm font-medium">{viewOrder.created_at ? new Date(viewOrder.created_at).toLocaleString('vi-VN') : '-'}</p>
              </div>
            </div>
            {viewOrder.items && viewOrder.items.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Sản phẩm</h4>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr><th className="px-3 py-2 text-left text-xs text-gray-500">Sản phẩm</th><th className="px-3 py-2 text-right text-xs text-gray-500">SL</th><th className="px-3 py-2 text-right text-xs text-gray-500">Đơn giá</th><th className="px-3 py-2 text-right text-xs text-gray-500">Thành tiền</th></tr>
                    </thead>
                    <tbody>
                      {viewOrder.items.map((item: any, i: number) => (
                        <tr key={i} className="border-t border-gray-100">
                          <td className="px-3 py-2">{item.product_name || item.name}</td>
                          <td className="px-3 py-2 text-right">{item.quantity}</td>
                          <td className="px-3 py-2 text-right">{fmt(item.price || item.unit_price || 0)}</td>
                          <td className="px-3 py-2 text-right font-medium">{fmt((item.price || item.unit_price || 0) * (item.quantity || 1))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {viewOrder.note && (
              <div className="bg-yellow-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Ghi chú</p>
                <p className="text-sm">{viewOrder.note}</p>
              </div>
            )}
            {viewOrder.shipping_address && (
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">Địa chỉ giao hàng</p>
                <p className="text-sm">{viewOrder.shipping_address}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Xóa đơn hàng" message={`Bạn có chắc muốn xóa đơn hàng "${deleteTarget?.order_number}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa" type="danger" loading={deleting} />
    </>
  );
}
