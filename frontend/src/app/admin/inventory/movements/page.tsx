'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import { inventoryAPI } from '@/services/api';

const typeMap: Record<string, { label: string; cls: string }> = {
  import: { label: 'Nhập kho', cls: 'text-green-700 bg-green-50' },
  export: { label: 'Xuất kho', cls: 'text-red-700 bg-red-50' },
  transfer: { label: 'Chuyển kho', cls: 'text-blue-700 bg-blue-50' },
  adjust: { label: 'Điều chỉnh', cls: 'text-yellow-700 bg-yellow-50' },
};
const statusMap: Record<string, { label: string; cls: string }> = {
  draft: { label: 'Nháp', cls: 'text-gray-700 bg-gray-50' },
  pending: { label: 'Chờ duyệt', cls: 'text-yellow-700 bg-yellow-50' },
  approved: { label: 'Đã duyệt', cls: 'text-green-700 bg-green-50' },
  completed: { label: 'Hoàn thành', cls: 'text-blue-700 bg-blue-50' },
};
const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function MovementsPage() {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ type: 'import', warehouse: 'Kho chính', reason: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);
  const [typeFilter, setTypeFilter] = useState('');

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    let params = `page=${page}&limit=${limit}`;
    if (typeFilter) params += `&type=${typeFilter}`;
    const res = await inventoryAPI.movements(params);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk, typeFilter]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await inventoryAPI.createMovement({ ...form, items: [] });
      setModal(false); setRk(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const columns = [
    { field: 'movement_no', headerName: 'Mã phiếu', width: 130 },
    { field: 'type', headerName: 'Loại', width: 120,
      cellRenderer: (p: any) => { const t = typeMap[p.value] || { label: p.value, cls: 'bg-gray-50' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${t.cls}`}>{t.label}</span>; } },
    { field: 'warehouse', headerName: 'Kho', width: 130 },
    { field: 'reason', headerName: 'Lý do', flex: 1, minWidth: 200 },
    { field: 'total_amount', headerName: 'Tổng tiền', width: 140, type: 'numericColumn',
      valueFormatter: (p: any) => p.value ? fmt(p.value) : '0đ' },
    { field: 'status', headerName: 'Trạng thái', width: 120,
      cellRenderer: (p: any) => { const s = statusMap[p.value] || { label: p.value, cls: 'bg-gray-50' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>; } },
    { field: 'created_by', headerName: 'Người tạo', width: 130 },
    { field: 'created_at', headerName: 'Ngày tạo', width: 140,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
  ];

  return (
    <>
      <DataGrid key={rk} title="Nhập/Xuất kho" columnDefs={columns} fetchData={fetchData}
        onAdd={() => { setForm({ type: 'import', warehouse: 'Kho chính', reason: '', note: '' }); setModal(true); }}
        addLabel="Tạo phiếu"
        searchPlaceholder="Tìm mã phiếu..."
        extraFilters={
          <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setRk(k => k + 1); }}
            className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none">
            <option value="">Tất cả loại</option>
            {Object.entries(typeMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        }
      />
      <Modal open={modal} onClose={() => setModal(false)} title="Tạo phiếu kho">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Loại phiếu *</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                {Object.entries(typeMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Kho</label>
              <input value={form.warehouse} onChange={e => setForm({ ...form, warehouse: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Lý do</label>
            <input value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
            <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Hủy</button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : 'Tạo phiếu'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
