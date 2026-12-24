'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Package,
  Users,
  Layers,
  Tag,
  FileSpreadsheet,
  LogOut,
  RefreshCw,
  Plus,
  Trash2,
  Pencil,
  Search,
  CheckCircle2,
  Clock,
  IndianRupee,
  X,
  Eye,
  ShieldCheck,
  Loader2,
  ExternalLink,
  AlertCircle,
  Upload,
} from 'lucide-react';
import { uploadImageToCloudinary } from '@/lib/uploadClient';
import { Order, OrderStatus, PaymentStatus } from '@/types';
import {
  ACRYLIC_FRAME_PRICES,
  LARGE_FRAME_PRICES,
  LED_LIGHT_FRAME_PRICES,
  STANDARD_FRAME_PRICES,
  STUDIO_INFO,
} from '@/data/priceList';

interface AdminSession {
  email: string;
  name: string;
  role: 'admin';
}

interface OverviewData {
  kpis: {
    totalRevenue: number;
    paidRevenue: number;
    codPending: number;
    totalOrders: number;
    activeOrders: number;
    totalCustomers: number;
    totalProducts: number;
    activeCoupons: number;
  };
  statusCounts: Record<string, number>;
  recentOrders: Order[];
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  alternatePhone: string;
  role: 'user' | 'admin';
  providers: string[];
  addressesCount: number;
  ordersCount: number;
  totalSpent: number;
  createdAt: string;
}

interface AdminProductItem {
  id: string;
  name: string;
  category: string;
  size: string;
  price: number;
  originalPrice: number;
  badge?: string;
  image: string;
  description: string;
  inStock: boolean;
}

interface AdminCouponItem {
  code: string;
  discountPercent: number;
  description: string;
  active: boolean;
  usageCount: number;
}

type AdminTab = 'overview' | 'orders' | 'customers' | 'products' | 'coupons' | 'rates';

