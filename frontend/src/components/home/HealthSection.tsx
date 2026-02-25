'use client';

import { Heart, Brain, Activity, Baby, UserCheck, Stethoscope } from 'lucide-react';

const topics = [
  {
    title: 'Bệnh theo mùa',
    items: ['Cúm mùa', 'Sốt xuất huyết', 'Viêm phổi', 'Tay chân miệng'],
    icon: Activity,
  },
  {
    title: 'Sức khỏe gia đình',
    items: ['Tăng đề kháng', 'Bổ sung vitamin', 'Kiểm soát huyết áp', 'Sức khỏe tiêu hóa'],
    icon: Heart,
  },
  {
    title: 'Mẹ và bé',
    items: ['Dinh dưỡng bà bầu', 'Sữa cho trẻ nhỏ', 'Vắc xin trẻ em', 'Chăm sóc sau sinh'],
    icon: Baby,
  },
  {
    title: 'Người cao tuổi',
    items: ['Xương khớp', 'Tim mạch', 'Trí nhớ', 'Mắt và thị lực'],
    icon: UserCheck,
  },
];

export default function HealthSection() {
  return (
    <section>
      <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-4">Góc sức khỏe</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {topics.map((t, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-sm hover:border-gray-200 transition-all">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <t.icon className="w-4 h-4 text-[#1a56db]" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">{t.title}</h3>
            </div>
            <ul className="space-y-1.5">
              {t.items.map((item, j) => (
                <li key={j}>
                  <a href="#" className="text-sm text-gray-500 hover:text-[#1a56db] transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
