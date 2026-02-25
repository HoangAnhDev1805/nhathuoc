'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import { financeAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';
const statusMap: Record<string, { label: string; cls: string }> = {
  draft: { label: 'Nháp', cls: 'text-gray-700 bg-gray-50' },
  sent: { label: 'Đã gửi', cls: 'text-blue-700 bg-blue-50' },
  paid: { label: 'Đã thanh toán', cls: 'text-green-700 bg-green-50' },
  overdue: { label: 'Quá hạn', cls: 'text-red-700 bg-red-50' },
  cancelled: { label: 'Đã hủy', cls: 'text-gray-500 bg-gray-50' },
};

export default function InvoicesPage() {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', customer_address: '', type: 'sale', amount: 0, vat_amount: 0, total_amount: 0, due_date: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await financeAPI.invoices(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const vat = Math.round(form.amount * 0.08);
      await financeAPI.createInvoice({ ...form, vat_amount: vat, total_amount: form.amount + vat });
      setModal(false); setRk(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const columns = [
    { field: 'invoice_number', headerName: 'Số hóa đơn', width: 130 },
    { field: 'type', headerName: 'Loại', width: 100,
      valueFormatter: (p: any) => ({ sale: 'Bán hàng', purchase: 'Mua hàng', service: 'Dịch vụ' }[p.value as string] || p.value) },
    { field: 'customer_name', headerName: 'Khách hàng', flex: 1.5, minWidth: 180 },
    { field: 'customer_phone', headerName: 'SĐT', width: 120 },
    { field: 'amount', headerName: 'Tiền hàng', width: 130, type: 'numericColumn', valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'vat_amount', headerName: 'VAT', width: 110, type: 'numericColumn', valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'total_amount', headerName: 'Tổng cộng', width: 140, type: 'numericColumn',
      cellStyle: { fontWeight: 700 }, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'status', headerName: 'Trạng thái', width: 130,
      cellRenderer: (p: any) => { const s = statusMap[p.value] || { label: p.value, cls: 'bg-gray-50' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>; } },
    { field: 'due_date', headerName: 'Hạn thanh toán', width: 130,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
    { field: 'created_by', headerName: 'Người tạo', width: 120 },
    { field: 'created_at', headerName: 'Ngày tạo', width: 120,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
  ];

  return (
    <>
      <DataGrid key={rk} title="Hóa đơn" columnDefs={columns} fetchData={fetchData}
        onAdd={() => { setForm({ customer_name: '', customer_phone: '', customer_address: '', type: 'sale', amount: 0, vat_amount: 0, total_amount: 0, due_date: '', note: '' }); setModal(true); }}
        addLabel="Tạo hóa đơn" searchPlaceholder="Tìm số hóa đơn, khách hàng..." />
      <Modal open={modal} onClose={() => setModal(false)} title="Tạo hóa đơn" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Khách hàng *</label>
              <input value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">SĐT</label>
              <input value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
            <input value={form.customer_address} onChange={e => setForm({ ...form, customer_address: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Loại hóa đơn</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="sale">Bán hàng</option><option value="purchase">Mua hàng</option><option value="service">Dịch vụ</option>
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Số tiền *</label>
              <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Hạn thanh toán</label>
              <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          {form.amount > 0 && (
            <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-gray-500">Tiền hàng</span><span>{fmt(form.amount)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">VAT (8%)</span><span>{fmt(Math.round(form.amount * 0.08))}</span></div>
              <div className="flex justify-between font-bold border-t border-gray-200 pt-1"><span>Tổng cộng</span><span className="text-blue-600">{fmt(form.amount + Math.round(form.amount * 0.08))}</span></div>
            </div>
          )}
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
            <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.customer_name || !form.amount} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : 'Tạo hóa đơn'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
