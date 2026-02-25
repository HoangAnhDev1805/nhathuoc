'use client';

import { useEffect, useState } from 'react';
import { Heart, Users, FileText, Clock, Activity } from 'lucide-react';
import { medicalAPI } from '@/services/api';

export default function MedicalDashboardPage() {
  const [stats, setStats] = useState({ records: 0, waiting: 0, inProgress: 0, done: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    medicalAPI.records('limit=1').then(res => {
      setStats(prev => ({ ...prev, records: res.data?.total || 0 }));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const cards = [
    { label: 'Tổng hồ sơ', value: stats.records, icon: FileText, color: 'bg-blue-500' },
    { label: 'Đang chờ', value: stats.waiting, icon: Clock, color: 'bg-yellow-500' },
    { label: 'Đang khám', value: stats.inProgress, icon: Activity, color: 'bg-green-500' },
    { label: 'Hoàn thành hôm nay', value: stats.done, icon: Heart, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-gray-800">Y tế</h1><p className="text-sm text-gray-500">Tổng quan phòng khám</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`w-10 h-10 ${c.color} rounded-lg flex items-center justify-center mb-3`}>
              <c.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{loading ? '...' : c.value}</p>
            <p className="text-sm text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-800 mb-3">Hướng dẫn</h3>
        <p className="text-sm text-gray-600">Sử dụng mục <strong>Hồ sơ khám</strong> trong menu bên trái để quản lý hồ sơ bệnh nhân, tạo mới phiếu khám và theo dõi lịch sử khám bệnh.</p>
      </div>
    </div>
  );
}
