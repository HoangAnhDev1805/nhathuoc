'use client';

import React, { useState, useCallback } from 'react';
import DataGrid from '@/components/admin/DataGrid';
import Modal from '@/components/admin/Modal';
import ConfirmModal from '@/components/admin/ConfirmModal';
import { employeesAPI } from '@/services/api';
import { Eye, Pencil, Trash2 } from 'lucide-react';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

export default function PayrollPage() {
  const [rk, setRk] = useState(0);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [viewItem, setViewItem] = useState<any>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [editForm, setEditForm] = useState({ base_salary: 0, allowance: 0, bonus: 0, deduction: 0, work_days: 22 });
  const [deleteItem, setDeleteItem] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const calcPayroll = (emp: any) => {
    const base = emp.base_salary || 8000000;
    const allow = emp.allowance || 1500000;
    const bonus = emp.bonus || 0;
    const deduct = emp.deduction || 0;
    const insurance = Math.round(base * 0.105);
    const tax = Math.round(Math.max(0, (base + allow - 11000000)) * 0.05);
    const net = base + allow + bonus - deduct - insurance - tax;
    return { ...emp, base_salary: base, allowance: allow, bonus, deduction: deduct, insurance, tax, net_salary: net, work_days: emp.work_days || 22, payroll_status: emp.payroll_status || 'pending' };
  };

  const fetchData = useCallback(async ({ page, limit, search }: any) => {
    const res = await employeesAPI.list(`page=${page}&limit=${limit}${search ? '&search=' + search : ''}`);
    const employees = res.data?.data || [];
    return { data: employees.map(calcPayroll), total: res.data?.total || 0 };
  }, [rk, month, year]);

  const handleSaveEdit = async () => {
    if (!editItem) return;
    setSaving(true);
    try {
      await employeesAPI.update(editItem.id, {
        base_salary: editForm.base_salary, allowance: editForm.allowance,
        bonus: editForm.bonus, deduction: editForm.deduction, work_days: editForm.work_days,
      });
      setEditItem(null);
      setRk(k => k + 1);
    } catch {} finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await employeesAPI.delete(deleteItem.id);
      setDeleteItem(null);
      setRk(k => k + 1);
    } catch {}
  };

  const columns = [
    { field: 'employee_code', headerName: 'Mã NV', width: 100 },
    { field: 'full_name', headerName: 'Họ tên', flex: 1, minWidth: 160 },
    { field: 'department', headerName: 'Phòng ban', width: 120 },
    { field: 'position', headerName: 'Chức vụ', width: 120 },
    { field: 'work_days', headerName: 'Ngày công', width: 85, type: 'numericColumn' as const },
    { field: 'base_salary', headerName: 'Lương CB', width: 125, type: 'numericColumn' as const, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'allowance', headerName: 'Phụ cấp', width: 110, type: 'numericColumn' as const, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'bonus', headerName: 'Thưởng', width: 100, type: 'numericColumn' as const, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'insurance', headerName: 'BHXH', width: 100, type: 'numericColumn' as const, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'tax', headerName: 'Thuế', width: 100, type: 'numericColumn' as const, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'net_salary', headerName: 'Thực lãnh', width: 130, type: 'numericColumn' as const,
      cellStyle: { fontWeight: 700, color: '#1a56db' }, valueFormatter: (p: any) => fmt(p.value || 0) },
    { field: 'payroll_status', headerName: 'T.Thái', width: 95,
      cellRenderer: (p: any) => {
        const map: Record<string, { label: string; cls: string }> = { pending: { label: 'Chờ duyệt', cls: 'text-yellow-700 bg-yellow-50' }, approved: { label: 'Đã duyệt', cls: 'text-blue-700 bg-blue-50' }, paid: { label: 'Đã trả', cls: 'text-green-700 bg-green-50' } };
        const s = map[p.value] || { label: p.value || '', cls: 'bg-gray-50' };
        return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>;
      }
    },
    { field: 'actions', headerName: 'Thao tác', width: 120, sortable: false, filter: false,
      cellRenderer: (p: any) => (
        <div className="flex items-center gap-1 h-full">
          <button onClick={() => setViewItem(p.data)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Xem"><Eye className="w-4 h-4" /></button>
          <button onClick={() => { setEditItem(p.data); setEditForm({ base_salary: p.data.base_salary, allowance: p.data.allowance, bonus: p.data.bonus, deduction: p.data.deduction, work_days: p.data.work_days }); }} className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded" title="Sửa"><Pencil className="w-4 h-4" /></button>
          <button onClick={() => setDeleteItem(p.data)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Xóa"><Trash2 className="w-4 h-4" /></button>
        </div>
      )
    },
  ];

  return (
    <>
      <DataGrid key={rk} title="Bảng lương" subtitle={`Tháng ${month}/${year}`} columnDefs={columns} fetchData={fetchData}
        searchPlaceholder="Tìm mã NV, họ tên..."
        extraFilters={
          <div className="flex items-center gap-2">
            <select value={month} onChange={e => { setMonth(Number(e.target.value)); setRk(k => k + 1); }}
              className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none">
              {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>Tháng {i + 1}</option>)}
            </select>
            <select value={year} onChange={e => { setYear(Number(e.target.value)); setRk(k => k + 1); }}
              className="px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none">
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        }
      />

      {/* Modal xem chi tiết */}
      <Modal open={!!viewItem} onClose={() => setViewItem(null)} title={`Chi tiết lương - ${viewItem?.full_name || ''}`} size="lg">
        {viewItem && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-xs text-gray-500">Mã NV</span><p className="font-medium">{viewItem.employee_code}</p></div>
              <div><span className="text-xs text-gray-500">Họ tên</span><p className="font-medium">{viewItem.full_name}</p></div>
              <div><span className="text-xs text-gray-500">Phòng ban</span><p>{viewItem.department}</p></div>
              <div><span className="text-xs text-gray-500">Chức vụ</span><p>{viewItem.position}</p></div>
              <div><span className="text-xs text-gray-500">Ngày công</span><p>{viewItem.work_days}</p></div>
              <div><span className="text-xs text-gray-500">Lương cơ bản</span><p className="font-medium">{fmt(viewItem.base_salary)}</p></div>
              <div><span className="text-xs text-gray-500">Phụ cấp</span><p>{fmt(viewItem.allowance)}</p></div>
              <div><span className="text-xs text-gray-500">Thưởng</span><p className="text-green-600">{fmt(viewItem.bonus)}</p></div>
              <div><span className="text-xs text-gray-500">Khấu trừ</span><p className="text-red-600">{fmt(viewItem.deduction)}</p></div>
              <div><span className="text-xs text-gray-500">BHXH (10.5%)</span><p>{fmt(viewItem.insurance)}</p></div>
              <div><span className="text-xs text-gray-500">Thuế TNCN</span><p>{fmt(viewItem.tax)}</p></div>
              <div><span className="text-xs text-gray-500">Thực lãnh</span><p className="text-xl font-bold text-[#1a56db]">{fmt(viewItem.net_salary)}</p></div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal sửa */}
      <Modal open={!!editItem} onClose={() => setEditItem(null)} title={`Sửa lương - ${editItem?.full_name || ''}`}>
        {editItem && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Lương cơ bản</label>
                <input type="number" value={editForm.base_salary} onChange={e => setEditForm({ ...editForm, base_salary: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Phụ cấp</label>
                <input type="number" value={editForm.allowance} onChange={e => setEditForm({ ...editForm, allowance: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Thưởng</label>
                <input type="number" value={editForm.bonus} onChange={e => setEditForm({ ...editForm, bonus: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Khấu trừ</label>
                <input type="number" value={editForm.deduction} onChange={e => setEditForm({ ...editForm, deduction: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Ngày công</label>
                <input type="number" value={editForm.work_days} onChange={e => setEditForm({ ...editForm, work_days: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditItem(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Hủy</button>
              <button onClick={handleSaveEdit} disabled={saving} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Xác nhận xóa */}
      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)} onConfirm={handleDelete}
        title="Xóa nhân viên" message={`Bạn có chắc muốn xóa nhân viên "${deleteItem?.full_name}" khỏi bảng lương?`} />
    </>
  );
}
