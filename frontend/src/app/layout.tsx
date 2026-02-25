import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  metadataBase: new URL('https://hoanganh.best'),
  title: 'Nhà Thuốc Hoàng Anh - Thuốc chính hãng, giao hàng toàn quốc',
  description: 'Hệ thống nhà thuốc Hoàng Anh - Mua thuốc online chính hãng, thực phẩm chức năng, dược mỹ phẩm, thiết bị y tế. Giao hàng nhanh toàn quốc.',
  keywords: 'nhà thuốc, mua thuốc online, thuốc chính hãng, thực phẩm chức năng, dược mỹ phẩm, thiết bị y tế, nhà thuốc hoàng anh',
  openGraph: {
    title: 'Nhà Thuốc Hoàng Anh - Thuốc chính hãng, giao hàng toàn quốc',
    description: 'Hệ thống nhà thuốc uy tín hàng đầu Việt Nam. Thuốc chính hãng, giá tốt, giao hàng nhanh.',
    type: 'website',
    url: 'https://hoanganh.best',
    siteName: 'Nhà Thuốc Hoàng Anh',
  },
  icons: { icon: '/favicon.svg', apple: '/favicon.svg' },
  robots: 'index, follow',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${inter.className} antialiased`}>
        {children}
      </body>
    </html>
  );
}
