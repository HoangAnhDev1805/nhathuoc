'use client';

import { useState, useEffect } from 'react';
import { publicAPI } from '@/services/api';
import { Pill, Heart, Sparkles, Shield, Baby, Stethoscope, Eye, Brain } from 'lucide-react';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  slug?: string;
  icon?: string;
  parent_id?: string | null;
  description?: string;
}

const iconMap: Record<string, any> = {
  pill: Pill, heart: Heart, sparkles: Sparkles, shield: Shield,
  baby: Baby, stethoscope: Stethoscope, eye: Eye, brain: Brain,
};
const defaultIcons = [Pill, Heart, Shield, Sparkles, Stethoscope, Eye, Baby, Brain];
const bgColors = ['bg-blue-50', 'bg-green-50', 'bg-purple-50', 'bg-amber-50', 'bg-rose-50', 'bg-cyan-50', 'bg-indigo-50', 'bg-teal-50'];
const iconColors = ['text-blue-500', 'text-green-500', 'text-purple-500', 'text-amber-500', 'text-rose-500', 'text-cyan-500', 'text-indigo-500', 'text-teal-500'];

export default function CategoryGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicAPI.categories()
      .then((res: any) => {
        const all: Category[] = res.data || [];
        const parents = all.filter(c => !c.parent_id);
        setCategories(parents);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section>
        <h2 className="text-[15px] sm:text-lg font-bold text-gray-900 mb-4">Danh mục sản phẩm</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 p-3 animate-pulse">
              <div className="w-10 h-10 bg-gray-100 rounded-lg mx-auto mb-2" />
              <div className="h-2.5 bg-gray-100 rounded w-2/3 mx-auto" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section>
      <h2 className="text-[15px] sm:text-lg font-bold text-gray-900 mb-4">Danh mục sản phẩm</h2>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {categories.map((cat, i) => {
          const Icon = (cat.icon && iconMap[cat.icon]) || defaultIcons[i % defaultIcons.length];
          return (
            <Link key={cat.id} href={`/danh-muc/${cat.id}`} className="flex flex-col items-center gap-2 py-4 px-2 bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all group">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bgColors[i % bgColors.length]} group-hover:scale-110 transition-transform`}>
                <Icon className={`w-5 h-5 ${iconColors[i % iconColors.length]}`} />
              </div>
              <span className="text-[11px] font-medium text-gray-700 text-center leading-tight">{cat.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
