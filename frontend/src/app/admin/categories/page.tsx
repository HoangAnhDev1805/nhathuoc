'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { categoriesAPI } from '@/services/api';

export default function CategoriesPage() {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', description: '', icon: '', sort_order: 0 });
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await categoriesAPI.list();
    let data = res.data?.data || res.data || [];
    if (search) data = data.filter((c: any) => c.name?.toLowerCase().includes(search.toLowerCase()));
    return { data, total: data.length };
  }, [refreshKey]);

  const openCreate = () => { setEditing(null); setForm({ name: '', description: '', icon: '', sort_order: 0 }); setModal(true); };
  const openEdit = (row: any) => { setEditing(row); setForm({ name: row.name, description: row.description || '', icon: row.icon || '', sort_order: row.sort_order || 0 }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) {
        await categoriesAPI.update(editing.id, { ...form, is_active: true });
      } else {
        await categoriesAPI.create({ ...form, is_active: true });
      }
      setModal(false);
      setRefreshKey(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoriesAPI.delete(deleteTarget.id);
      setRefreshKey(k => k + 1);
    } catch {}
    setDeleting(false);
    setDeleteTarget(null);
  };

  const columns = [
    { field: 'name', headerName: 'Tên danh mục', flex: 2, minWidth: 200 },
    { field: 'slug', headerName: 'Slug', flex: 1, minWidth: 150 },
    { field: 'description', headerName: 'Mô tả', flex: 2, minWidth: 200 },
    { field: 'icon', headerName: 'Icon', width: 100 },
    { field: 'sort_order', headerName: 'Thứ tự', width: 100 },
    { field: 'is_active', headerName: 'Trạng thái', width: 120,
      cellRenderer: (p: any) => <span className={p.value ? 'px-2 py-0.5 rounded text-xs font-medium text-green-700 bg-green-50' : 'px-2 py-0.5 rounded text-xs font-medium text-red-600 bg-red-50'}>{p.value ? 'Hoạt động' : 'Tắt'}</span>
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
      <DataGrid key={refreshKey} title="Danh mục sản phẩm" columnDefs={columns} fetchData={fetchData}
        onAdd={openCreate} addLabel="Thêm danh mục" searchPlaceholder="Tìm tên danh mục..." />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Sửa danh mục' : 'Thêm danh mục'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên danh mục *</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
              <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" placeholder="pill, heart, shield..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Thứ tự sắp xếp</label>
              <input type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 text-gray-700">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.name}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Xóa danh mục" message={`Bạn có chắc muốn xóa danh mục "${deleteTarget?.name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa" type="danger" loading={deleting} />
    </>
  );
}
