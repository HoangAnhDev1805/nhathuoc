'use client';

import { Pill, Stethoscope, ClipboardList, MapPin, Syringe, Search } from 'lucide-react';

const actions = [
  { icon: Pill, label: 'Cần mua thuốc' },
  { icon: Stethoscope, label: 'Tư vấn Dược sĩ' },
  { icon: ClipboardList, label: 'Đơn của tôi' },
  { icon: MapPin, label: 'Tìm nhà thuốc' },
  { icon: Syringe, label: 'Tiêm Vắc xin' },
  { icon: Search, label: 'Tra cứu thuốc' },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
      {actions.map((a, i) => (
        <button key={i} className="flex flex-col items-center gap-2 py-4 px-2 bg-white rounded-xl border border-gray-100 hover:border-[#1a56db]/20 hover:shadow-sm transition-all group">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center group-hover:bg-[#1a56db]/10 transition-colors">
            <a.icon className="w-5 h-5 text-[#1a56db]" />
          </div>
          <span className="text-xs font-medium text-gray-700 text-center leading-tight">{a.label}</span>
        </button>
      ))}
    </div>
  );
}
