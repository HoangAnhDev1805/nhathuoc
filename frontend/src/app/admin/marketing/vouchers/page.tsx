'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import { marketingAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function VouchersPage() {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', type: 'percent', value: 0, min_order: 0, max_discount: 0, max_uses: 100, start_date: '', end_date: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await marketingAPI.vouchers(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await marketingAPI.createVoucher(form);
      setModal(false); setRk(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const columns = [
    { field: 'code', headerName: 'Mã voucher', width: 140, cellStyle: { fontWeight: 600 } },
    { field: 'name', headerName: 'Tên', flex: 1.5, minWidth: 180 },
    { field: 'type', headerName: 'Loại', width: 110,
      cellRenderer: (p: any) => <span className={p.value === 'percent' ? 'px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium' : 'px-2 py-0.5 bg-green-50 text-green-700 rounded text-xs font-medium'}>{p.value === 'percent' ? 'Phần trăm' : 'Cố định'}</span>
    },
    { field: 'value', headerName: 'Giá trị', width: 120,
      valueFormatter: (p: any) => p.data?.type === 'percent' ? `${p.value}%` : fmt(p.value || 0) },
    { field: 'min_order', headerName: 'Đơn tối thiểu', width: 140, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'max_discount', headerName: 'Giảm tối đa', width: 130, valueFormatter: (p: any) => p.value ? fmt(p.value) : '-' },
    { field: 'used_count', headerName: 'Đã dùng', width: 100, type: 'numericColumn' },
    { field: 'max_uses', headerName: 'Tối đa', width: 90, type: 'numericColumn' },
    { field: 'is_active', headerName: 'Trạng thái', width: 110,
      cellRenderer: (p: any) => <span className={p.value ? 'px-2 py-0.5 rounded text-xs font-medium text-green-700 bg-green-50' : 'px-2 py-0.5 rounded text-xs font-medium text-red-600 bg-red-50'}>{p.value ? 'Hoạt động' : 'Tắt'}</span>
    },
    { field: 'end_date', headerName: 'Hết hạn', width: 120,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '-' },
  ];

  return (
    <>
      <DataGrid key={rk} title="Quản lý Voucher" columnDefs={columns} fetchData={fetchData}
        onAdd={() => { setForm({ code: '', name: '', type: 'percent', value: 0, min_order: 0, max_discount: 0, max_uses: 100, start_date: '', end_date: '' }); setModal(true); }}
        addLabel="Tạo voucher" searchPlaceholder="Tìm mã voucher..." />
      <Modal open={modal} onClose={() => setModal(false)} title="Tạo Voucher" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Mã voucher *</label>
              <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="VD: SALE30" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none font-mono" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tên voucher *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Loại giảm</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="percent">Phần trăm (%)</option><option value="fixed">Số tiền cố định</option>
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Giá trị</label>
              <input type="number" value={form.value} onChange={e => setForm({ ...form, value: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Giảm tối đa</label>
              <input type="number" value={form.max_discount} onChange={e => setForm({ ...form, max_discount: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Đơn tối thiểu</label>
              <input type="number" value={form.min_order} onChange={e => setForm({ ...form, min_order: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Số lần sử dụng tối đa</label>
              <input type="number" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
              <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Ngày hết hạn</label>
              <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.code || !form.name} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : 'Tạo voucher'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
