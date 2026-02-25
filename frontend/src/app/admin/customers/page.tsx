'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { customersAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function CustomersPage() {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', type: 'b2c', address: '', company_name: '', tax_code: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);
  const [typeFilter, setTypeFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    let params = `page=${page}&limit=${limit}`;
    if (search) params += `&search=${search}`;
    if (typeFilter) params += `&type=${typeFilter}`;
    const res = await customersAPI.list(params);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk, typeFilter]);

  const openCreate = () => { setEditing(null); setForm({ full_name: '', phone: '', email: '', type: 'b2c', address: '', company_name: '', tax_code: '', note: '' }); setModal(true); };
  const openEdit = (row: any) => { setEditing(row); setForm({ full_name: row.full_name, phone: row.phone || '', email: row.email || '', type: row.type || 'b2c', address: row.address || '', company_name: row.company_name || '', tax_code: row.tax_code || '', note: row.note || '' }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) await customersAPI.update(editing.id, form);
      else await customersAPI.create(form);
      setModal(false); setRk(k => k + 1);
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await customersAPI.delete(deleteTarget.id); setRk(k => k + 1); } catch {}
    setDeleting(false); setDeleteTarget(null);
  };

  const columns: any[] = [
    { field: 'full_name', headerName: 'Họ tên', flex: 1.5, minWidth: 180 },
    { field: 'phone', headerName: 'SĐT', width: 130 },
    { field: 'email', headerName: 'Email', flex: 1.5, minWidth: 200 },
    { field: 'type', headerName: 'Loại', width: 110,
      cellRenderer: (p: any) => <span className={p.value === 'b2b' ? 'px-2 py-0.5 rounded text-xs font-medium bg-purple-50 text-purple-700' : 'px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700'}>{(p.value || '').toUpperCase()}</span>
    },
    { field: 'total_spent', headerName: 'Tổng chi', width: 140, type: 'numericColumn', valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'loyalty_points', headerName: 'Điểm', width: 100, type: 'numericColumn', cellStyle: { fontWeight: 600, color: '#ea580c' } },
    { headerName: 'Thao tác', width: 120, sortable: false, filter: false,
      cellRenderer: (p: any) => (
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded hover:bg-blue-50 text-blue-600" title="Sửa" onClick={() => openEdit(p.data)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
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
      <DataGrid key={rk} title="Khách hàng" columnDefs={columns} fetchData={fetchData}
        onAdd={openCreate} addLabel="Thêm khách hàng" searchPlaceholder="Tìm tên, SĐT, email..."
        onRowDoubleClick={openEdit}
        extraFilters={
          <select value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setRk(k => k + 1); }}
            className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none">
            <option value="">Tất cả loại</option>
            <option value="b2c">Khách lẻ (B2C)</option>
            <option value="b2b">Khách sỉ (B2B)</option>
          </select>
        }
      />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Sửa khách hàng' : 'Thêm khách hàng'}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Họ tên *</label>
              <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">SĐT</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
              <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="b2c">Khách lẻ (B2C)</option><option value="b2b">Khách sỉ (B2B)</option>
              </select></div>
            {form.type === 'b2b' && <>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Công ty</label>
                <input value={form.company_name} onChange={e => setForm({...form, company_name: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
              <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Mã số thuế</label>
                <input value={form.tax_code} onChange={e => setForm({...form, tax_code: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            </>}
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
              <textarea value={form.note} onChange={e => setForm({...form, note: e.target.value})} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none resize-none" /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 text-gray-700">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.full_name}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Xóa khách hàng" message={`Bạn có chắc muốn xóa khách hàng "${deleteTarget?.full_name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa" type="danger" loading={deleting} />
    </>
  );
}
