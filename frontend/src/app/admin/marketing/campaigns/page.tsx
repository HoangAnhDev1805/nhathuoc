'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import { marketingAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';
const statusMap: Record<string, { label: string; cls: string }> = {
  draft: { label: 'Nháp', cls: 'text-gray-700 bg-gray-50' },
  active: { label: 'Đang chạy', cls: 'text-green-700 bg-green-50' },
  paused: { label: 'Tạm dừng', cls: 'text-yellow-700 bg-yellow-50' },
  ended: { label: 'Đã kết thúc', cls: 'text-red-700 bg-red-50' },
};

export default function CampaignsPage() {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', type: 'promotion', budget: 0, start_date: '', end_date: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await marketingAPI.campaigns(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await marketingAPI.createCampaign(form);
      setModal(false); setRk(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const columns = [
    { field: 'name', headerName: 'Tên chiến dịch', flex: 2, minWidth: 200 },
    { field: 'type', headerName: 'Loại', width: 120 },
    { field: 'budget', headerName: 'Ngân sách', width: 140, type: 'numericColumn',
      valueFormatter: (p: any) => p.value ? fmt(p.value) : '0đ' },
    { field: 'start_date', headerName: 'Bắt đầu', width: 120,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
    { field: 'end_date', headerName: 'Kết thúc', width: 120,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
    { field: 'status', headerName: 'Trạng thái', width: 130,
      cellRenderer: (p: any) => { const s = statusMap[p.value] || { label: p.value, cls: 'bg-gray-50' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>; } },
    { field: 'description', headerName: 'Mô tả', flex: 1, minWidth: 200 },
    { field: 'created_by', headerName: 'Người tạo', width: 120 },
  ];

  return (
    <>
      <DataGrid key={rk} title="Chiến dịch Marketing" columnDefs={columns} fetchData={fetchData}
        onAdd={() => { setForm({ name: '', description: '', type: 'promotion', budget: 0, start_date: '', end_date: '' }); setModal(true); }}
        addLabel="Tạo chiến dịch" searchPlaceholder="Tìm tên chiến dịch..." />
      <Modal open={modal} onClose={() => setModal(false)} title="Tạo chiến dịch" size="lg">
        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Tên chiến dịch *</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Loại</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="promotion">Khuyến mãi</option><option value="flash_sale">Flash Sale</option><option value="event">Sự kiện</option><option value="loyalty">Khách hàng thân thiết</option>
              </select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Ngân sách</label>
              <input type="number" value={form.budget} onChange={e => setForm({ ...form, budget: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
              <input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc</label>
              <input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.name} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : 'Tạo chiến dịch'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
