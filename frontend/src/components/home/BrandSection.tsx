'use client';

const brands = [
  { name: 'La Roche-Posay', tag: 'Dược mỹ phẩm', color: 'bg-blue-50 text-blue-600' },
  { name: 'Omron', tag: 'Thiết bị y tế', color: 'bg-slate-50 text-slate-600' },
  { name: 'Bioderma', tag: 'Dược mỹ phẩm', color: 'bg-cyan-50 text-cyan-600' },
  { name: 'DHG Pharma', tag: 'Dược phẩm', color: 'bg-green-50 text-green-600' },
  { name: 'CeraVe', tag: 'Dược mỹ phẩm', color: 'bg-sky-50 text-sky-600' },
  { name: 'Kirkland', tag: 'TPCN Mỹ', color: 'bg-red-50 text-red-600' },
  { name: 'JpanWell', tag: 'TPCN Nhật', color: 'bg-rose-50 text-rose-600' },
  { name: 'Abbott', tag: 'Dinh dưỡng', color: 'bg-indigo-50 text-indigo-600' },
];

export default function BrandSection() {
  return (
    <section>
      <h2 className="text-[15px] sm:text-lg font-bold text-gray-900 mb-4">Thương hiệu nổi bật</h2>
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
        {brands.map((b, i) => (
          <button key={i} className="flex flex-col items-center gap-2 py-4 px-2 bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all group">
            <div className={`w-11 h-11 rounded-full flex items-center justify-center text-[11px] font-extrabold ${b.color}`}>
              {b.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="text-center">
              <p className="text-[11px] font-semibold text-gray-800 leading-tight">{b.name}</p>
              <p className="text-[9px] text-gray-400 mt-0.5">{b.tag}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
