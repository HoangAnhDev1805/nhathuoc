'use client';

const promos = [
  { title: 'Miễn phí vận chuyển', desc: 'Đơn hàng từ 300.000đ', image: '/images/banners/promo1.jpg', overlay: 'from-[#1a56db]/85 to-[#3b82f6]/60' },
  { title: 'Ưu đãi thành viên', desc: 'Tích điểm đổi quà hấp dẫn', image: '/images/banners/promo2.jpg', overlay: 'from-[#059669]/85 to-[#34d399]/60' },
  { title: 'Tư vấn miễn phí', desc: 'Dược sĩ trực tuyến 24/7', image: '/images/banners/promo3.jpg', overlay: 'from-[#7c3aed]/85 to-[#a78bfa]/60' },
];

export default function PromoBanners() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      {promos.map((p, i) => (
        <div key={i} className="relative rounded-xl overflow-hidden cursor-pointer hover:shadow-md transition-all min-h-[80px]">
          <img src={p.image} alt={p.title} className="absolute inset-0 w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-r ${p.overlay}`} />
          <div className="relative z-10 px-5 py-4">
            <p className="text-white font-bold text-sm drop-shadow-sm">{p.title}</p>
            <p className="text-white/85 text-xs mt-0.5 drop-shadow-sm">{p.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
