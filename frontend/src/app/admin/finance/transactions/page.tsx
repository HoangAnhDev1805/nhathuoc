'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import { financeAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';
const typeMap: Record<string, { label: string; cls: string }> = {
  income: { label: 'Thu', cls: 'text-green-700 bg-green-50' },
  expense: { label: 'Chi', cls: 'text-red-700 bg-red-50' },
};

export default function TransactionsPage() {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ type: 'income', category: '', amount: 0, description: '', payment_method: 'cash', reference: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);
  const [typeFilter, setTypeFilter] = useState('');

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    let params = `page=${page}&limit=${limit}`;
    if (typeFilter) params += `&type=${typeFilter}`;
    const res = await financeAPI.transactions(params);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk, typeFilter]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await financeAPI.createTransaction(form);
      setModal(false); setRk(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const columns = [
    { field: 'code', headerName: 'Mã GD', width: 120 },
    { field: 'type', headerName: 'Loại', width: 90,
      cellRenderer: (p: any) => { const t = typeMap[p.value] || { label: p.value, cls: 'bg-gray-50' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${t.cls}`}>{t.label}</span>; } },
    { field: 'category', headerName: 'Danh mục', width: 150 },
    { field: 'description', headerName: 'Mô tả', flex: 2, minWidth: 200 },
    { field: 'amount', headerName: 'Số tiền', width: 150, type: 'numericColumn',
      cellStyle: (p: any) => ({ fontWeight: 700, color: p.data?.type === 'income' ? '#16a34a' : '#dc2626' }),
      valueFormatter: (p: any) => (p.data?.type === 'income' ? '+' : '-') + fmt(p.value || 0) },
    { field: 'payment_method', headerName: 'Phương thức', width: 130,
      valueFormatter: (p: any) => ({ cash: 'Tiền mặt', transfer: 'Chuyển khoản', card: 'Thẻ' }[p.value as string] || p.value) },
    { field: 'reference', headerName: 'Tham chiếu', width: 130 },
    { field: 'status', headerName: 'Trạng thái', width: 110,
      cellRenderer: (p: any) => {
        const map: Record<string, string> = { pending: 'Chờ duyệt', approved: 'Đã duyệt', completed: 'Hoàn thành' };
        return <span className="text-xs font-medium">{map[p.value] || p.value || ''}</span>;
      }
    },
    { field: 'created_by', headerName: 'Người tạo', width: 120 },
    { field: 'created_at', headerName: 'Ngày', width: 120,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
  ];

  return (
    <>
      <DataGrid key={rk} title="Thu chi tài chính" columnDefs={columns} fetchData={fetchData}
        onAdd={() => { setForm({ type: 'income', category: '', amount: 0, description: '', payment_method: 'cash', reference: '' }); setModal(true); }}
        addLabel="Tạo giao dịch" searchPlaceholder="Tìm mã giao dịch..."
        extraFilters={
          <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setRk(k => k + 1); }}
            className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none">
            <option value="">Tất cả</option><option value="income">Thu</option><option value="expense">Chi</option>
          </select>
        }
      />
      <Modal open={modal} onClose={() => setModal(false)} title="Tạo giao dịch thu chi">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Loại *</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="income">Thu</option><option value="expense">Chi</option>
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Số tiền *</label>
              <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Danh mục</label>
              <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="VD: Bán hàng, Tiền thuê, Lương..."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Phương thức</label>
              <select value={form.payment_method} onChange={e => setForm({ ...form, payment_method: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option><option value="card">Thẻ</option>
              </select></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Mã tham chiếu</label>
            <input value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} placeholder="Mã hóa đơn, mã đơn hàng..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.amount} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : 'Tạo giao dịch'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
