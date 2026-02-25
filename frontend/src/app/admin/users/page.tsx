'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { adminAPI } from '@/services/api';

export default function UsersPage() {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ username: '', full_name: '', email: '', phone: '', role_code: 'sales', password: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await adminAPI.users(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const openCreate = () => { setEditing(null); setForm({ username: '', full_name: '', email: '', phone: '', role_code: 'sales', password: '' }); setModal(true); };
  const openEdit = (row: any) => { setEditing(row); setForm({ username: row.username, full_name: row.full_name, email: row.email || '', phone: row.phone || '', role_code: row.role_code, password: '' }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) {
        await adminAPI.updateUser(editing.id, { full_name: form.full_name, email: form.email, phone: form.phone, role_code: form.role_code });
      } else {
        await adminAPI.createUser({ ...form });
      }
      setModal(false); setRk(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await adminAPI.deleteUser(deleteTarget.id); setRk(k => k + 1); } catch {}
    setDeleting(false); setDeleteTarget(null);
  };

  const roleLabels: Record<string, string> = {
    super_admin: 'Super Admin', admin: 'Quản trị viên', sales: 'Bán hàng', warehouse: 'Kho',
    accountant: 'Kế toán', marketing: 'Marketing', doctor: 'Bác sĩ', customer: 'Khách hàng',
  };

  const columns = [
    { field: 'username', headerName: 'Tên đăng nhập', flex: 1, minWidth: 140 },
    { field: 'full_name', headerName: 'Họ tên', flex: 1.5, minWidth: 180 },
    { field: 'email', headerName: 'Email', flex: 1.5, minWidth: 200 },
    { field: 'phone', headerName: 'SĐT', width: 130 },
    { field: 'role_code', headerName: 'Vai trò', width: 140,
      cellRenderer: (p: any) => <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">{roleLabels[p.value] || p.value}</span>
    },
    { field: 'is_active', headerName: 'Trạng thái', width: 110,
      cellRenderer: (p: any) => <span className={p.value ? 'px-2 py-0.5 rounded text-xs font-medium text-green-700 bg-green-50' : 'px-2 py-0.5 rounded text-xs font-medium text-red-600 bg-red-50'}>{p.value ? 'Hoạt động' : 'Tắt'}</span>
    },
    { headerName: 'Thao tác', width: 120, sortable: false, filter: false,
      cellRenderer: (p: any) => (
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded hover:bg-blue-50 text-blue-600" onClick={() => openEdit(p.data)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button className="p-1.5 rounded hover:bg-red-50 text-red-500" onClick={() => setDeleteTarget(p.data)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      )
    },
  ];

  return (
    <>
      <DataGrid key={rk} title="Quản lý tài khoản" columnDefs={columns} fetchData={fetchData} onAdd={openCreate} addLabel="Thêm tài khoản" searchPlaceholder="Tìm username, họ tên..." />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Sửa tài khoản' : 'Thêm tài khoản'}>
        <div className="space-y-4">
          {!editing && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tên đăng nhập *</label>
              <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Họ tên *</label>
            <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">SĐT</label>
              <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò</label>
            <select value={form.role_code} onChange={e => setForm({ ...form, role_code: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
              {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {!editing && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu (mặc định: 123456)</label>
              <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" placeholder="Để trống = 123456" />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 text-gray-700">Hủy</button>
            <button onClick={handleSave} disabled={saving}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Xóa tài khoản" message={`Bạn có chắc muốn xóa tài khoản "${deleteTarget?.username}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa" type="danger" loading={deleting} />
    </>
  );
}
