const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://hoanganh.best';

// Lấy token từ localStorage
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

// Lưu token
export function setTokens(access: string, refresh: string) {
  localStorage.setItem('token', access);
  localStorage.setItem('refresh_token', refresh);
}

// Xóa token (logout)
export function clearTokens() {
  localStorage.removeItem('token');
  localStorage.removeItem('refresh_token');
}

// Fetch wrapper
async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    clearTokens();
    if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
      window.location.href = '/admin/login';
    }
    throw new Error('Phiên đăng nhập hết hạn');
  }

  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Có lỗi xảy ra');
  return data;
}

// ==================== AUTH ====================
export const authAPI = {
  login: (username: string, password: string) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  me: () => request('/api/auth/me'),
  changePassword: (old_password: string, new_password: string) =>
    request('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ old_password, new_password }) }),
};

// ==================== DASHBOARD ====================
export const dashboardAPI = {
  get: () => request('/api/dashboard'),
  reports: (type: string) => request(`/api/reports?type=${type}`),
};

// ==================== PRODUCTS ====================
export const productsAPI = {
  list: (params?: string) => request(`/api/products${params ? '?' + params : ''}`),
  get: (id: string) => request(`/api/products/${id}`),
  create: (data: any) => request('/api/products', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request(`/api/products/${id}`, { method: 'DELETE' }),
};

// ==================== CATEGORIES ====================
export const categoriesAPI = {
  list: () => request('/api/categories'),
  create: (data: any) => request('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request(`/api/categories/${id}`, { method: 'DELETE' }),
};

// ==================== ORDERS ====================
export const ordersAPI = {
  list: (params?: string) => request(`/api/orders${params ? '?' + params : ''}`),
  get: (id: string) => request(`/api/orders/${id}`),
  create: (data: any) => request('/api/orders', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request(`/api/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request(`/api/orders/${id}`, { method: 'DELETE' }),
};

// ==================== CUSTOMERS ====================
export const customersAPI = {
  list: (params?: string) => request(`/api/customers${params ? '?' + params : ''}`),
  get: (id: string) => request(`/api/customers/${id}`),
  create: (data: any) => request('/api/customers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request(`/api/customers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request(`/api/customers/${id}`, { method: 'DELETE' }),
};

// ==================== INVENTORY ====================
export const inventoryAPI = {
  list: (params?: string) => request(`/api/inventory${params ? '?' + params : ''}`),
  movements: (params?: string) => request(`/api/inventory/movements${params ? '?' + params : ''}`),
  createMovement: (data: any) => request('/api/inventory/movements', { method: 'POST', body: JSON.stringify(data) }),
};

// ==================== EMPLOYEES ====================
export const employeesAPI = {
  list: (params?: string) => request(`/api/employees${params ? '?' + params : ''}`),
  get: (id: string) => request(`/api/employees/${id}`),
  create: (data: any) => request('/api/employees', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request(`/api/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request(`/api/employees/${id}`, { method: 'DELETE' }),
};

// ==================== FINANCE ====================
export const financeAPI = {
  transactions: (params?: string) => request(`/api/finance/transactions${params ? '?' + params : ''}`),
  createTransaction: (data: any) => request('/api/finance/transactions', { method: 'POST', body: JSON.stringify(data) }),
  invoices: (params?: string) => request(`/api/finance/invoices${params ? '?' + params : ''}`),
  createInvoice: (data: any) => request('/api/finance/invoices', { method: 'POST', body: JSON.stringify(data) }),
};

// ==================== MARKETING ====================
export const marketingAPI = {
  campaigns: (params?: string) => request(`/api/marketing/campaigns${params ? '?' + params : ''}`),
  createCampaign: (data: any) => request('/api/marketing/campaigns', { method: 'POST', body: JSON.stringify(data) }),
  vouchers: (params?: string) => request(`/api/marketing/vouchers${params ? '?' + params : ''}`),
  createVoucher: (data: any) => request('/api/marketing/vouchers', { method: 'POST', body: JSON.stringify(data) }),
};

// ==================== MEDICAL ====================
export const medicalAPI = {
  records: (params?: string) => request(`/api/medical/records${params ? '?' + params : ''}`),
  createRecord: (data: any) => request('/api/medical/records', { method: 'POST', body: JSON.stringify(data) }),
};

// ==================== ADMIN ====================
export const adminAPI = {
  users: (params?: string) => request(`/api/admin/users${params ? '?' + params : ''}`),
  createUser: (data: any) => request('/api/admin/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: string, data: any) => request(`/api/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUser: (id: string) => request(`/api/admin/users/${id}`, { method: 'DELETE' }),
};

// ==================== BÀI VIẾT ====================
export const articlesAPI = {
  list: (params?: string) => request(`/api/articles${params ? '?' + params : ''}`),
  get: (id: string) => request(`/api/articles/${id}`),
  create: (data: any) => request('/api/articles', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request(`/api/articles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request(`/api/articles/${id}`, { method: 'DELETE' }),
};

// ==================== PUBLIC API (không cần auth) ====================
async function publicRequest<T = any>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Có lỗi xảy ra');
  return data;
}

export const publicAPI = {
  products: (params?: string) => publicRequest(`/api/public/products${params ? '?' + params : ''}`),
  product: (id: string) => publicRequest(`/api/public/products/${id}`),
  categories: () => publicRequest('/api/public/categories'),
  articles: (params?: string) => publicRequest(`/api/public/articles${params ? '?' + params : ''}`),
  article: (id: string) => publicRequest(`/api/public/articles/${id}`),
  settings: () => publicRequest('/api/public/settings'),
  submitReport: (data: any) => publicRequest('/api/public/reports', { method: 'POST', body: JSON.stringify(data) }),
  // Reviews
  reviews: (productId: string) => publicRequest(`/api/public/products/${productId}/reviews`),
  createReview: (productId: string, data: any) => publicRequest(`/api/public/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify(data) }),
  likeReview: (id: string) => publicRequest(`/api/public/reviews/${id}/like`, { method: 'POST' }),
  // Comments
  comments: (productId: string) => publicRequest(`/api/public/products/${productId}/comments`),
  createComment: (productId: string, data: any) => publicRequest(`/api/public/products/${productId}/comments`, { method: 'POST', body: JSON.stringify(data) }),
  likeComment: (id: string) => publicRequest(`/api/public/comments/${id}/like`, { method: 'POST' }),
  // Customer orders
  customerOrders: (phone: string) => publicRequest(`/api/public/orders?phone=${encodeURIComponent(phone)}`),
};

// SWR fetcher
export const fetcher = (url: string) => request(url);
