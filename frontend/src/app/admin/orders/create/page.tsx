'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, Plus, Minus, Trash2, ArrowLeft } from 'lucide-react';
import { productsAPI, ordersAPI } from '@/services/api';
import Link from 'next/link';

const fmt = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';

interface OrderItem { product_id: string; product_name: string; product_sku: string; quantity: number; unit_price: number; unit: string; discount: number; total: number; }

export default function CreateOrderPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderType = searchParams.get('type') || 'b2c';
  const isB2B = orderType === 'b2b';

  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<OrderItem[]>([]);
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', customer_email: '', company_name: '', tax_code: '', shipping_address: '', note: '', payment_method: 'transfer' });
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { productsAPI.list('limit=100').then(res => setProducts(res.data?.data || [])).catch(() => {}); }, []);

  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase()));

  const addProduct = (p: any) => {
    setItems(prev => {
      const existing = prev.find(i => i.product_id === p.id);
      if (existing) return prev.map(i => i.product_id === p.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.unit_price } : i);
      return [...prev, { product_id: p.id, product_name: p.name, product_sku: p.sku, quantity: 1, unit_price: isB2B ? (p.cost_price || p.retail_price * 0.8) : p.retail_price, unit: p.unit || 'Hộp', discount: 0, total: isB2B ? (p.cost_price || p.retail_price * 0.8) : p.retail_price }];
    });
  };

  const updateItem = (idx: number, field: string, value: any) => {
    setItems(prev => prev.map((item, i) => {
      if (i !== idx) return item;
      const updated = { ...item, [field]: value };
      updated.total = updated.quantity * updated.unit_price * (1 - updated.discount / 100);
      return updated;
    }));
  };

  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx));

  const subTotal = items.reduce((s, i) => s + i.total, 0);
  const vat = isB2B ? Math.round(subTotal * 0.08) : 0;
  const total = subTotal - discount + vat;

  const handleSubmit = async () => {
    if (items.length === 0 || !form.customer_name) return;
    setSubmitting(true);
    try {
      await ordersAPI.create({
        type: orderType, source: isB2B ? 'b2b' : 'store',
        ...form, items, sub_total: subTotal, discount_amount: discount, vat_amount: vat, total_amount: total,
      });
      router.push(`/admin/orders?type=${orderType}`);
    } catch (e: any) { /* silent */ }
    setSubmitting(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link href={`/admin/orders?type=${orderType}`} className="p-2 rounded-lg hover:bg-gray-100"><ArrowLeft className="w-5 h-5 text-gray-500" /></Link>
        <div><h1 className="text-2xl font-bold text-gray-800">Tạo đơn hàng {isB2B ? 'B2B' : orderType.toUpperCase()}</h1><p className="text-sm text-gray-500">{isB2B ? 'Đơn bán buôn' : 'Đơn bán lẻ'}</p></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Customer info */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
          <h3 className="font-bold text-gray-800 text-sm">Thông tin khách hàng</h3>
          <input value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} placeholder="Tên khách hàng *" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
          <input value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} placeholder="SĐT" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
          <input value={form.customer_email} onChange={e => setForm({ ...form, customer_email: e.target.value })} placeholder="Email" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
          {isB2B && (<>
            <input value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} placeholder="Tên công ty" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
            <input value={form.tax_code} onChange={e => setForm({ ...form, tax_code: e.target.value })} placeholder="Mã số thuế" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
          </>)}
          <input value={form.shipping_address} onChange={e => setForm({ ...form, shipping_address: e.target.value })} placeholder="Địa chỉ giao hàng" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
          <textarea value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="Ghi chú" rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none resize-none" />
          <select value={form.payment_method} onChange={e => setForm({ ...form, payment_method: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none">
            <option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option><option value="card">Thẻ</option><option value="cod">COD</option>
          </select>
        </div>

        {/* Product selection + items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <h3 className="font-bold text-gray-800 text-sm mb-3">Thêm sản phẩm</h3>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm sản phẩm..." className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
            </div>
            {search && (
              <div className="max-h-48 overflow-y-auto border border-gray-100 rounded-lg divide-y divide-gray-50">
                {filtered.slice(0, 10).map(p => (
                  <button key={p.id} onClick={() => { addProduct(p); setSearch(''); }} className="w-full flex items-center justify-between px-3 py-2 hover:bg-blue-50 text-sm">
                    <span><span className="font-medium text-gray-800">{p.name}</span> <span className="text-gray-400 text-xs">({p.sku})</span></span>
                    <span className="text-blue-600 font-medium">{fmt(isB2B ? (p.cost_price || p.retail_price * 0.8) : p.retail_price)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {items.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead><tr className="bg-gray-50">
                  <th className="text-left px-3 py-2 text-xs font-medium text-gray-500">Sản phẩm</th>
                  <th className="text-center px-3 py-2 text-xs font-medium text-gray-500 w-20">SL</th>
                  <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 w-28">Đơn giá</th>
                  <th className="text-center px-3 py-2 text-xs font-medium text-gray-500 w-20">CK%</th>
                  <th className="text-right px-3 py-2 text-xs font-medium text-gray-500 w-28">Thành tiền</th>
                  <th className="w-10"></th>
                </tr></thead>
                <tbody className="divide-y divide-gray-50">
                  {items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-sm">{item.product_name} <span className="text-gray-400 text-xs">({item.product_sku})</span></td>
                      <td className="px-3 py-2"><input type="number" min={1} value={item.quantity} onChange={e => updateItem(idx, 'quantity', Number(e.target.value))} className="w-16 px-2 py-1 border border-gray-200 rounded text-center text-sm" /></td>
                      <td className="px-3 py-2"><input type="number" value={item.unit_price} onChange={e => updateItem(idx, 'unit_price', Number(e.target.value))} className="w-24 px-2 py-1 border border-gray-200 rounded text-right text-sm" /></td>
                      <td className="px-3 py-2"><input type="number" min={0} max={100} value={item.discount} onChange={e => updateItem(idx, 'discount', Number(e.target.value))} className="w-16 px-2 py-1 border border-gray-200 rounded text-center text-sm" /></td>
                      <td className="px-3 py-2 text-right text-sm font-medium">{fmt(item.total)}</td>
                      <td className="px-1"><button onClick={() => removeItem(idx)} className="p-1 text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-gray-100 px-4 py-3 space-y-1.5">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Tạm tính</span><span>{fmt(subTotal)}</span></div>
                <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Giảm giá</span>
                  <input type="number" value={discount} onChange={e => setDiscount(Number(e.target.value))} className="w-28 px-2 py-1 border border-gray-200 rounded text-right text-sm" /></div>
                {isB2B && <div className="flex justify-between text-sm"><span className="text-gray-500">VAT (8%)</span><span>{fmt(vat)}</span></div>}
                <div className="flex justify-between text-base font-bold border-t border-gray-100 pt-2"><span>Tổng cộng</span><span className="text-blue-600">{fmt(total)}</span></div>
              </div>
            </div>
          )}

          <button onClick={handleSubmit} disabled={submitting || items.length === 0}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 disabled:opacity-50 text-sm">
            {submitting ? 'Đang xử lý...' : 'Tạo đơn hàng'}
          </button>
        </div>
      </div>
    </div>
  );
}
