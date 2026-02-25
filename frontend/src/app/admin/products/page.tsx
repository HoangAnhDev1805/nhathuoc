'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { productsAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function ProductsPage() {
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', sku: '', category_id: '', unit: 'Hộp', cost_price: 0, retail_price: 0, wholesale_price: 0, vat_rate: 0, min_stock: 10, description: '' });
  const [images, setImages] = useState<string[]>([]);
  const [imageMode, setImageMode] = useState<'link' | 'upload'>('link');
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await productsAPI.list(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const openCreate = () => { setEditing(null); setForm({ name: '', sku: '', category_id: '', unit: 'Hộp', cost_price: 0, retail_price: 0, wholesale_price: 0, vat_rate: 0, min_stock: 10, description: '' }); setImages([]); setModal(true); };
  const openEdit = (row: any) => { setEditing(row); setForm({ name: row.name, sku: row.sku, category_id: row.category_id || '', unit: row.unit || 'Hộp', cost_price: row.cost_price, retail_price: row.retail_price, wholesale_price: row.wholesale_price, vat_rate: row.vat_rate || 0, min_stock: row.min_stock || 10, description: row.description || '' }); setImages(row.images || []); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, images: images.filter(Boolean) };
      if (editing) await productsAPI.update(editing.id, payload);
      else await productsAPI.create(payload);
      setModal(false); setRk(k => k + 1);
    } catch {}
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try { await productsAPI.delete(deleteTarget.id); setRk(k => k + 1); } catch {}
    setDeleting(false); setDeleteTarget(null);
  };

  const columns: any[] = [
    { field: 'sku', headerName: 'SKU', width: 130, cellStyle: { fontFamily: 'monospace', color: '#2563eb' } },
    { field: 'name', headerName: 'Tên sản phẩm', flex: 2, minWidth: 200 },
    { field: 'unit', headerName: 'Đơn vị', width: 90 },
    { field: 'cost_price', headerName: 'Giá vốn', width: 130, type: 'numericColumn' as const, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'retail_price', headerName: 'Giá bán lẻ', width: 130, type: 'numericColumn' as const, cellStyle: { fontWeight: 600 }, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'wholesale_price', headerName: 'Giá sỉ', width: 130, type: 'numericColumn' as const, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'is_active', headerName: 'Trạng thái', width: 110,
      cellRenderer: (p: any) => <span className={p.value !== false ? 'px-2 py-0.5 rounded text-xs font-medium text-green-700 bg-green-50' : 'px-2 py-0.5 rounded text-xs font-medium text-red-600 bg-red-50'}>{p.value !== false ? 'Hoạt động' : 'Tắt'}</span>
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
      <DataGrid key={rk} title="Sản phẩm" columnDefs={columns} fetchData={fetchData}
        onAdd={openCreate} addLabel="Thêm sản phẩm" searchPlaceholder="Tìm sản phẩm..."
        onRowDoubleClick={openEdit} />
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Tên sản phẩm *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Mã SKU *</label>
              <input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Đơn vị</label>
              <input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Giá vốn</label>
              <input type="number" value={form.cost_price} onChange={e => setForm({ ...form, cost_price: +e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Giá bán lẻ</label>
              <input type="number" value={form.retail_price} onChange={e => setForm({ ...form, retail_price: +e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Giá bán sỉ</label>
              <input type="number" value={form.wholesale_price} onChange={e => setForm({ ...form, wholesale_price: +e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tồn kho tối thiểu</label>
              <input type="number" value={form.min_stock} onChange={e => setForm({ ...form, min_stock: +e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none resize-none" /></div>
          </div>

          {/* Ảnh sản phẩm */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">Ảnh sản phẩm</label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Link URL</span>
                <button type="button" onClick={() => setImageMode(imageMode === 'link' ? 'upload' : 'link')}
                  className={`relative w-10 h-5 rounded-full transition-colors ${imageMode === 'link' ? 'bg-blue-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${imageMode === 'link' ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {images.map((img, i) => (
                <div key={i} className="flex items-center gap-2">
                  {imageMode === 'link' ? (
                    <input value={img} onChange={e => { const newImgs = [...images]; newImgs[i] = e.target.value; setImages(newImgs); }}
                      placeholder="https://... (link ảnh sản phẩm)"
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
                  ) : (
                    <input type="file" accept="image/*" onChange={e => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => { const newImgs = [...images]; newImgs[i] = reader.result as string; setImages(newImgs); };
                      reader.readAsDataURL(file);
                    }} className="flex-1 text-sm" />
                  )}
                  {img && <img src={img} alt="" className="w-10 h-10 rounded object-cover border" />}
                  <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded" title="Xóa ảnh">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setImages([...images, ''])}
                className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium py-1">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
                Thêm ảnh
              </button>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 text-gray-700">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.name || !form.sku}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Tạo mới'}
            </button>
          </div>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title="Xóa sản phẩm" message={`Bạn có chắc muốn xóa sản phẩm "${deleteTarget?.name}"? Hành động này không thể hoàn tác.`}
        confirmText="Xóa" type="danger" loading={deleting} />
    </>
  );
}