const ORDER_STATUSES: OrderStatus[] = [
  'Received',
  'Printing',
  'Custom Joinery',
  'Glass Mounting',
  'Quality Check',
  'Shipped',
  'Delivered',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['Paid', 'Pending (COD)', 'Failed', 'Refunded'];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Data States
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponItem[]>([]);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [customerSearch, setCustomerSearch] = useState('');

  // Order Detail Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [trackingDraft, setTrackingDraft] = useState('');

  // Product Form Modal
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductItem | null>(null);
  const [isUploadingProductImg, setIsUploadingProductImg] = useState(false);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'Wooden Frames',
    size: '12 × 18 in',
    price: '499',
    originalPrice: '799',
    badge: '',
    image: '/images/framenest/prod-wooden.jpg',
    description: '',
    inStock: true,
  });

  // Coupon Form State
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('15');
  const [newCouponDesc, setNewCouponDesc] = useState('');

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 2600);
  }, []);

  const loadAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [ovRes, ordRes, custRes, prodRes, cpnRes] = await Promise.all([
        fetch('/api/admin/overview', { cache: 'no-store' }),
        fetch('/api/admin/orders', { cache: 'no-store' }),
        fetch('/api/admin/customers', { cache: 'no-store' }),
        fetch('/api/admin/products', { cache: 'no-store' }),
        fetch('/api/admin/coupons', { cache: 'no-store' }),
      ]);

      if (ovRes.status === 401) {
        router.replace('/admin/login');
        return;
      }

      const [ovData, ordData, custData, prodData, cpnData] = await Promise.all([
        ovRes.ok ? ovRes.json() : null,
        ordRes.ok ? ordRes.json() : null,
        custRes.ok ? custRes.json() : null,
        prodRes.ok ? prodRes.json() : null,
        cpnRes.ok ? cpnRes.json() : null,
      ]);

      if (ovData) setOverview(ovData);
      if (ordData?.orders) setOrders(ordData.orders);
      if (custData?.customers) setCustomers(custData.customers);
      if (prodData?.products) setProducts(prodData.products);
      if (cpnData?.coupons) setCoupons(cpnData.coupons);
    } catch {
      showToast('err', 'Failed to refresh dashboard data.');
    } finally {
      setIsRefreshing(false);
    }
  }, [router, showToast]);

  // Verify admin session on mount
  useEffect(() => {
    fetch('/api/admin/auth/me', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          router.replace('/admin/login');
          return;
        }
        const data = await res.json();
        setAdmin(data.admin);
        setAuthChecked(true);
        await loadAll();
      })
      .catch(() => router.replace('/admin/login'));
  }, [router, loadAll]);

  const handleLogout = async () => {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    router.replace('/admin/login');
  };

  // Orders Actions
  const handleUpdateOrder = async (
    orderId: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus; trackingNumber?: string }
  ) => {
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('err', data?.error || 'Could not update order.');
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
    if (selectedOrder?.id === orderId) setSelectedOrder(data.order);
    showToast('ok', `Order ${orderId} updated.`);
    loadAll();
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm(`Delete order ${orderId}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      showToast('err', 'Failed to delete order.');
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (selectedOrder?.id === orderId) setSelectedOrder(null);
    showToast('ok', `Order ${orderId} deleted.`);
    loadAll();
  };

  // Customer Role Toggle
  const handleToggleRole = async (c: AdminCustomer) => {
    const nextRole = c.role === 'admin' ? 'user' : 'admin';
    const res = await fetch(`/api/admin/customers/${encodeURIComponent(c.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: nextRole }),
    });
    if (!res.ok) {
      showToast('err', 'Could not change user role.');
      return;
    }
    setCustomers((prev) => prev.map((u) => (u.id === c.id ? { ...u, role: nextRole } : u)));
    showToast('ok', `${c.name} is now ${nextRole}.`);
  };

  // Product Actions
  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdForm({
      name: '',
      category: 'Wooden Frames',
      size: '12 × 18 in',
      price: '499',
      originalPrice: '799',
      badge: '',
      image: '/images/framenest/prod-wooden.jpg',
      description: '',
      inStock: true,
    });
    setIsProductModalOpen(true);
  };

  const openEditProduct = (p: AdminProductItem) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name,
      category: p.category,
      size: p.size,
      price: String(p.price),
      originalPrice: String(p.originalPrice),
      badge: p.badge || '',
      image: p.image,
      description: p.description,
      inStock: p.inStock,
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodForm.name.trim(),
      category: prodForm.category.trim(),
      size: prodForm.size.trim(),
      price: Number(prodForm.price),
      originalPrice: Number(prodForm.originalPrice) || Number(prodForm.price) * 1.4,
      badge: prodForm.badge.trim(),
      image: prodForm.image.trim() || '/images/framenest/prod-wooden.jpg',
      description: prodForm.description.trim(),
      inStock: prodForm.inStock,
    };

    const res = editingProduct
      ? await fetch(`/api/admin/products/${encodeURIComponent(editingProduct.id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      : await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

    const data = await res.json();
    if (!res.ok) {
      showToast('err', data?.error || 'Could not save product.');
      return;
    }

    setIsProductModalOpen(false);
    showToast('ok', editingProduct ? 'Product updated.' : 'Product added.');
    loadAll();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product from the catalog?')) return;
    const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      showToast('err', 'Failed to delete product.');
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('ok', 'Product deleted.');
  };

  const handleToggleStock = async (p: AdminProductItem) => {
    const res = await fetch(`/api/admin/products/${encodeURIComponent(p.id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inStock: !p.inStock }),
    });
    if (res.ok) {
      setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, inStock: !x.inStock } : x)));
      showToast('ok', `${p.name} marked ${!p.inStock ? 'In Stock' : 'Out of Stock'}.`);
    }
  };

  // Coupon Actions
  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: newCouponCode.trim().toUpperCase(),
        discountPercent: Number(newCouponDiscount),
        description: newCouponDesc.trim() || 'Special offer',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast('err', data?.error || 'Could not create coupon.');
      return;
    }
    setNewCouponCode('');
    setNewCouponDesc('');
    showToast('ok', `Coupon ${data.coupon.code} created.`);
    loadAll();
  };

  const handleToggleCoupon = async (c: AdminCouponItem) => {
    const res = await fetch(`/api/admin/coupons/${encodeURIComponent(c.code)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !c.active }),
    });
    if (res.ok) {
      setCoupons((prev) => prev.map((x) => (x.code === c.code ? { ...x, active: !x.active } : x)));
      showToast('ok', `${c.code} ${!c.active ? 'activated' : 'paused'}.`);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!window.confirm(`Delete coupon ${code}?`)) return;
    const res = await fetch(`/api/admin/coupons/${encodeURIComponent(code)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
      showToast('ok', `Coupon ${code} removed.`);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-[#183B2B]">
          <Loader2 className="w-7 h-7 animate-spin" />
          <span className="text-xs font-semibold">Verifying admin session...</span>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
    const q = orderSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      o.id.toLowerCase().includes(q) ||
      o.customer?.fullName?.toLowerCase().includes(q) ||
      o.customer?.email?.toLowerCase().includes(q) ||
      o.customer?.phone?.toLowerCase().includes(q)
    );
  });

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#FAF7F2] min-h-screen pb-16 text-[#20231F]">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-5 z-[140] px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg border flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-[#183B2B] text-white border-[#2B5A44]'
              : 'bg-red-600 text-white border-red-700'
          }`}
        >
          {toast.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Admin Top Header Bar */}
      <div className="bg-[#183B2B] text-white border-b border-[#244E3B]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E9A52D] mb-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Om Frames · MongoDB Live Admin
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight">
              Studio Management Dashboard
            </h1>
            <p className="text-xs text-[#C8D8CE] mt-0.5">
              Signed in as <strong className="text-white">{admin?.email}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={loadAll}
              disabled={isRefreshing}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreateProduct}
              className="px-4 py-2 rounded-xl bg-[#E9A52D] hover:bg-[#D5931E] text-[#143325] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-red-500/80 border border-white/15 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 border-b border-[#E6E1D8]">
          {[
            { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
            { id: 'orders' as const, label: `Orders & Payments (${orders.length})`, icon: Package },
            { id: 'customers' as const, label: `Customers (${customers.length})`, icon: Users },
            { id: 'products' as const, label: `Products (${products.length})`, icon: Layers },
            { id: 'coupons' as const, label: `Coupons (${coupons.length})`, icon: Tag },
            { id: 'rates' as const, label: 'Official Rate Card', icon: FileSpreadsheet },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap transition-all border ${
                  active
                    ? 'bg-[#183B2B] text-white border-[#183B2B] shadow-sm'
                    : 'bg-white text-[#5A5752] border-[#E6E1D8] hover:border-[#183B2B] hover:text-[#183B2B]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Total Revenue',
                  value: `₹${(overview?.kpis.totalRevenue || 0).toLocaleString('en-IN')}`,
                  sub: `₹${(overview?.kpis.paidRevenue || 0).toLocaleString('en-IN')} Paid`,
                  icon: IndianRupee,
                  accent: 'text-[#183B2B]',
                },
                {
                  label: 'Total Orders',
                  value: overview?.kpis.totalOrders ?? 0,
                  sub: `${overview?.kpis.activeOrders ?? 0} in progress`,
                  icon: Package,
                  accent: 'text-[#183B2B]',
                },
                {
                  label: 'COD Pending',
                  value: `₹${(overview?.kpis.codPending || 0).toLocaleString('en-IN')}`,
                  sub: 'Collect on delivery',
                  icon: Clock,
                  accent: 'text-amber-600',
                },
                {
                  label: 'Customers',
                  value: overview?.kpis.totalCustomers ?? 0,
                  sub: `${overview?.kpis.totalProducts ?? 0} products · ${overview?.kpis.activeCoupons ?? 0} active coupons`,
                  icon: Users,
                  accent: 'text-[#315B3C]',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.label}
                    className="bg-white rounded-2xl border border-[#E6E1D8] p-5 shadow-soft"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#77736D]">
                        {card.label}
                      </span>
                      <Icon className="w-4 h-4 text-[#315B3C]" />
                    </div>
                    <p className={`text-2xl sm:text-3xl font-extrabold ${card.accent}`}>
                      {card.value}
                    </p>
                    <p className="text-[11px] text-[#77736D] mt-1">{card.sub}</p>
                  </div>
                );
              })}
            </div>

            {/* Production Pipeline */}
            <div className="bg-white rounded-2xl border border-[#E6E1D8] p-6 shadow-soft">
              <h2 className="font-heading text-sm font-bold text-[#183B2B] uppercase tracking-wider mb-4">
                Live Production Pipeline
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {ORDER_STATUSES.map((st) => (
                  <div
                    key={st}
                    className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EFEAE2] text-center"
                  >
                    <span className="text-[10px] font-bold uppercase text-[#77736D] block leading-tight">
                      {st}
                    </span>
                    <span className="text-2xl font-extrabold text-[#183B2B] mt-1 block">
                      {overview?.statusCounts?.[st] || 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-2xl border border-[#E6E1D8] p-6 shadow-soft">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading text-sm font-bold text-[#183B2B] uppercase tracking-wider">
                  Recent Orders
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#183B2B] hover:underline"
                >
                  Manage All →
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="text-xs text-[#77736D] py-6 text-center">
                  No orders yet. Orders placed from checkout will appear here instantly.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-[11px] uppercase text-[#77736D] border-b border-[#EFEAE2]">
                      <tr>
                        <th className="py-2.5 pr-4">Order ID</th>
                        <th className="py-2.5 pr-4">Customer</th>
                        <th className="py-2.5 pr-4">Total</th>
                        <th className="py-2.5 pr-4">Payment</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0ECE4]">
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 pr-4 font-bold text-[#183B2B]">{o.id}</td>
                          <td className="py-3 pr-4">{o.customer.fullName}</td>
                          <td className="py-3 pr-4 font-bold">₹{o.total.toLocaleString('en-IN')}</td>
                          <td className="py-3 pr-4">{o.payment?.status || 'Paid'}</td>
                          <td className="py-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#E8F0DB] text-[#183B2B] text-[10px] font-bold">
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Orders & Payments */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-[#E6E1D8] p-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by order ID, customer name, email, or phone..."
                  className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] text-xs outline-none focus:border-[#183B2B]"
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] text-xs font-semibold outline-none focus:border-[#183B2B]"
              >
                <option value="all">All Statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E1D8] overflow-x-auto shadow-soft">
              {filteredOrders.length === 0 ? (
                <p className="text-xs text-[#77736D] py-12 text-center">No matching orders found.</p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF7F2] border-b border-[#E6E1D8] text-[11px] uppercase text-[#5A5752]">
                    <tr>
                      <th className="p-4">Order &amp; Date</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Total &amp; Method</th>
                      <th className="p-4">Payment Status</th>
                      <th className="p-4">Order Status</th>
                      <th className="p-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0ECE4]">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="p-4 align-top">
                          <span className="font-bold text-[#183B2B] block">{o.id}</span>
                          <span className="text-[11px] text-[#77736D]">{o.date}</span>
                        </td>
                        <td className="p-4 align-top">
                          <span className="font-semibold text-[#20231F] block">
                            {o.customer.fullName}
                          </span>
                          <span className="text-[11px] text-[#77736D] block">
                            {o.customer.phone}
                          </span>
                          <span className="text-[11px] text-[#77736D] block">
                            {o.customer.city}, {o.customer.postalCode}
                          </span>
                        </td>
                        <td className="p-4 align-top">
                          <span className="font-extrabold text-[#183B2B] block">
                            ₹{o.total.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[11px] text-[#77736D]">{o.paymentMethod}</span>
                        </td>
                        <td className="p-4 align-top">
                          <select
                            value={o.payment?.status || 'Paid'}
                            onChange={(e) =>
                              handleUpdateOrder(o.id, {
                                paymentStatus: e.target.value as PaymentStatus,
                              })
                            }
                            className="bg-[#FAF7F2] border border-[#E6E1D8] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold outline-none focus:border-[#183B2B]"
                          >
                            {PAYMENT_STATUSES.map((ps) => (
                              <option key={ps} value={ps}>
                                {ps}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-4 align-top">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              handleUpdateOrder(o.id, { status: e.target.value as OrderStatus })
                            }
                            className="bg-[#E8F0DB] border border-[#D4E2BE] text-[#183B2B] rounded-lg px-2.5 py-1.5 text-[11px] font-bold outline-none focus:border-[#183B2B]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-4 align-top text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(o);
                              setTrackingDraft(o.trackingNumber || '');
                            }}
                            className="p-1.5 rounded-lg border border-[#E6E1D8] hover:border-[#183B2B] text-[#183B2B] mr-1.5"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(o.id)}
                            className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                            title="Delete order"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Customers */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-[#E6E1D8] p-4">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-[#77736D] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customers by name, email, or phone..."
                  className="w-full h-10 pl-10 pr-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] text-xs outline-none focus:border-[#183B2B]"
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E6E1D8] overflow-x-auto shadow-soft">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] border-b border-[#E6E1D8] text-[11px] uppercase text-[#5A5752]">
                  <tr>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Sign-in</th>
                    <th className="p-4">Addresses</th>
                    <th className="p-4">Orders / Spend</th>
                    <th className="p-4">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0ECE4]">
                  {filteredCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="p-4">
                        <span className="font-bold text-[#20231F] block">{c.name}</span>
                        <span className="text-[11px] text-[#77736D]">{c.email}</span>
                      </td>
                      <td className="p-4 text-[#5A5752]">{c.phone || '—'}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E6E1D8] text-[10px] font-semibold capitalize">
                          {c.providers.join(', ') || 'email'}
                        </span>
                      </td>
                      <td className="p-4 font-semibold">{c.addressesCount}</td>
                      <td className="p-4">
                        <span className="font-bold text-[#183B2B] block">
                          {c.ordersCount} orders
                        </span>
                        <span className="text-[11px] text-[#77736D]">
                          ₹{c.totalSpent.toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => handleToggleRole(c)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                            c.role === 'admin'
                              ? 'bg-[#183B2B] text-white border-[#183B2B]'
                              : 'bg-[#FAF7F2] text-[#5A5752] border-[#E6E1D8] hover:border-[#183B2B]'
                          }`}
                        >
                          {c.role}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Products Catalog CRUD */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-[#E6E1D8] p-4 shadow-soft flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#F5F2EC] mb-3">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    {p.badge && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#E9A52D] text-white text-[10px] font-bold">
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-bold uppercase text-[#315B3C]">
                    {p.category} · {p.size}
                  </span>
                  <h3 className="font-heading text-sm font-bold text-[#20231F] mt-0.5">{p.name}</h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-base font-extrabold text-[#183B2B]">
                      ₹{p.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-[#8E8A82] line-through">
                      ₹{p.originalPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F0ECE4] flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => handleToggleStock(p)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      p.inStock
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {p.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditProduct(p)}
                      className="p-1.5 rounded-lg border border-[#E6E1D8] hover:border-[#183B2B] text-[#183B2B]"
                      aria-label="Edit product"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                      aria-label="Delete product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: Coupons */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-4 bg-white rounded-2xl border border-[#E6E1D8] p-6 shadow-soft space-y-4"
            >
              <h3 className="font-heading text-sm font-bold text-[#183B2B] uppercase tracking-wider">
                Create Promo Coupon
              </h3>
              <div>
                <label className="text-xs font-semibold block mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  placeholder="DIWALI25"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] text-xs font-bold uppercase outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Discount (%)</label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  required
                  value={newCouponDiscount}
                  onChange={(e) => setNewCouponDiscount(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] text-xs font-bold outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Description</label>
                <input
                  type="text"
                  value={newCouponDesc}
                  onChange={(e) => setNewCouponDesc(e.target.value)}
                  placeholder="Festive frame offer"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] text-xs outline-none focus:border-[#183B2B]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-bold"
              >
                Create Coupon
              </button>
            </form>

            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#E6E1D8] p-6 shadow-soft space-y-3">
              <h3 className="font-heading text-sm font-bold text-[#183B2B] uppercase tracking-wider mb-2">
                Stored Coupons ({coupons.length})
              </h3>
              {coupons.map((c) => (
                <div
                  key={c.code}
                  className="p-4 rounded-xl bg-[#FAF7F2] border border-[#EFEAE2] flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="text-sm font-extrabold text-[#183B2B]">{c.code}</span>
                    <span className="ml-2 text-[#315B3C] font-bold">{c.discountPercent}% OFF</span>
                    <p className="text-[11px] text-[#77736D] mt-0.5">
                      {c.description} · Used {c.usageCount} times
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCoupon(c)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                        c.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {c.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c.code)}
                      className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: Official Rate Card */}
        {activeTab === 'rates' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-[#183B2B]">
                  {STUDIO_INFO.labName}
                </h2>
                <p className="text-xs text-[#77736D]">{STUDIO_INFO.location}</p>
              </div>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#183B2B] text-white text-xs font-bold"
              >
                Open Printable Rate Sheet
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {[
                { title: 'Standard Photo & Print Frames', rows: STANDARD_FRAME_PRICES },
                { title: 'Large & Gallery Frames', rows: LARGE_FRAME_PRICES },
                { title: 'Light Frames (LED)', rows: LED_LIGHT_FRAME_PRICES },
              ].map((group) => (
                <div
                  key={group.title}
                  className="bg-white rounded-2xl border border-[#E6E1D8] overflow-hidden shadow-soft"
                >
                  <div className="px-4 py-3 bg-[#183B2B] text-white font-bold uppercase text-[11px]">
                    {group.title}
                  </div>
                  <div className="divide-y divide-[#EFEAE2]">
                    {group.rows.map((r) => (
                      <div key={r.size} className="px-4 py-2 flex justify-between">
                        <span>{r.size} in</span>
                        <span className="font-bold text-[#183B2B]">
                          ₹{r.price.toLocaleString('en-IN')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div className="bg-white rounded-2xl border border-[#E6E1D8] overflow-hidden shadow-soft">
                <div className="px-4 py-3 bg-[#183B2B] text-white font-bold uppercase text-[11px]">
                  Acrylic Frames (Classic / Original)
                </div>
                <div className="divide-y divide-[#EFEAE2]">
                  {ACRYLIC_FRAME_PRICES.map((r) => (
                    <div key={r.size} className="px-4 py-2 flex justify-between">
                      <span>{r.size} in</span>
                      <span className="font-bold text-[#183B2B]">
                        ₹{r.classicPrice.toLocaleString('en-IN')} / ₹
                        {r.originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative z-10 w-full max-w-xl bg-white rounded-3xl border border-[#E6E1D8] shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 bg-[#183B2B] text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#E9A52D] font-bold">
                  Order Details
                </span>
                <h3 className="text-lg font-extrabold">{selectedOrder.id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF7F2] rounded-xl p-4 border border-[#EFEAE2]">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#77736D] block mb-1">
                    Customer &amp; Address
                  </span>
                  <p className="font-bold text-[#20231F]">{selectedOrder.customer.fullName}</p>
                  <p>{selectedOrder.customer.address}</p>
                  <p>
                    {selectedOrder.customer.city}, {selectedOrder.customer.state} -{' '}
                    {selectedOrder.customer.postalCode}
                  </p>
                  <p className="mt-1 text-[#5A5752]">{selectedOrder.customer.phone}</p>
                  <p className="text-[#5A5752]">{selectedOrder.customer.email}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#77736D] block mb-1">
                    Payment &amp; Tracking
                  </span>
                  <p className="font-bold text-[#183B2B]">{selectedOrder.paymentMethod}</p>
                  <p>Status: {selectedOrder.payment?.status || 'Paid'}</p>
                  <p className="font-mono text-[11px] text-[#5A5752]">
                    {selectedOrder.payment?.paymentId || selectedOrder.paymentId || '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <input
                      type="text"
                      value={trackingDraft}
                      onChange={(e) => setTrackingDraft(e.target.value)}
                      placeholder="Tracking number"
                      className="flex-1 h-8 px-2.5 rounded-lg border border-[#E6E1D8] bg-white text-[11px] outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateOrder(selectedOrder.id, { trackingNumber: trackingDraft })
                      }
                      className="px-3 h-8 rounded-lg bg-[#183B2B] text-white font-bold text-[11px]"
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase text-[#77736D] block">
                  Ordered Items
                </span>
                {selectedOrder.items.map((it) => (
                  <div
                    key={it.cartItemId}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#EFEAE2]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={it.image}
                        alt={it.name}
                        className="w-11 h-11 rounded-lg object-cover border border-[#E6E1D8]"
                      />
                      <div className="min-w-0">
                        <p className="font-bold truncate">{it.name}</p>
                        <p className="text-[11px] text-[#77736D] truncate">{it.summary}</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#183B2B] shrink-0">
                      {it.quantity} × ₹{it.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#EFEAE2] flex items-center justify-between">
                <Link
                  href={`/order-confirmation/${selectedOrder.id}`}
                  className="text-[#183B2B] font-bold hover:underline inline-flex items-center gap-1"
                >
                  Open Invoice <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <span className="text-base font-extrabold text-[#183B2B]">
                  Total: ₹{selectedOrder.total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT CREATE / EDIT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
            onClick={() => setIsProductModalOpen(false)}
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 w-full max-w-lg bg-white rounded-3xl border border-[#E6E1D8] shadow-2xl p-6 space-y-3.5 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#EFEAE2]">
              <h3 className="font-heading text-lg font-bold text-[#183B2B]">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#FAF7F2] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold block mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={prodForm.category}
                  onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Size</label>
                <input
                  type="text"
                  required
                  value={prodForm.size}
                  onChange={(e) => setProdForm({ ...prodForm, size: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Price (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Original Price (₹)</label>
                <input
                  type="number"
                  min={1}
                  value={prodForm.originalPrice}
                  onChange={(e) => setProdForm({ ...prodForm, originalPrice: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Badge (Optional)</label>
                <input
                  type="text"
                  value={prodForm.badge}
                  onChange={(e) => setProdForm({ ...prodForm, badge: e.target.value })}
                  placeholder="Best Seller"
                  className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B]"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Image URL (or upload)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                    className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B]"
                  />
                  <label className="h-10 px-3 rounded-xl bg-[#E8F0DB] hover:bg-[#DCE8C8] text-[#183B2B] font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors">
                    {isUploadingProductImg ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span className="text-[11px]">{isUploadingProductImg ? 'Uploading' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={isUploadingProductImg}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setIsUploadingProductImg(true);
                        try {
                          const uploaded = await uploadImageToCloudinary(file, 'products');
                          setProdForm((prev) => ({ ...prev, image: uploaded.secureUrl }));
                          showToast('ok', 'Image uploaded to Cloudinary.');
                        } catch (err) {
                          showToast('err', err instanceof Error ? err.message : 'Upload failed.');
                        } finally {
                          setIsUploadingProductImg(false);
                          e.target.value = '';
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="font-semibold block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full p-3 rounded-xl bg-[#FAF7F2] border border-[#E6E1D8] outline-none focus:border-[#183B2B] resize-none"
                />
              </div>
              <label className="sm:col-span-2 flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.inStock}
                  onChange={(e) => setProdForm({ ...prodForm, inStock: e.target.checked })}
                  className="w-4 h-4 accent-[#183B2B]"
                />
                Available in stock
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#EFEAE2]">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#5A5752] hover:bg-[#FAF7F2]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#183B2B] hover:bg-[#122D21] text-white text-xs font-bold"
              >
                {editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
