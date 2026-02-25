'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/home/Header';
import Footer from '@/components/home/Footer';
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, CreditCard, Package, Tag, CheckCircle, MapPin, Phone, User, FileText } from 'lucide-react';

interface CartItem {
  id: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  image?: string;
  category_name: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://hoanganh.best';
function formatPrice(n: number) {
  return new Intl.NumberFormat('vi-VN').format(n) + 'đ';
}

function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem('ha_cart') || '[]'); } catch { return []; }
}
function saveCart(items: CartItem[]) {
  localStorage.setItem('ha_cart', JSON.stringify(items));
  window.dispatchEvent(new Event('cart-updated'));
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [voucher, setVoucher] = useState('');
  const [discount, setDiscount] = useState(0);
  const [voucherMsg, setVoucherMsg] = useState('');
  const [voucherOk, setVoucherOk] = useState(false);
  const [checkingVoucher, setCheckingVoucher] = useState(false);
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [ordering, setOrdering] = useState(false);
  const [orderInfo, setOrderInfo] = useState({ name: '', phone: '', address: '', note: '' });
  const [orderId, setOrderId] = useState('');

  useEffect(() => {
    setItems(getCart());
    setMounted(true);
    // Pre-fill from customer info
    try {
      const cu = JSON.parse(localStorage.getItem('customer_user') || '{}');
      if (cu.full_name) setOrderInfo(prev => ({ ...prev, name: cu.full_name, phone: cu.phone || '' }));
    } catch {}
  }, []);

  const updateQty = (id: string, delta: number) => {
    const updated = items.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i);
    setItems(updated);
    saveCart(updated);
  };

  const remove = (id: string) => {
    const updated = items.filter(i => i.id !== id);
    setItems(updated);
    saveCart(updated);
  };

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalItems = items.reduce((s, i) => s + i.quantity, 0);
  const shipping = total >= 300000 ? 0 : 30000;
  const grandTotal = total - discount + shipping;

  const applyVoucher = async () => {
    if (!voucher.trim()) return;
    setCheckingVoucher(true);
    setVoucherMsg('');
    try {
      const res = await fetch(`${API_URL}/api/public/voucher/check?code=${voucher}&total=${total}`);
      const data = await res.json();
      if (data.success && data.data) {
        const v = data.data;
        let disc = 0;
        if (v.type === 'percent') {
          disc = Math.round(total * v.value / 100);
          if (v.max_discount && disc > v.max_discount) disc = v.max_discount;
        } else {
          disc = v.value;
        }
        setDiscount(disc);
        setVoucherOk(true);
        setVoucherMsg(`Giảm ${formatPrice(disc)}`);
      } else {
        setDiscount(0);
        setVoucherOk(false);
        setVoucherMsg(data.error || 'Mã không hợp lệ');
      }
    } catch {
      setDiscount(0);
      setVoucherOk(false);
      setVoucherMsg('Không thể kiểm tra mã');
    }
    setCheckingVoucher(false);
  };

  const handleCheckout = async () => {
    if (!orderInfo.name || !orderInfo.phone || !orderInfo.address) return;
    setOrdering(true);
    try {
      const token = localStorage.getItem('customer_token');
      const res = await fetch(`${API_URL}/api/public/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          items: items.map(i => ({ product_id: i.id, name: i.name, unit: i.unit, price: i.price, quantity: i.quantity })),
          customer_name: orderInfo.name,
          customer_phone: orderInfo.phone,
          shipping_address: orderInfo.address,
          note: orderInfo.note,
          voucher_code: voucherOk ? voucher : '',
          discount,
          shipping_fee: shipping,
          total: grandTotal,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setOrderId(data.data?.id || '');
        saveCart([]);
        setItems([]);
        setStep('success');
      }
    } catch {}
    setOrdering(false);
  };

  if (!mounted) return null;

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-[#f8f9fb] flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="text-center max-w-md">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Đặt hàng thành công!</h2>
            <p className="text-gray-500 mb-1">Cảm ơn bạn đã mua hàng tại Nhà Thuốc Hoàng Anh.</p>
            {orderId && <p className="text-sm text-gray-400 mb-4">Mã đơn hàng: <span className="font-mono font-bold text-gray-700">{orderId.slice(-8).toUpperCase()}</span></p>}
            <p className="text-sm text-gray-500 mb-6">Chúng tôi sẽ liên hệ qua số điện thoại để xác nhận đơn hàng.</p>
            <Link href="/" className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#1a56db] text-white text-sm font-semibold rounded-lg hover:bg-[#1648c0]">
              <ArrowLeft className="w-4 h-4" /> Tiếp tục mua sắm
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fb] flex flex-col">
      <Header />
      <main className="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-gray-800 mb-2">Giỏ hàng trống</h2>
            <p className="text-sm text-gray-400 mb-6">Bạn chưa có sản phẩm nào trong giỏ hàng</p>
            <Link href="/" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1a56db] text-white text-sm font-semibold rounded-lg hover:bg-[#1648c0]">
              <ArrowLeft className="w-4 h-4" /> Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Cart items */}
            <div className="lg:col-span-2 space-y-2.5">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-[#1a56db]" /> Giỏ hàng ({totalItems} sản phẩm)
              </h2>
              {items.map((item) => (
                <div key={item.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-contain" /> : <span className="text-sm font-bold text-blue-300">{item.name.slice(0, 2).toUpperCase()}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{item.category_name} | {item.unit}</p>
                    <p className="text-sm font-bold text-[#1a56db] mt-1">{formatPrice(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#1a56db] hover:text-[#1a56db]">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-gray-800">{item.quantity}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded-md border border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#1a56db] hover:text-[#1a56db]">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <p className="text-sm font-bold text-gray-900">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                  <button onClick={() => remove(item.id)} className="p-1.5 text-gray-300 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}

              {/* Checkout form */}
              {step === 'checkout' && (
                <div className="bg-white rounded-xl border border-gray-100 p-5 space-y-4 mt-4">
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2"><MapPin className="w-4 h-4 text-[#1a56db]" /> Thông tin giao hàng</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Họ tên *</label>
                      <div className="flex items-center border border-gray-200 rounded-lg px-3">
                        <User className="w-4 h-4 text-gray-400" />
                        <input value={orderInfo.name} onChange={e => setOrderInfo({ ...orderInfo, name: e.target.value })}
                          className="flex-1 py-2.5 px-2 text-sm outline-none" placeholder="Nguyễn Văn A" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Số điện thoại *</label>
                      <div className="flex items-center border border-gray-200 rounded-lg px-3">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <input value={orderInfo.phone} onChange={e => setOrderInfo({ ...orderInfo, phone: e.target.value })}
                          className="flex-1 py-2.5 px-2 text-sm outline-none" placeholder="0901234567" />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Địa chỉ giao hàng *</label>
                    <div className="flex items-center border border-gray-200 rounded-lg px-3">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <input value={orderInfo.address} onChange={e => setOrderInfo({ ...orderInfo, address: e.target.value })}
                        className="flex-1 py-2.5 px-2 text-sm outline-none" placeholder="Số nhà, đường, phường, quận, thành phố" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Ghi chú</label>
                    <div className="flex items-start border border-gray-200 rounded-lg px-3">
                      <FileText className="w-4 h-4 text-gray-400 mt-2.5" />
                      <textarea value={orderInfo.note} onChange={e => setOrderInfo({ ...orderInfo, note: e.target.value })} rows={2}
                        className="flex-1 py-2.5 px-2 text-sm outline-none resize-none" placeholder="Ghi chú cho đơn hàng (không bắt buộc)" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-gray-100 p-5 sticky top-20 space-y-4">
                <h3 className="text-sm font-bold text-gray-900">Tóm tắt đơn hàng</h3>
                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Tạm tính ({totalItems} SP)</span>
                    <span className="font-medium text-gray-800">{formatPrice(total)}</span>
                  </div>

                  {/* Voucher */}
                  <div>
                    <div className="flex gap-1.5">
                      <div className="flex items-center flex-1 border border-gray-200 rounded-lg px-2.5">
                        <Tag className="w-3.5 h-3.5 text-gray-400" />
                        <input value={voucher} onChange={e => { setVoucher(e.target.value.toUpperCase()); setVoucherMsg(''); setVoucherOk(false); setDiscount(0); }}
                          placeholder="Mã giảm giá" className="flex-1 py-2 px-1.5 text-xs outline-none font-mono" />
                      </div>
                      <button onClick={applyVoucher} disabled={checkingVoucher || !voucher.trim()}
                        className="px-3 py-2 bg-[#1a56db] text-white text-xs font-semibold rounded-lg hover:bg-[#1648c0] disabled:opacity-50 whitespace-nowrap">
                        {checkingVoucher ? '...' : 'Áp dụng'}
                      </button>
                    </div>
                    {voucherMsg && <p className={`text-xs mt-1 ${voucherOk ? 'text-green-600' : 'text-red-500'}`}>{voucherMsg}</p>}
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Giảm giá</span>
                      <span className="font-medium">-{formatPrice(discount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-gray-500">Phí vận chuyển</span>
                    <span className="font-medium text-green-600">{shipping === 0 ? 'Miễn phí' : formatPrice(shipping)}</span>
                  </div>
                  {total < 300000 && (
                    <p className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg">
                      Mua thêm {formatPrice(300000 - total)} để miễn phí vận chuyển
                    </p>
                  )}
                  <hr className="border-gray-100" />
                  <div className="flex justify-between text-base">
                    <span className="font-bold text-gray-900">Tổng cộng</span>
                    <span className="font-bold text-[#1a56db]">{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <button onClick={() => setStep('checkout')}
                    className="w-full py-3 bg-[#1a56db] text-white text-sm font-semibold rounded-lg hover:bg-[#1648c0] flex items-center justify-center gap-2">
                    <CreditCard className="w-4 h-4" /> Tiến hành thanh toán
                  </button>
                ) : (
                  <div className="space-y-2">
                    <button onClick={handleCheckout} disabled={ordering || !orderInfo.name || !orderInfo.phone || !orderInfo.address}
                      className="w-full py-3 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2">
                      {ordering ? 'Đang đặt hàng...' : <><CheckCircle className="w-4 h-4" /> Xác nhận đặt hàng</>}
                    </button>
                    <button onClick={() => setStep('cart')} className="w-full py-2 text-sm text-gray-500 hover:text-gray-700">
                      Quay lại giỏ hàng
                    </button>
                  </div>
                )}

                <Link href="/" className="block text-center text-[13px] text-gray-500 hover:text-[#1a56db]">
                  Tiếp tục mua sắm
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
