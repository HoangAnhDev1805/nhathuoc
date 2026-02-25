'use client';

import { ShieldCheck, Truck, RotateCcw, HeadphonesIcon } from 'lucide-react';

const items = [
  { icon: ShieldCheck, text: 'Thuốc chính hãng 100%' },
  { icon: Truck, text: 'Giao hàng toàn quốc' },
  { icon: RotateCcw, text: 'Đổi trả trong 30 ngày' },
  { icon: HeadphonesIcon, text: 'Tư vấn miễn phí 24/7' },
];

export default function InfoBanner() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-3 bg-white rounded-xl border border-gray-100 px-4 py-3">
          <item.icon className="w-5 h-5 text-[#1a56db] flex-shrink-0" />
          <span className="text-xs sm:text-sm font-medium text-gray-700">{item.text}</span>
        </div>
      ))}
    </div>
  );
}
