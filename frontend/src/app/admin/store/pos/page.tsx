'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, QrCode, User } from 'lucide-react';
import { productsAPI, ordersAPI, customersAPI } from '@/services/api';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

interface CartItem { id: string; name: string; sku: string; unit: string; price: number; quantity: number; }

export default function POSPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [customer, setCustomer] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discount, setDiscount] = useState(0);
  const [payMethod, setPayMethod] = useState('cash');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    productsAPI.list('limit=100').then(res => setProducts(res.data?.data || [])).catch(() => {});
  }, []);

  const filtered = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (p: any) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === p.id);
      if (existing) return prev.map(c => c.id === p.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { id: p.id, name: p.name, sku: p.sku, unit: p.unit || 'Hộp', price: p.retail_price, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(c => c.id === id ? { ...c, quantity: Math.max(1, c.quantity + delta) } : c));
  };
  const removeItem = (id: string) => setCart(prev => prev.filter(c => c.id !== id));

  const subTotal = cart.reduce((s, c) => s + c.price * c.quantity, 0);
  const total = subTotal - discount;
  const totalItems = cart.reduce((s, c) => s + c.quantity, 0);

  const handleSubmit = async () => {
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      await ordersAPI.create({
        type: 'pos',
        source: 'pos',
        customer_name: customer || 'Khách lẻ',
        customer_phone: customerPhone,
        items: cart.map(c => ({ product_id: c.id, product_name: c.name, product_sku: c.sku, quantity: c.quantity, unit_price: c.price, unit: c.unit, discount: 0, total: c.price * c.quantity })),
        sub_total: subTotal,
        discount_amount: discount,
        total_amount: total,
        payment_method: payMethod,
        payment_status: 'paid',
        status: 'delivered',
        note,
      });
      setSuccessMsg('Tạo đơn thành công!'); setTimeout(() => setSuccessMsg(''), 3000);
      setCart([]); setCustomer(''); setCustomerPhone(''); setDiscount(0); setNote('');
    } catch (e: any) { /* silent */ }
    setSubmitting(false);
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-80px)]">
      {/* Left: Product list */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="mb-3">
          <h1 className="text-xl font-bold text-gray-800">POS - Tạo đơn bán hàng</h1>
        </div>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input ref={searchRef} value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm sản phẩm theo tên, SKU..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none" autoFocus />
        </div>
        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 content-start">
          {filtered.slice(0, 40).map(p => (
            <button key={p.id} onClick={() => addToCart(p)}
              className="bg-white border border-gray-100 rounded-lg p-3 text-left hover:border-blue-300 hover:shadow-sm transition-all group">
              <p className="text-xs text-gray-400 font-mono">{p.sku}</p>
              <p className="text-sm font-medium text-gray-800 line-clamp-2 mt-0.5 min-h-[2.25rem]">{p.name}</p>
              <p className="text-sm font-bold text-blue-600 mt-1">{fmt(p.retail_price)}</p>
              <p className="text-[10px] text-gray-400">{p.unit || 'Hộp'}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-96 bg-white border border-gray-100 rounded-xl flex flex-col">
        <div className="px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-blue-600" />
            <span className="font-bold text-gray-800">Giỏ hàng ({totalItems})</span>
          </div>
        </div>

        {/* Customer */}
        <div className="px-4 py-2 border-b border-gray-50 space-y-2">
          <div className="flex gap-2">
            <input value={customer} onChange={e => setCustomer(e.target.value)} placeholder="Tên khách hàng"
              className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded-md text-xs focus:border-blue-500 outline-none" />
            <input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="SĐT"
              className="w-28 px-2.5 py-1.5 border border-gray-200 rounded-md text-xs focus:border-blue-500 outline-none" />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-4 py-2 space-y-1.5">
          {cart.length === 0 ? (
            <div className="text-center text-gray-400 text-sm py-8">Chưa có sản phẩm</div>
          ) : cart.map(item => (
            <div key={item.id} className="flex items-center gap-2 py-2 border-b border-gray-50">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">{item.name}</p>
                <p className="text-xs text-blue-600 font-medium">{fmt(item.price)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => updateQty(item.id, -1)} className="w-6 h-6 rounded border border-gray-200 flex items-center justify-center text-gray-500 hover:border-blue-400 text-xs"><Minus className="w-3 h-3" /></button>
                <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
                <button onClick={() => updateQty(item.id, 1)} className="w-6 h-6 rounded border border-gray-200 flex items-center justify-center text-gray-500 hover:border-blue-400 text-xs"><Plus className="w-3 h-3" /></button>
              </div>
              <span className="text-xs font-bold text-gray-800 w-20 text-right">{fmt(item.price * item.quantity)}</span>
              <button onClick={() => removeItem(item.id)} className="p-1 text-gray-300 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-4 py-3 space-y-2">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Tạm tính</span><span className="font-medium">{fmt(subTotal)}</span></div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Giảm giá</span>
            <input type="number" value={discount} onChange={e => setDiscount(Number(e.target.value))}
              className="w-28 px-2 py-1 border border-gray-200 rounded text-right text-xs focus:border-blue-500 outline-none" />
          </div>
          <div className="flex justify-between text-base font-bold border-t border-gray-100 pt-2"><span>Tổng cộng</span><span className="text-blue-600">{fmt(total)}</span></div>

          <div className="flex gap-1.5">
            {[{ k: 'cash', icon: Banknote, label: 'Tiền mặt' }, { k: 'card', icon: CreditCard, label: 'Thẻ' }, { k: 'transfer', icon: QrCode, label: 'CK' }].map(m => (
              <button key={m.k} onClick={() => setPayMethod(m.k)}
                className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium border transition-colors
                  ${payMethod === m.k ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                <m.icon className="w-3.5 h-3.5" /> {m.label}
              </button>
            ))}
          </div>

          <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Ghi chú..." rows={2}
            className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs focus:border-blue-500 outline-none resize-none" />

          {successMsg && <div className="text-center text-sm font-medium text-green-600 bg-green-50 rounded-lg py-2">{successMsg}</div>}
          <button onClick={handleSubmit} disabled={submitting || cart.length === 0}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm">
            {submitting ? 'Đang xử lý...' : `Thanh toán ${fmt(total)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
