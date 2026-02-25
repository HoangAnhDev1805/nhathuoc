'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { employeesAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';
const statusMap: Record<string, { label: string; cls: string }> = {
  active: { label: 'Đang làm', cls: 'text-green-700 bg-green-50' },
  inactive: { label: 'Tạm nghỉ', cls: 'text-yellow-700 bg-yellow-50' },
  resigned: { label: 'Đã nghỉ', cls: 'text-red-700 bg-red-50' },
};

export default function EmployeesPage() {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ employee_code: '', full_name: '', phone: '', email: '', department: '', position: '', gender: 'male', base_salary: 0, contract_type: 'permanent' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await employeesAPI.list(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const openCreate = () => { setEditing(null); setForm({ employee_code: '', full_name: '', phone: '', email: '', department: '', position: '', gender: 'male', base_salary: 0, contract_type: 'permanent' }); setModal(true); };
  const openEdit = (row: any) => { setEditing(row); setForm({ employee_code: row.employee_code || '', full_name: row.full_name, phone: row.phone || '', email: row.email || '', department: row.department || '', position: row.position || '', gender: row.gender || 'male', base_salary: row.base_salary || 0, contract_type: row.contract_type || 'permanent' }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) await employeesAPI.update(editing.id, form);
      else await employeesAPI.create(form);
      setModal(false); setRk(k => k + 1);
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await employeesAPI.delete(deleteTarget.id); setRk(k => k + 1); } catch {}
    setDeleting(false); setDeleteTarget(null);
  };

  const columns: any[] = [
    { field: 'employee_code', headerName: 'Mã NV', width: 110, cellStyle: { fontFamily: 'monospace', color: '#2563eb' } },
    { field: 'full_name', headerName: 'Họ tên', flex: 1.5, minWidth: 180 },
    { field: 'phone', headerName: 'SĐT', width: 130 },
    { field: 'department', headerName: 'Phòng ban', width: 140 },
    { field: 'position', headerName: 'Chức vụ', width: 140 },
    { field: 'base_salary', headerName: 'Lương cơ bản', width: 140, type: 'numericColumn', valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'status', headerName: 'Trạng thái', width: 120,
      cellRenderer: (p: any) => { const s = statusMap[p.value] || { label: p.value || '', cls: 'bg-gray-50' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>; }
    },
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
      <DataGrid key={rk} title="Nhân viên" columnDefs={columns} fetchData={fetchData}
        onAdd={openCreate} addLabel="Thêm nhân viên" searchPlaceholder="Tìm nhân viên..."
        onRowDoubleClick={openEdit} />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Sửa nhân viên' : 'Thêm nhân viên'}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Mã NV</label>
              <input value={form.employee_code} onChange={e => setForm({...form, employee_code: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Họ tên *</label>
              <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">SĐT</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Phòng ban</label>
              <input value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Chức vụ</label>
              <input value={form.position} onChange={e => setForm({...form, position: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Lương cơ bản</label>
              <input type="number" value={form.base_salary} onChange={e => setForm({...form, base_salary: +e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Loại HĐ</label>
              <select value={form.contract_type} onChange={e => setForm({...form, contract_type: e.target.value})} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="probation">Thử việc</option><option value="fixed">Có thời hạn</option><option value="permanent">Không thời hạn</option>
              </select></div>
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
        title="Xóa nhân viên" message={`Bạn có chắc muốn xóa nhân viên "${deleteTarget?.full_name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa" type="danger" loading={deleting} />
    </>
  );
}
