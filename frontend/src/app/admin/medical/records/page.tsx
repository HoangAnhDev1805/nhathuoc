'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import { medicalAPI } from '@/services/api';

const statusMap: Record<string, { label: string; cls: string }> = {
  waiting: { label: 'Chờ khám', cls: 'text-yellow-700 bg-yellow-50' },
  in_progress: { label: 'Đang khám', cls: 'text-blue-700 bg-blue-50' },
  completed: { label: 'Hoàn thành', cls: 'text-green-700 bg-green-50' },
  cancelled: { label: 'Đã hủy', cls: 'text-red-700 bg-red-50' },
};

export default function MedicalRecordsPage() {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ patient_name: '', patient_phone: '', patient_age: 0, patient_gender: 'male', symptoms: '', diagnosis: '', prescription: '', doctor_name: '', note: '' });
  const [saving, setSaving] = useState(false);
  const [rk, setRk] = useState(0);

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await medicalAPI.records(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    return { data: res.data?.data || [], total: res.data?.total || 0 };
  }, [rk]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await medicalAPI.createRecord(form);
      setModal(false); setRk(k => k + 1);
    } catch (e: any) { /* silent */ }
    setSaving(false);
  };

  const columns = [
    { field: 'record_no', headerName: 'Mã hồ sơ', width: 130 },
    { field: 'patient_name', headerName: 'Bệnh nhân', flex: 1, minWidth: 160 },
    { field: 'patient_phone', headerName: 'SĐT', width: 120 },
    { field: 'patient_age', headerName: 'Tuổi', width: 70 },
    { field: 'patient_gender', headerName: 'Giới tính', width: 90,
      cellRenderer: (p: any) => p.value === 'male' ? 'Nam' : p.value === 'female' ? 'Nữ' : 'Khác' },
    { field: 'symptoms', headerName: 'Triệu chứng', flex: 1, minWidth: 200 },
    { field: 'diagnosis', headerName: 'Chẩn đoán', flex: 1, minWidth: 200 },
    { field: 'doctor_name', headerName: 'Bác sĩ', width: 140 },
    { field: 'status', headerName: 'Trạng thái', width: 120,
      cellRenderer: (p: any) => { const s = statusMap[p.value] || { label: p.value, cls: 'bg-gray-50 text-gray-700' }; return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>; } },
    { field: 'created_at', headerName: 'Ngày tạo', width: 140,
      valueFormatter: (p: any) => p.value ? new Date(p.value).toLocaleDateString('vi-VN') : '' },
  ];

  return (
    <>
      <DataGrid key={rk} title="Hồ sơ khám bệnh" columnDefs={columns} fetchData={fetchData}
        onAdd={() => { setForm({ patient_name: '', patient_phone: '', patient_age: 0, patient_gender: 'male', symptoms: '', diagnosis: '', prescription: '', doctor_name: '', note: '' }); setModal(true); }}
        addLabel="Tạo hồ sơ" searchPlaceholder="Tìm bệnh nhân, mã hồ sơ..." />
      <Modal open={modal} onClose={() => setModal(false)} title="Tạo hồ sơ khám" size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tên bệnh nhân *</label>
              <input value={form.patient_name} onChange={e => setForm({ ...form, patient_name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">SĐT</label>
              <input value={form.patient_phone} onChange={e => setForm({ ...form, patient_phone: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tuổi</label>
              <input type="number" value={form.patient_age} onChange={e => setForm({ ...form, patient_age: Number(e.target.value) })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
              <select value={form.patient_gender} onChange={e => setForm({ ...form, patient_gender: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
                <option value="male">Nam</option><option value="female">Nữ</option><option value="other">Khác</option></select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Bác sĩ</label>
              <input value={form.doctor_name} onChange={e => setForm({ ...form, doctor_name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Triệu chứng</label>
            <textarea value={form.symptoms} onChange={e => setForm({ ...form, symptoms: e.target.value })} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Chẩn đoán</label>
            <textarea value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Đơn thuốc</label>
            <textarea value={form.prescription} onChange={e => setForm({ ...form, prescription: e.target.value })} rows={3} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
            <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          <div className="flex justify-end gap-2 pt-2">
            <button onClick={() => setModal(false)} className="px-4 py-2.5 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">Hủy</button>
            <button onClick={handleSave} disabled={saving || !form.patient_name}
              className="px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">
              {saving ? 'Đang lưu...' : 'Tạo hồ sơ'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
