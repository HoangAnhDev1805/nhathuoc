'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const slides = [
  {
    title: 'Vitamin & Thực phẩm chức năng',
    subtitle: 'Tăng cường đề kháng, bổ sung dinh dưỡng cho cả gia đình. Giảm đến 40% các sản phẩm chọn lọc.',
    cta: 'Xem ưu đãi',
    image: '/images/slides/slide1.jpg',
    overlay: 'from-[#15803d]/80 to-[#22c55e]/40',
  },
  {
    title: 'Thuốc chính hãng 100%',
    subtitle: 'Đa dạng thuốc kê đơn và không kê đơn. Đảm bảo nguồn gốc rõ ràng, chất lượng kiểm định.',
    cta: 'Mua ngay',
    image: '/images/slides/slide2.jpg',
    overlay: 'from-[#1e3a8a]/80 to-[#1a56db]/40',
  },
  {
    title: 'Thiết bị y tế gia đình',
    subtitle: 'Máy đo huyết áp, nhiệt kế, máy xông khí dung Omron, Beurer. Giá tốt nhất thị trường.',
    cta: 'Khám phá',
    image: '/images/slides/slide3.jpg',
    overlay: 'from-[#4c1d95]/80 to-[#7c3aed]/40',
  },
  {
    title: 'Dược mỹ phẩm chính hãng',
    subtitle: 'La Roche-Posay, CeraVe, Bioderma, Klairs. Chăm sóc da an toàn, hiệu quả từ dược phẩm.',
    cta: 'Tìm hiểu',
    image: '/images/slides/slide4.jpg',
    overlay: 'from-[#164e63]/80 to-[#0891b2]/40',
  },
];

export default function HeroBanner() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx(p => (p + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, []);

  const s = slides[idx];

  return (
    <div className="relative rounded-2xl overflow-hidden min-h-[200px] sm:min-h-[280px] md:min-h-[320px]">
      {slides.map((slide, i) => (
        <img key={i} src={slide.image} alt={slide.title}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === idx ? 'opacity-100' : 'opacity-0'}`} />
      ))}
      <div className={`absolute inset-0 bg-gradient-to-r ${s.overlay} transition-all duration-700`} />
      <div className="relative z-10 px-6 sm:px-10 md:px-14 py-10 sm:py-14 md:py-16">
        <div className="max-w-lg">
          <h2 className="text-xl sm:text-2xl md:text-[32px] font-bold text-white mb-3 leading-tight drop-shadow-md">{s.title}</h2>
          <p className="text-white/90 text-sm sm:text-[15px] mb-6 leading-relaxed max-w-md drop-shadow-sm">{s.subtitle}</p>
          <button className="px-6 py-2.5 bg-white text-gray-900 text-sm font-semibold rounded-lg hover:shadow-lg hover:scale-[1.02] transition-all">
            {s.cta}
          </button>
        </div>
      </div>

      <button onClick={() => setIdx(p => (p - 1 + slides.length) % slides.length)}
        className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-black/20 hover:bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors">
        <ChevronLeft className="w-4 h-4 text-white" />
      </button>
      <button onClick={() => setIdx(p => (p + 1) % slides.length)}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 bg-black/20 hover:bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center transition-colors">
        <ChevronRight className="w-4 h-4 text-white" />
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
        {slides.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)}
            className={`rounded-full transition-all duration-300 ${i === idx ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/60'}`} />
        ))}
      </div>
    </div>
  );
}
