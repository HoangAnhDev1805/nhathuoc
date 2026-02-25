'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Save, Upload, X, Image, Globe, Search as SearchIcon, Tag, FileText, Settings, CheckCircle } from 'lucide-react';

interface SiteSettings {
  site_name: string;
  site_description: string;
  logo_url: string;
  favicon_url: string;
  og_image_url: string;
  keywords: string;
  tags: string[];
  contact_phone: string;
  contact_email: string;
  contact_address: string;
  facebook_url: string;
  zalo_url: string;
  google_analytics: string;
  meta_title: string;
  meta_description: string;
  footer_text: string;
  maintenance_mode: boolean;
}

const defaultSettings: SiteSettings = {
  site_name: 'Nhà Thuốc Hoàng Anh',
  site_description: 'Hệ thống nhà thuốc uy tín, chất lượng hàng đầu Việt Nam',
  logo_url: '',
  favicon_url: '',
  og_image_url: '',
  keywords: 'nhà thuốc, thuốc, dược phẩm, vitamin, thực phẩm chức năng',
  tags: ['nhà thuốc', 'dược phẩm', 'sức khỏe', 'vitamin'],
  contact_phone: '1900 1234',
  contact_email: 'contact@hoanganh.best',
  contact_address: '123 Nguyễn Huệ, Quận 1, TP.HCM',
  facebook_url: '',
  zalo_url: '',
  google_analytics: '',
  meta_title: 'Nhà Thuốc Hoàng Anh - Thuốc chính hãng, giá tốt',
  meta_description: 'Mua thuốc online chính hãng tại Nhà Thuốc Hoàng Anh. Giao hàng nhanh, tư vấn dược sĩ 24/7.',
  footer_text: '© 2026 Nhà Thuốc Hoàng Anh. Tất cả quyền được bảo lưu.',
  maintenance_mode: false,
};

