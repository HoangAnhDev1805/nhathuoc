'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { articlesAPI } from '@/services/api';
import dynamic from 'next/dynamic';

const TinyEditor = dynamic(() => import('@/components/admin/TinyEditor'), { ssr: false, loading: () => <div className="h-[400px] bg-gray-50 rounded-lg animate-pulse" /> });

const categoryOptions = [
  { value: 'suc-khoe', label: 'Sức khỏe' },
  { value: 'benh-ly', label: 'Bệnh lý' },
  { value: 'dinh-duong', label: 'Dinh dưỡng' },
  { value: 'lam-dep', label: 'Làm đẹp' },
  { value: 'me-be', label: 'Mẹ & Bé' },
];
const catMap: Record<string, string> = Object.fromEntries(categoryOptions.map(c => [c.value, c.label]));

export default function ArticlesPage() {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ title: '', excerpt: '', content: '', category: 'suc-khoe', thumbnail: '', tags: '', is_published: true });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await articlesAPI.list(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const openCreate = () => { setEditing(null); setForm({ title: '', excerpt: '', content: '', category: 'suc-khoe', thumbnail: '', tags: '', is_published: true }); setModal(true); };
  const openEdit = (a: any) => { setEditing(a); setForm({ title: a.title || '', excerpt: a.excerpt || '', content: a.content || '', category: a.category || 'suc-khoe', thumbnail: a.thumbnail || '', tags: (a.tags || []).join(', '), is_published: a.is_published ?? true }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = { ...form, tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [] };
      if (editing) await articlesAPI.update(editing.id, data);
      else await articlesAPI.create(data);
      setModal(false); setRk(k => k + 1);
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await articlesAPI.delete(deleteTarget.id); setRk(k => k + 1); } catch {}
    setDeleting(false); setDeleteTarget(null);
  };

  const columns: any[] = [
    { field: 'title', headerName: 'Tiêu đề', flex: 2, minWidth: 250 },
    { field: 'category', headerName: 'Danh mục', width: 130,
      cellRenderer: (p: any) => <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700">{catMap[p.value] || p.value || ''}</span>
    },
    { field: 'is_published', headerName: 'Trạng thái', width: 120,
      cellRenderer: (p: any) => <span className={p.value ? 'px-2 py-0.5 rounded text-xs font-medium text-green-700 bg-green-50' : 'px-2 py-0.5 rounded text-xs font-medium text-gray-500 bg-gray-100'}>{p.value ? 'Đã đăng' : 'Nháp'}</span>
    },
    { field: 'view_count', headerName: 'Lượt xem', width: 100, type: 'numericColumn', valueFormatter: (p: any) => p.value || 0 },
    { field: 'created_at', headerName: 'Ngày tạo', width: 120, valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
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
      <DataGrid key={rk} title="Bài viết" columnDefs={columns} fetchData={fetchData}
        onAdd={openCreate} addLabel="Tạo bài viết" searchPlaceholder="Tìm kiếm bài viết..."
        onRowDoubleClick={openEdit} />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Sửa bài viết' : 'Tạo bài viết mới'} size="lg">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề *</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Nhập tiêu đề bài viết"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Danh mục</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
              {categoryOptions.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Tóm tắt</label>
            <textarea value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} placeholder="Tóm tắt ngắn gọn..." rows={2}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none resize-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Nội dung (hỗ trợ HTML & ảnh)</label>
            <TinyEditor value={form.content} onChange={(val: string) => setForm({ ...form, content: val })} height={400} /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Ảnh đại diện URL</label>
            <input value={form.thumbnail} onChange={e => setForm({ ...form, thumbnail: e.target.value })} placeholder="https://..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Tags (phân cách bằng dấu phẩy)</label>
            <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="sức khỏe, vitamin, dinh dưỡng"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="is_published" checked={form.is_published} onChange={e => setForm({ ...form, is_published: e.target.checked })} className="w-4 h-4 text-blue-600" />
            <label htmlFor="is_published" className="text-sm text-gray-700">Xuất bản ngay</label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 text-gray-700">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.title}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Tạo bài viết'}
            </button>
          </div>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Xóa bài viết" message={`Bạn có chắc muốn xóa bài viết "${deleteTarget?.title}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa" type="danger" loading={deleting} />
    </>
  );
}
