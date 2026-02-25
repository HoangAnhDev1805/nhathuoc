import Header from '@/components/home/Header';
import HeroBanner from '@/components/home/HeroBanner';
import QuickActions from '@/components/home/QuickActions';
import InfoBanner from '@/components/home/InfoBanner';
import FlashSale from '@/components/home/FlashSale';
import ProductGrid from '@/components/home/ProductGrid';
import CategoryGrid from '@/components/home/CategoryGrid';
import PromoBanners from '@/components/home/PromoBanners';
import BrandSection from '@/components/home/BrandSection';
import HealthArticles from '@/components/home/HealthArticles';
import HealthSection from '@/components/home/HealthSection';
import Footer from '@/components/home/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-5 space-y-6">
        <HeroBanner />
        <QuickActions />
        <InfoBanner />
        <FlashSale />
        <CategoryGrid />
        <ProductGrid title="Sản phẩm nổi bật" limit={12} />
        <PromoBanners />
        <ProductGrid title="Sản phẩm bán chạy" limit={6} showViewAll={false} />
        <BrandSection />
        <HealthArticles />
        <HealthSection />
      </main>
      <Footer />
    </div>
  );
}