function DragDropImage({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint: string }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => onChange(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors min-h-[120px] flex flex-col items-center justify-center
          ${dragging ? 'border-blue-400 bg-blue-50' : value ? 'border-gray-200 bg-gray-50' : 'border-gray-300 hover:border-blue-300 hover:bg-blue-50/50'}`}
      >
        {value ? (
          <div className="relative">
            <img src={value} alt={label} className="max-h-24 max-w-full object-contain rounded-lg" />
            <button onClick={(e) => { e.stopPropagation(); onChange(''); }}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="w-8 h-8 text-gray-400 mb-2" />
            <p className="text-sm text-gray-500">Kéo thả hoặc click để tải lên</p>
            <p className="text-xs text-gray-400 mt-1">{hint}</p>
          </>
        )}
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    // Load settings from API
    fetch('/api/settings', { headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } })
      .then(res => res.json())
      .then(data => { if (data.success && data.data) setSettings({ ...defaultSettings, ...data.data }); })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) { setSaved(true); setTimeout(() => setSaved(false), 3000); }
      else console.error('Lỗi:', data.error);
    } catch (e: any) { console.error('Lỗi lưu cài đặt:', e); }
    setSaving(false);
  };

  const addTag = () => {
    if (newTag.trim() && !settings.tags.includes(newTag.trim())) {
      setSettings({ ...settings, tags: [...settings.tags, newTag.trim()] });
      setNewTag('');
    }
  };

  const removeTag = (tag: string) => {
    setSettings({ ...settings, tags: settings.tags.filter(t => t !== tag) });
  };

  const tabs = [
    { key: 'general', label: 'Chung', icon: Settings },
    { key: 'seo', label: 'SEO & Meta', icon: SearchIcon },
    { key: 'media', label: 'Hình ảnh', icon: Image },
    { key: 'contact', label: 'Liên hệ', icon: Globe },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-gray-800">Cài đặt Website</h1><p className="text-sm text-gray-500">Quản lý thông tin và cấu hình website</p></div>
        <button onClick={handleSave} disabled={saving}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors ${saved ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'} disabled:opacity-50`}>
          {saved ? <><CheckCircle className="w-4 h-4" /> Đã lưu</> : saving ? 'Đang lưu...' : <><Save className="w-4 h-4" /> Lưu thay đổi</>}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors flex-1 justify-center
              ${activeTab === tab.key ? 'bg-white text-blue-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        {activeTab === 'general' && (
          <div className="space-y-5 max-w-2xl">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Tên website</label>
              <input value={settings.site_name} onChange={e => setSettings({ ...settings, site_name: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Mô tả website</label>
              <textarea value={settings.site_description} onChange={e => setSettings({ ...settings, site_description: e.target.value })} rows={3}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Footer text</label>
              <input value={settings.footer_text} onChange={e => setSettings({ ...settings, footer_text: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Google Analytics ID</label>
              <input value={settings.google_analytics} onChange={e => setSettings({ ...settings, google_analytics: e.target.value })} placeholder="G-XXXXXXXXXX"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none font-mono" /></div>
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <input type="checkbox" id="maintenance" checked={settings.maintenance_mode} onChange={e => setSettings({ ...settings, maintenance_mode: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded border-gray-300" />
              <label htmlFor="maintenance" className="text-sm"><span className="font-medium text-gray-700">Chế độ bảo trì</span>
                <span className="block text-xs text-gray-500">Hiển thị trang bảo trì cho khách truy cập</span></label>
            </div>
          </div>
        )}

        {activeTab === 'seo' && (
          <div className="space-y-5 max-w-2xl">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Meta Title</label>
              <input value={settings.meta_title} onChange={e => setSettings({ ...settings, meta_title: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
              <p className="text-xs text-gray-400 mt-1">{settings.meta_title.length}/60 ký tự</p></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Meta Description</label>
              <textarea value={settings.meta_description} onChange={e => setSettings({ ...settings, meta_description: e.target.value })} rows={3}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
              <p className="text-xs text-gray-400 mt-1">{settings.meta_description.length}/160 ký tự</p></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Keywords</label>
              <textarea value={settings.keywords} onChange={e => setSettings({ ...settings, keywords: e.target.value })} rows={2} placeholder="từ khóa 1, từ khóa 2, ..."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {settings.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-xs font-medium">
                    <Tag className="w-3 h-3" /> {tag}
                    <button onClick={() => removeTag(tag)} className="ml-0.5 text-blue-400 hover:text-red-500"><X className="w-3 h-3" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={newTag} onChange={e => setNewTag(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTag()} placeholder="Thêm tag..."
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" />
                <button onClick={addTag} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">Thêm</button>
              </div>
            </div>
            {/* SEO Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Xem trước Google</label>
              <div className="border border-gray-200 rounded-lg p-4 bg-white">
                <p className="text-blue-800 text-lg hover:underline cursor-pointer">{settings.meta_title || settings.site_name}</p>
                <p className="text-green-700 text-sm">https://hoanganh.best</p>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2">{settings.meta_description || settings.site_description}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'media' && (
          <div className="space-y-6 max-w-2xl">
            <DragDropImage label="Logo" value={settings.logo_url} onChange={v => setSettings({ ...settings, logo_url: v })} hint="PNG, SVG - Tối đa 500KB - Khuyến nghị 200x60px" />
            <DragDropImage label="Favicon" value={settings.favicon_url} onChange={v => setSettings({ ...settings, favicon_url: v })} hint="ICO, PNG - 32x32px hoặc 16x16px" />
            <DragDropImage label="OG Image (ảnh chia sẻ mạng xã hội)" value={settings.og_image_url} onChange={v => setSettings({ ...settings, og_image_url: v })} hint="PNG, JPG - Khuyến nghị 1200x630px" />
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-5 max-w-2xl">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
              <input value={settings.contact_phone} onChange={e => setSettings({ ...settings, contact_phone: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input value={settings.contact_email} onChange={e => setSettings({ ...settings, contact_email: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
              <textarea value={settings.contact_address} onChange={e => setSettings({ ...settings, contact_address: e.target.value })} rows={2}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Facebook URL</label>
              <input value={settings.facebook_url} onChange={e => setSettings({ ...settings, facebook_url: e.target.value })} placeholder="https://facebook.com/..."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Zalo URL</label>
              <input value={settings.zalo_url} onChange={e => setSettings({ ...settings, zalo_url: e.target.value })} placeholder="https://zalo.me/..."
                className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:border-blue-500 outline-none" /></div>
          </div>
        )}
      </div>
    </div>
  );
}
