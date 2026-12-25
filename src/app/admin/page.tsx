'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Package,
  Calendar,
  ChevronDown,
  Plus,
  Trash2,
  Pencil,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  Loader2,
  ExternalLink,
  FolderKanban,
  ArrowRight,
  Store,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Images,
  FileText,
  MessageCircle,
  UserCheck,
  X,
} from 'lucide-react';
import { Order, OrderStatus, PaymentStatus } from '@/types';
import { AdminProduct } from '@/lib/admin-store';
import { ProductEditorModal } from '@/components/admin/ProductEditorModal';
import {
  ACRYLIC_FRAME_PRICES,
  LARGE_FRAME_PRICES,
  LED_LIGHT_FRAME_PRICES,
  STANDARD_FRAME_PRICES,
  STUDIO_INFO,
} from '@/data/priceList';
import { AdminSidebar, AdminSectionId } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { StatCard } from '@/components/admin/StatCard';
import { SalesChart } from '@/components/admin/SalesChart';
import { TopProducts } from '@/components/admin/TopProducts';
import { RecentOrders } from '@/components/admin/RecentOrders';
import { UserInsights } from '@/components/admin/UserInsights';
import { RevenueBreakdown } from '@/components/admin/RevenueBreakdown';
import { ActivityFeed } from '@/components/admin/ActivityFeed';
import { AdminPaginationBar } from '@/components/admin/AdminPaginationBar';
import { AdminOrderDetailModal } from '@/components/admin/AdminOrderDetailModal';
import { AdminInvoiceModal } from '@/components/admin/AdminInvoiceModal';
import { UserAvatar } from '@/components/UserAvatar';
import {
  DashboardAnalytics,
  DateRangeKey,
} from '@/lib/admin-analytics';

interface AdminSession {
  email: string;
  name: string;
  role: 'admin';
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  image?: string;
  phone: string;
  alternatePhone: string;
  role: 'user' | 'admin';
  providers: string[];
  addressesCount: number;
  primaryLocation?: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate?: string;
  createdAt: string;
}

type AdminProductItem = AdminProduct;

interface AdminCouponItem {
  code: string;
  discountPercent: number;
  description: string;
  active: boolean;
  usageCount: number;
}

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

const DATE_RANGE_LABELS: Record<DateRangeKey, string> = {
  '7D': 'Last 7 Days',
  '30D': 'Last 30 Days',
  '3M': 'Last 3 Months',
  '1Y': 'Last 1 Year',
};

const VALID_SECTIONS: AdminSectionId[] = [
  'dashboard',
  'orders',
  'products',
  'categories',
  'customers',
  'analytics',
  'marketing',
  'rates',
  'settings',
];

interface CategorySummary {
  name: string;
  count: number;
  inStock: number;
  avgPrice: number;
  image: string;
}

const EMPTY_ANALYTICS: DashboardAnalytics = {
  totalOrders: 0,
  totalRevenue: 0,
  totalCustomers: 0,
  totalProducts: 0,
  ordersGrowth: '0%',
  revenueGrowth: '0%',
  customersGrowth: '0',
  productsGrowth: '0 in stock',
  sparkOrders: [{ v: 0.1 }, { v: 0.15 }, { v: 0.12 }, { v: 0.18 }],
  sparkRevenue: [{ v: 0.1 }, { v: 0.15 }, { v: 0.12 }, { v: 0.18 }],
  sparkCustomers: [{ v: 0.1 }, { v: 0.15 }, { v: 0.12 }, { v: 0.18 }],
  sparkProducts: [{ v: 0.1 }, { v: 0.15 }, { v: 0.12 }, { v: 0.18 }],
  salesSeries: { '7D': [], '30D': [], '3M': [], '1Y': [] },
  topProducts: [],
  userInsights: { returningPct: 0, newPct: 0, returningCount: 0, newCount: 0 },
  revenueBreakdown: [
    { name: 'Frames', value: 1, pct: 0, color: '#164B36' },
    { name: 'Custom Prints', value: 0, pct: 0, color: '#8BB896' },
    { name: 'Others', value: 0, pct: 0, color: '#EFC98E' },
  ],
  activities: [],
};

const ORDERS_PER_PAGE = 12;
const PRODUCTS_PER_PAGE = 12;
const CUSTOMERS_PER_PAGE = 15;

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const loadedSectionsRef = useRef<Set<string>>(new Set());

  // Header & Analytics state
  const [globalSearch, setGlobalSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeKey>('30D');
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);

  // Per-page MongoDB data states (loaded strictly 1 page at a time!)
  const [analytics, setAnalytics] = useState<DashboardAnalytics>(EMPTY_ANALYTICS);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [sidebarOrdersCount, setSidebarOrdersCount] = useState(0);

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [ordersTotalAll, setOrdersTotalAll] = useState(0);
  const [ordersTotalPages, setOrdersTotalPages] = useState(1);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({});

  const [products, setProducts] = useState<AdminProductItem[]>([]);
  const [productsPage, setProductsPage] = useState(1);
  const [productsTotal, setProductsTotal] = useState(0);
  const [productsTotalPages, setProductsTotalPages] = useState(1);
  const [categorySummaries, setCategorySummaries] = useState<CategorySummary[]>([]);

  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [customersPage, setCustomersPage] = useState(1);
  const [customersTotal, setCustomersTotal] = useState(0);
  const [customersTotalPages, setCustomersTotalPages] = useState(1);

  const [coupons, setCoupons] = useState<AdminCouponItem[]>([]);

  // Section Filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>('all');
  const [customerSearch, setCustomerSearch] = useState('');

  // Order Detail Modal & In-Place A4 Invoice Popup
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Product Form Modal
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProductItem | null>(null);

  // Coupon Form State
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDiscount, setNewCouponDiscount] = useState('15');
  const [newCouponDesc, setNewCouponDesc] = useState('');

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 2600);
  }, []);

  // ── Per-Page Single-Endpoint Loaders ───────────────────────────────────
  const loadOverview = useCallback(
    async (range: DateRangeKey = dateRange) => {
      setIsRefreshing(true);
      try {
        const res = await fetch(`/api/admin/overview?range=${encodeURIComponent(range)}`, {
          cache: 'no-store',
        });
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          if (data.analytics) setAnalytics(data.analytics);
          if (Array.isArray(data.recentOrders)) setRecentOrders(data.recentOrders);
          if (typeof data.ordersCount === 'number') setSidebarOrdersCount(data.ordersCount);
          loadedSectionsRef.current.add('overview');
        }
      } catch {
        showToast('err', 'Failed to load dashboard overview.');
      } finally {
        setIsRefreshing(false);
      }
    },
    [dateRange, router, showToast]
  );

  const loadOrdersPage = useCallback(
    async (page = ordersPage, status = orderStatusFilter, q = globalSearch) => {
      setIsRefreshing(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(ORDERS_PER_PAGE),
          status: status || 'all',
        });
        if (q.trim()) params.set('q', q.trim());
        const res = await fetch(`/api/admin/orders?${params.toString()}`, { cache: 'no-store' });
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders || []);
          setOrdersTotal(data.total ?? 0);
          setOrdersTotalAll(data.totalAll ?? data.total ?? 0);
          setOrdersTotalPages(data.totalPages ?? 1);
          setOrdersPage(data.page ?? page);
          if (data.statusCounts) setStatusCounts(data.statusCounts);
          setSidebarOrdersCount(data.totalAll ?? data.total ?? 0);
          loadedSectionsRef.current.add('orders');
        }
      } catch {
        showToast('err', 'Failed to load orders page.');
      } finally {
        setIsRefreshing(false);
      }
    },
    [ordersPage, orderStatusFilter, globalSearch, router, showToast]
  );

  const loadProductsPage = useCallback(
    async (page = productsPage, category = productCategoryFilter, q = globalSearch) => {
      setIsRefreshing(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PRODUCTS_PER_PAGE),
          category: category || 'all',
        });
        if (q.trim()) params.set('q', q.trim());
        const res = await fetch(`/api/admin/products?${params.toString()}`, { cache: 'no-store' });
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
          setProductsTotal(data.total ?? 0);
          setProductsTotalPages(data.totalPages ?? 1);
          setProductsPage(data.page ?? page);
          if (Array.isArray(data.categories)) setCategorySummaries(data.categories);
          loadedSectionsRef.current.add('products');
        }
      } catch {
        showToast('err', 'Failed to load products page.');
      } finally {
        setIsRefreshing(false);
      }
    },
    [productsPage, productCategoryFilter, globalSearch, router, showToast]
  );

  const loadCustomersPage = useCallback(
    async (page = customersPage, q = customerSearch || globalSearch) => {
      setIsRefreshing(true);
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(CUSTOMERS_PER_PAGE),
        });
        if (q.trim()) params.set('q', q.trim());
        const res = await fetch(`/api/admin/customers?${params.toString()}`, { cache: 'no-store' });
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setCustomers(data.customers || []);
          setCustomersTotal(data.total ?? 0);
          setCustomersTotalPages(data.totalPages ?? 1);
          setCustomersPage(data.page ?? page);
          loadedSectionsRef.current.add('customers');
        }
      } catch {
        showToast('err', 'Failed to load customers page.');
      } finally {
        setIsRefreshing(false);
      }
    },
    [customersPage, customerSearch, globalSearch, router, showToast]
  );

  const loadCoupons = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/admin/coupons', { cache: 'no-store' });
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setCoupons(data.coupons || []);
        loadedSectionsRef.current.add('coupons');
      }
    } catch {
      showToast('err', 'Failed to load coupons.');
    } finally {
      setIsRefreshing(false);
    }
  }, [router, showToast]);

  const loadSectionData = useCallback(
    (section: AdminSectionId, force = false) => {
      if (section === 'dashboard' || section === 'analytics') {
        if (force || !loadedSectionsRef.current.has('overview')) void loadOverview(dateRange);
      } else if (section === 'orders') {
        if (force || !loadedSectionsRef.current.has('orders')) void loadOrdersPage(ordersPage, orderStatusFilter, globalSearch);
      } else if (section === 'products' || section === 'categories') {
        if (force || !loadedSectionsRef.current.has('products')) void loadProductsPage(productsPage, productCategoryFilter, globalSearch);
      } else if (section === 'customers') {
        if (force || !loadedSectionsRef.current.has('customers')) void loadCustomersPage(customersPage, customerSearch || globalSearch);
      } else if (section === 'marketing') {
        if (force || !loadedSectionsRef.current.has('coupons')) void loadCoupons();
      }
      // rates & settings require 0 API calls!
    },
    [
      dateRange,
      ordersPage,
      orderStatusFilter,
      productsPage,
      productCategoryFilter,
      customersPage,
      customerSearch,
      globalSearch,
      loadOverview,
      loadOrdersPage,
      loadProductsPage,
      loadCustomersPage,
      loadCoupons,
    ]
  );

  // Switch active tab and sync URL query (?tab=...) so browser refresh stays on the exact same page
  const handleSelectSection = useCallback(
    (section: AdminSectionId) => {
      setActiveSection(section);
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        if (section === 'dashboard') {
          url.searchParams.delete('tab');
        } else {
          url.searchParams.set('tab', section);
        }
        window.history.replaceState({}, '', url.toString());
      }
      loadSectionData(section, false);
    },
    [loadSectionData]
  );

  const handleRefreshCurrent = useCallback(() => {
    loadSectionData(activeSection, true);
  }, [activeSection, loadSectionData]);

  // Verify admin session on mount and load ONLY the active URL tab's single API endpoint
  useEffect(() => {
    let initialSection: AdminSectionId = 'dashboard';
    if (typeof window !== 'undefined') {
      const tab = new URLSearchParams(window.location.search).get('tab') as AdminSectionId | null;
      if (tab && VALID_SECTIONS.includes(tab)) {
        initialSection = tab;
        setActiveSection(tab);
      }
    }

    fetch('/api/admin/auth/me', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) {
          router.replace('/admin/login');
          return;
        }
        const data = await res.json();
        setAdmin(data.admin);
        setAuthChecked(true);
        if (initialSection === 'dashboard' || initialSection === 'analytics') {
          await loadOverview('30D');
        } else if (initialSection === 'orders') {
          await loadOrdersPage(1, 'all', '');
        } else if (initialSection === 'products' || initialSection === 'categories') {
          await loadProductsPage(1, 'all', '');
        } else if (initialSection === 'customers') {
          await loadCustomersPage(1, '');
        } else if (initialSection === 'marketing') {
          await loadCoupons();
        }
      })
      .catch(() => router.replace('/admin/login'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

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
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm(`Delete order ${orderId}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'DELETE',
    });
    if (res.status === 404) {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      if (selectedOrder?.id === orderId) setSelectedOrder(null);
      showToast('ok', `Order ${orderId} was already removed.`);
      return;
    }
    if (!res.ok) {
      showToast('err', 'Failed to delete order.');
      return;
    }
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    if (selectedOrder?.id === orderId) setSelectedOrder(null);
    showToast('ok', `Order ${orderId} deleted.`);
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
    setIsProductModalOpen(true);
  };

  const openEditProduct = (p: AdminProductItem) => {
    setEditingProduct(p);
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Delete this product from the catalog?')) return;
    const res = await fetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.status === 404) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast('ok', 'Product was already removed.');
      return;
    }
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
    if (data.coupon) {
      setCoupons((prev) => [data.coupon, ...prev.filter((c) => c.code !== data.coupon.code)]);
    }
    showToast('ok', `Coupon ${data.coupon.code} created.`);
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

  // Handle global search seamlessly (server-filtered strictly for active section)
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleGlobalSearch = (val: string) => {
    setGlobalSearch(val);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      if (activeSection === 'orders') {
        void loadOrdersPage(1, orderStatusFilter, val);
      } else if (activeSection === 'products') {
        void loadProductsPage(1, productCategoryFilter, val);
      } else if (activeSection === 'customers') {
        void loadCustomersPage(1, val);
      }
    }, 300);
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2.5 text-[#164B36]">
          <Loader2 className="w-7 h-7 animate-spin" />
          <span className="text-xs font-semibold">Loading Om Frames Admin...</span>
        </div>
      </div>
    );
  }

  const filteredOrders = orders;
  const filteredProducts = products;
  const filteredCustomers = customers;

  const adminDisplayName = 'Admin';
  const adminFirstName = 'Admin';

  const notifications = analytics.activities.map((a) => ({
    id: a.id,
    text: a.text,
    time: a.time,
  }));

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#252525] flex">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[140] px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg border flex items-center gap-2 ${
            toast.type === 'ok'
              ? 'bg-[#164B36] text-white border-[#2B5A44]'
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

      {/* Left Fixed Sidebar */}
      <AdminSidebar
        active={activeSection}
        onSelect={handleSelectSection}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        ordersCount={sidebarOrdersCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 lg:pl-[224px] flex flex-col min-h-screen">
        <AdminHeader
          adminName={adminDisplayName}
          adminEmail={admin?.email || ''}
          searchQuery={globalSearch}
          onSearchChange={handleGlobalSearch}
          onToggleSidebar={() => setMobileMenuOpen(true)}
          onRefresh={handleRefreshCurrent}
          isRefreshing={isRefreshing}
          onLogout={handleLogout}
          notifications={notifications}
        />

        <main className="flex-1 px-4 sm:px-5 py-3 max-w-[1440px] w-full mx-auto space-y-3">
          {/* Top Greeting Bar */}
          {activeSection === 'dashboard' && (
            <div className="relative overflow-hidden rounded-2xl px-1 py-0.5">
              {/* Soft botanical leaf accent on right matching reference design */}
              <svg
                aria-hidden="true"
                viewBox="0 0 260 110"
                className="pointer-events-none hidden md:block absolute right-0 -top-4 w-[240px] h-[100px] opacity-35"
              >
                <g fill="#7FA47E" fillOpacity="0.42">
                  <path d="M185 10 C205 0, 232 10, 240 28 C218 32, 194 26, 185 10 Z" />
                  <path d="M210 38 C230 20, 255 24, 260 44 C238 52, 218 50, 210 38 Z" />
                  <path d="M168 48 C184 30, 206 32, 212 52 C192 58, 176 58, 168 48 Z" />
                  <path d="M225 68 C242 52, 258 58, 258 76 C242 82, 228 80, 225 68 Z" />
                </g>
                <path
                  d="M250 -2 C230 28, 212 60, 196 98"
                  stroke="#5C815D"
                  strokeWidth="1.6"
                  fill="none"
                  strokeOpacity="0.45"
                />
              </svg>
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="font-heading text-[21px] sm:text-[23px] font-extrabold text-[#1E241E] tracking-tight leading-tight">
                    Welcome back, {adminFirstName}! <span aria-hidden="true">👋</span>
                  </h1>
                  <p className="text-[11.5px] text-[#6E6A63] mt-0.5">
                    Here&apos;s what&apos;s happening with your print shop today.
                  </p>
                </div>

                {/* Date Range Dropdown */}
                <div className="relative self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setRangeMenuOpen((p) => !p)}
                    className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-xl bg-white/95 border border-[#E6E1D8] hover:border-[#164B36]/40 text-[11.5px] font-semibold text-[#252525] shadow-sm transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#164B36]" />
                    <span>{DATE_RANGE_LABELS[dateRange]}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#77736D]" />
                  </button>
                  {rangeMenuOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-36 bg-white rounded-xl border border-[#EAE5DC] shadow-card py-1 z-30">
                      {(['7D', '30D', '3M', '1Y'] as DateRangeKey[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setDateRange(key);
                            setRangeMenuOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 text-[11.5px] font-medium hover:bg-[#F3F6EF] ${
                            dateRange === key
                              ? 'text-[#164B36] font-bold bg-[#EEF6F0]'
                              : 'text-[#3F433E]'
                          }`}
                        >
                          {DATE_RANGE_LABELS[key]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── SECTION: DASHBOARD ───────────────────────────────────── */}
          {activeSection === 'dashboard' && (
            <div className="space-y-3">
              {/* Row 1: 4 Pastel KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                <StatCard
                  label="Total Orders"
                  value={analytics.totalOrders.toLocaleString('en-IN')}
                  growth={analytics.ordersGrowth}
                  icon={ShoppingBag}
                  tone="mint"
                  sparkData={analytics.sparkOrders}
                  onClick={() => handleSelectSection('orders')}
                />
                <StatCard
                  label="Total Revenue"
                  value={`₹${analytics.totalRevenue.toLocaleString('en-IN')}`}
                  growth={analytics.revenueGrowth}
                  icon={IndianRupee}
                  tone="orange"
                  sparkData={analytics.sparkRevenue}
                  onClick={() => handleSelectSection('analytics')}
                />
                <StatCard
                  label="Total Customers"
                  value={analytics.totalCustomers.toLocaleString('en-IN')}
                  growth={analytics.customersGrowth}
                  icon={Users}
                  tone="sage"
                  sparkData={analytics.sparkCustomers}
                  onClick={() => handleSelectSection('customers')}
                />
                <StatCard
                  label="Total Products"
                  value={analytics.totalProducts.toLocaleString('en-IN')}
                  growth={analytics.productsGrowth}
                  icon={Package}
                  tone="pink"
                  sparkData={analytics.sparkProducts}
                  onClick={() => handleSelectSection('products')}
                />
              </div>

              {/* Row 2: 3-Column Main Analytics */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
                <div className="lg:col-span-6">
                  <SalesChart
                    range={dateRange}
                    onRangeChange={setDateRange}
                    series={analytics.salesSeries}
                  />
                </div>
                <div className="lg:col-span-3">
                  <TopProducts
                    products={analytics.topProducts}
                    onViewAll={() => handleSelectSection('products')}
                  />
                </div>
                <div className="lg:col-span-3">
                  <RecentOrders
                    orders={recentOrders}
                    onViewAll={() => handleSelectSection('orders')}
                    onSelectOrder={openOrderModal}
                  />
                </div>
              </div>

              {/* Row 3: 3-Column Bottom Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 items-stretch">
                <UserInsights
                  returningPct={analytics.userInsights.returningPct}
                  newPct={analytics.userInsights.newPct}
                  returningCount={analytics.userInsights.returningCount}
                  newCount={analytics.userInsights.newCount}
                />
                <RevenueBreakdown items={analytics.revenueBreakdown} />
                <div className="md:col-span-2 lg:col-span-1">
                  <ActivityFeed
                    activities={analytics.activities}
                    onViewAll={() => handleSelectSection('orders')}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── SECTION: ORDERS ──────────────────────────────────────── */}
          {activeSection === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
                    Orders &amp; Payments
                  </h1>
                  <p className="text-xs text-[#6E6A63]">
                    Manage live MongoDB orders, payment verification, and courier tracking.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => {
                      const next = e.target.value;
                      setOrderStatusFilter(next);
                      void loadOrdersPage(1, next, globalSearch);
                    }}
                    className="h-10 px-3.5 rounded-xl bg-white border border-[#EAE5DC] text-xs font-semibold outline-none focus:border-[#164B36]"
                  >
                    <option value="all">All Statuses ({ordersTotalAll})</option>
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st} ({statusCounts[st] || 0})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Compact Color-Coded Pipeline Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {ORDER_STATUSES.map((st) => {
                  const selected = orderStatusFilter === st;
                  const dotColor =
                    st === 'Delivered'
                      ? 'bg-emerald-500'
                      : st === 'Shipped'
                      ? 'bg-sky-500'
                      : st === 'Quality Check'
                      ? 'bg-violet-500'
                      : st === 'Glass Mounting'
                      ? 'bg-cyan-500'
                      : st === 'Custom Joinery'
                      ? 'bg-indigo-500'
                      : st === 'Printing'
                      ? 'bg-amber-500'
                      : 'bg-[#164B36]';
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        const next = selected ? 'all' : st;
                        setOrderStatusFilter(next);
                        void loadOrdersPage(1, next, globalSearch);
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        selected
                          ? 'bg-[#164B36] text-white border-[#164B36] shadow-sm'
                          : 'bg-white text-[#252525] border-[#EAE5DC] hover:border-[#164B36]/40 hover:shadow-soft'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            selected ? 'bg-[#E9A52D]' : dotColor
                          }`}
                        />
                        <span
                          className={`text-[10px] font-bold uppercase truncate ${
                            selected ? 'text-white/85' : 'text-[#77736D]'
                          }`}
                        >
                          {st}
                        </span>
                      </span>
                      <span className="text-xl font-extrabold mt-1 block">
                        {statusCounts[st] || 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="bg-white rounded-2xl border border-[#EAE5DC] overflow-x-auto shadow-[0_2px_10px_rgba(22,75,54,0.03)]">
                {filteredOrders.length === 0 ? (
                  <p className="text-xs text-[#77736D] py-14 text-center">
                    No matching orders found.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs min-w-[820px]">
                    <thead className="bg-[#FAF8F4] border-b border-[#EAE5DC] text-[10.5px] uppercase tracking-wider text-[#6E6A63]">
                      <tr>
                        <th className="py-3.5 px-4">Order &amp; Items</th>
                        <th className="py-3.5 px-4">Customer &amp; Location</th>
                        <th className="py-3.5 px-4">Amount &amp; Method</th>
                        <th className="py-3.5 px-4">Payment</th>
                        <th className="py-3.5 px-4">Order Stage</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2EEE6]">
                      {filteredOrders.map((o) => {
                        const firstItem = o.items[0];
                        const itemCount = o.items.reduce((s, it) => s + (it.quantity || 1), 0);
                        const hasCustom = o.items.some((it) => it.isCustom);
                        const payStatus = o.payment?.status || 'Paid';
                        const payTone =
                          payStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : payStatus === 'Failed'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : payStatus === 'Refunded'
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200';
                        const stageTone =
                          o.status === 'Delivered'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : o.status === 'Shipped'
                            ? 'bg-sky-50 text-sky-800 border-sky-200'
                            : o.status === 'Printing'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-[#EEF6F0] text-[#164B36] border-[#CFE0CE]';
                        return (
                          <tr
                            key={o.id}
                            onClick={() => openOrderModal(o)}
                            className="hover:bg-[#FAF8F4]/80 transition-colors cursor-pointer"
                          >
                            <td className="py-3.5 px-4 align-middle">
                              <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#EAE5DC] bg-[#F5F2EC] shrink-0">
                                  <img
                                    src={firstItem?.image || '/images/frames/walnut-front.jpg'}
                                    alt={firstItem?.name || o.id}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-extrabold text-[#164B36] text-[12.5px]">
                                      {o.id}
                                    </span>
                                    {hasCustom && (
                                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-[#E8F0DB] text-[#164B36]">
                                        Custom
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[11px] text-[#5A5752] block truncate max-w-[180px]">
                                    {firstItem?.name || 'Frame Order'}
                                    {itemCount > 1 ? ` · ${itemCount} items` : ''}
                                  </span>
                                  <span className="text-[10px] text-[#8E8A82]">{o.date}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 align-middle">
                              <span className="font-bold text-[#252525] block">
                                {o.customer.fullName}
                              </span>
                              <span className="text-[11px] text-[#5A5752] block">
                                {o.customer.phone}
                              </span>
                              <span className="text-[10.5px] text-[#8E8A82] block">
                                {o.customer.city}, {o.customer.state} – {o.customer.postalCode}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 align-middle">
                              <span className="text-sm font-extrabold text-[#164B36] block">
                                ₹{o.total.toLocaleString('en-IN')}
                              </span>
                              <span className="text-[10.5px] text-[#5A5752] block">
                                {o.payment?.methodLabel || o.paymentMethod}
                              </span>
                              {(o.payment?.paymentId || o.paymentId) && (
                                <span className="text-[9.5px] font-mono text-[#8E8A82] block truncate max-w-[150px]">
                                  {o.payment?.paymentId || o.paymentId}
                                </span>
                              )}
                            </td>
                            <td
                              className="py-3.5 px-4 align-middle"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                value={payStatus}
                                onChange={(e) =>
                                  void handleUpdateOrder(o.id, {
                                    paymentStatus: e.target.value as PaymentStatus,
                                  })
                                }
                                className={`border rounded-full px-2.5 py-1 text-[11px] font-bold outline-none cursor-pointer ${payTone}`}
                              >
                                {PAYMENT_STATUSES.map((ps) => (
                                  <option key={ps} value={ps}>
                                    {ps}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td
                              className="py-3.5 px-4 align-middle"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                value={o.status}
                                onChange={(e) =>
                                  void handleUpdateOrder(o.id, {
                                    status: e.target.value as OrderStatus,
                                  })
                                }
                                className={`border rounded-full px-2.5 py-1 text-[11px] font-bold outline-none cursor-pointer ${stageTone}`}
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td
                              className="py-3.5 px-4 align-middle text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => openOrderModal(o)}
                                className="px-2.5 h-8 rounded-lg bg-[#EEF6F0] hover:bg-[#164B36] text-[#164B36] hover:text-white font-bold text-[11px] inline-flex items-center gap-1 mr-1.5 transition-colors"
                                title="View full details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => setInvoiceOrder(o)}
                                className="p-1.5 h-8 w-8 rounded-lg border border-[#EAE5DC] hover:border-[#164B36] hover:bg-[#EEF6F0] text-[#164B36] inline-flex items-center justify-center mr-1.5 align-middle transition-colors"
                                title="View & Print A4 Invoice"
                              >
                                <FileText className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteOrder(o.id)}
                                className="p-1.5 h-8 w-8 rounded-lg border border-red-200 hover:bg-red-50 text-red-600 inline-flex items-center justify-center align-middle"
                                title="Delete order"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <AdminPaginationBar
                page={ordersPage}
                totalPages={ordersTotalPages}
                total={ordersTotal}
                limit={ORDERS_PER_PAGE}
                itemLabel="orders"
                isLoading={isRefreshing}
                onPageChange={(next) => void loadOrdersPage(next, orderStatusFilter, globalSearch)}
              />
            </div>
          )}

          {/* ── SECTION: PRODUCTS ────────────────────────────────────── */}
          {activeSection === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
                    Products Catalog
                  </h1>
                  <p className="text-xs text-[#6E6A63]">
                    {productsTotal} products synced with MongoDB · Cloudinary uploads enabled.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={productCategoryFilter}
                    onChange={(e) => {
                      const next = e.target.value;
                      setProductCategoryFilter(next);
                      void loadProductsPage(1, next, globalSearch);
                    }}
                    className="h-10 px-3 rounded-xl bg-white border border-[#EAE5DC] text-xs font-semibold outline-none focus:border-[#164B36]"
                  >
                    <option value="all">All Categories</option>
                    {categorySummaries.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({c.count})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={openCreateProduct}
                    className="h-10 px-4 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Product
                  </button>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#EAE5DC] p-12 text-center text-xs text-[#77736D]">
                  No matching products found.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((p) => {
                    const photoCount = Array.isArray(p.images) && p.images.length > 0 ? p.images.length : 1;
                    const discountPct =
                      p.originalPrice > p.price
                        ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
                        : 0;
                    return (
                      <div
                        key={p.id}
                        className="bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_2px_10px_rgba(22,75,54,0.03)] flex flex-col justify-between gap-3 hover:shadow-card transition-shadow"
                      >
                        <div>
                          <div
                            className={`relative aspect-[4/3] rounded-xl overflow-hidden mb-3 border border-[#F2EEE6] ${
                              p.image.startsWith('/images/frames/') ? 'bg-white p-2' : 'bg-[#F5F2EC]'
                            }`}
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              className={`w-full h-full ${
                                p.image.startsWith('/images/frames/') ? 'object-contain' : 'object-cover'
                              }`}
                            />
                            {p.badge && (
                              <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#E9A52D] text-white text-[10px] font-bold">
                                {p.badge}
                              </span>
                            )}
                            <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-sm text-white text-[9.5px] font-semibold inline-flex items-center gap-1">
                              <Images className="w-3 h-3" />
                              {photoCount}
                            </span>
                          </div>
                          <span className="text-[10px] font-bold uppercase text-[#315B3C]">
                            {p.category} · {p.size}
                          </span>
                          <h3 className="font-heading text-sm font-bold text-[#252525] mt-0.5 line-clamp-1">
                            {p.name}
                          </h3>
                          {(p.material || p.sku) && (
                            <p className="text-[10.5px] text-[#77736D] mt-0.5 truncate">
                              {[p.material, p.sku].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          <div className="flex items-baseline gap-2 mt-1 flex-wrap">
                            <span className="text-base font-extrabold text-[#164B36]">
                              ₹{p.price.toLocaleString('en-IN')}
                            </span>
                            <span className="text-xs text-[#8E8A82] line-through">
                              ₹{p.originalPrice.toLocaleString('en-IN')}
                            </span>
                            {discountPct > 0 && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                {discountPct}% OFF
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[#F2EEE6] flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-1.5">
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
                            {typeof p.stockQty === 'number' && (
                              <span className="text-[10px] text-[#77736D] font-medium">
                                Qty: {p.stockQty}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProduct(p)}
                              className="p-1.5 rounded-lg border border-[#EAE5DC] hover:border-[#164B36] text-[#164B36]"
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
                    );
                  })}
                </div>
              )}

              <AdminPaginationBar
                page={productsPage}
                totalPages={productsTotalPages}
                total={productsTotal}
                limit={PRODUCTS_PER_PAGE}
                itemLabel="products"
                isLoading={isRefreshing}
                onPageChange={(next) =>
                  void loadProductsPage(next, productCategoryFilter, globalSearch)
                }
              />
            </div>
          )}

          {/* ── SECTION: CATEGORIES ──────────────────────────────────── */}
          {activeSection === 'categories' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
                    Categories Overview
                  </h1>
                  <p className="text-xs text-[#6E6A63]">
                    Grouped live from your MongoDB product catalog.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateProduct}
                  className="h-10 px-4 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white text-xs font-bold inline-flex items-center gap-1.5 self-start"
                >
                  <Plus className="w-4 h-4" />
                  Add Product in Category
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categorySummaries.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setProductCategoryFilter(cat.name);
                      handleSelectSection('products');
                      void loadProductsPage(1, cat.name, globalSearch);
                    }}
                    className="bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_2px_10px_rgba(22,75,54,0.03)] hover:border-[#164B36]/50 hover:shadow-card transition-all flex items-center gap-4 text-left"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#F5F2EC] border border-[#EAE5DC] shrink-0">
                      <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#315B3C]">
                        <FolderKanban className="w-3 h-3" />
                        <span>Category</span>
                      </div>
                      <h3 className="font-heading text-sm font-bold text-[#252525] truncate mt-0.5">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-[#6E6A63] mt-0.5">
                        {cat.count} products · {cat.inStock} in stock · avg ₹{cat.avgPrice}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#164B36] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── SECTION: CUSTOMERS ───────────────────────────────────── */}
          {activeSection === 'customers' && (() => {
            const pageBuyers = filteredCustomers.filter((c) => c.ordersCount > 0).length;
            const pageGoogle = filteredCustomers.filter((c) =>
              c.providers.some((p) => p.toLowerCase().includes('google'))
            ).length;
            const pageSpend = filteredCustomers.reduce((s, c) => s + (c.totalSpent || 0), 0);

            const avatarTones = [
              'bg-[#E6F4EC] text-[#164B36]',
              'bg-[#FEF3DC] text-[#9A5B0C]',
              'bg-[#E8F1FD] text-[#1D4ED8]',
              'bg-[#FCECF1] text-[#9F1239]',
            ];

            const formatJoined = (iso?: string) => {
              if (!iso) return '—';
              const d = new Date(iso);
              if (Number.isNaN(d.getTime())) return '—';
              return d.toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              });
            };

            return (
              <div className="space-y-4">
                {/* Header + Search Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E] flex items-center gap-2">
                      <span>Customers</span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EEF6F0] text-[#164B36] border border-[#CFE0CE]">
                        {customersTotal}
                      </span>
                    </h1>
                    <p className="text-xs text-[#6E6A63]">
                      Registered Google &amp; email shoppers with contact info, orders, and roles.
                    </p>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void loadCustomersPage(1, customerSearch);
                    }}
                    className="flex items-center gap-2 w-full sm:w-auto"
                  >
                    <div className="relative flex-1 sm:w-72">
                      <Search className="w-4 h-4 text-[#8E8A82] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                        placeholder="Search name, email or phone..."
                        className="w-full h-10 pl-10 pr-8 rounded-xl bg-white border border-[#EAE5DC] text-xs outline-none focus:border-[#164B36] shadow-[0_1px_4px_rgba(22,75,54,0.03)]"
                      />
                      {customerSearch && (
                        <button
                          type="button"
                          onClick={() => {
                            setCustomerSearch('');
                            void loadCustomersPage(1, '');
                          }}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8E8A82] hover:text-[#252525]"
                          title="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="h-10 px-4 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white text-xs font-bold shrink-0 transition-colors"
                    >
                      Search
                    </button>
                  </form>
                </div>

                {/* Compact KPI Summary Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    {
                      label: 'Total Registered',
                      value: customersTotal.toLocaleString('en-IN'),
                      sub: `Showing ${filteredCustomers.length} on page`,
                      icon: Users,
                      iconBg: 'bg-[#E6F4EC] text-[#164B36]',
                    },
                    {
                      label: 'Active Buyers',
                      value: pageBuyers.toString(),
                      sub: 'Placed 1+ orders (page)',
                      icon: UserCheck,
                      iconBg: 'bg-emerald-50 text-emerald-700',
                    },
                    {
                      label: 'Google Sign-ins',
                      value: pageGoogle.toString(),
                      sub: 'Verified Google accounts',
                      icon: ShieldCheck,
                      iconBg: 'bg-sky-50 text-sky-700',
                    },
                    {
                      label: 'Customer Spend',
                      value: `₹${pageSpend.toLocaleString('en-IN')}`,
                      sub: 'Lifetime spend (page)',
                      icon: IndianRupee,
                      iconBg: 'bg-amber-50 text-amber-700',
                    },
                  ].map((kpi) => {
                    const KpiIcon = kpi.icon;
                    return (
                      <div
                        key={kpi.label}
                        className="bg-white rounded-2xl border border-[#EAE5DC] px-4 py-3 flex items-center gap-3 shadow-[0_2px_8px_rgba(22,75,54,0.03)]"
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.iconBg}`}
                        >
                          <KpiIcon className="w-[18px] h-[18px]" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10.5px] font-semibold text-[#77736D] block truncate">
                            {kpi.label}
                          </span>
                          <span className="text-lg font-extrabold text-[#1E241E] leading-tight block">
                            {kpi.value}
                          </span>
                          <span className="text-[10px] text-[#9A958C] block truncate">
                            {kpi.sub}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Styled Customers Table */}
                <div className="bg-white rounded-2xl border border-[#EAE5DC] overflow-x-auto shadow-[0_2px_10px_rgba(22,75,54,0.03)]">
                  {filteredCustomers.length === 0 ? (
                    <div className="py-14 text-center px-4">
                      <Users className="w-8 h-8 text-[#CFC9BE] mx-auto mb-2" />
                      <p className="text-sm font-bold text-[#252525]">No customers found</p>
                      <p className="text-xs text-[#77736D] mt-0.5">
                        Try clearing your search filter to view all registered shoppers.
                      </p>
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs min-w-[820px]">
                      <thead className="bg-[#FAF8F4] border-b border-[#EAE5DC] text-[10.5px] font-bold uppercase tracking-wider text-[#6E6A63]">
                        <tr>
                          <th className="py-3.5 px-4">Customer</th>
                          <th className="py-3.5 px-4">Contact &amp; Location</th>
                          <th className="py-3.5 px-4">Sign-in</th>
                          <th className="py-3.5 px-4">Addresses</th>
                          <th className="py-3.5 px-4">Orders &amp; Spend</th>
                          <th className="py-3.5 px-4">Role</th>
                          <th className="py-3.5 px-4 text-right">Quick Reach</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F2EEE6]">
                        {filteredCustomers.map((c, idx) => {
                          const tone = avatarTones[idx % avatarTones.length];
                          const cleanDigits = (c.phone || '').replace(/\D/g, '').slice(-10);
                          const waHref = cleanDigits
                            ? `https://wa.me/91${cleanDigits}?text=${encodeURIComponent(
                                `Hi ${c.name}, greetings from Om Frames!`
                              )}`
                            : null;
                          const isBuyer = c.ordersCount > 0;

                          return (
                            <tr
                              key={c.id}
                              className="hover:bg-[#FAF8F4]/80 transition-colors"
                            >
                              {/* Customer Avatar + Name + Email + Joined */}
                              <td className="py-3.5 px-4 align-middle">
                                <div className="flex items-center gap-3">
                                  <UserAvatar
                                    src={c.image}
                                    name={c.name}
                                    email={c.email}
                                    className={`w-10 h-10 rounded-full border border-[#EAE5DC] ${tone}`}
                                    textClassName="text-sm font-extrabold"
                                  />
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-[#1E241E] text-[12.5px] truncate max-w-[200px]">
                                        {c.name}
                                      </span>
                                      {isBuyer && (
                                        <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                          Buyer
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[11px] text-[#6E6A63] block truncate max-w-[220px]">
                                      {c.email}
                                    </span>
                                    <span className="text-[10px] text-[#9A958C] inline-flex items-center gap-1 mt-0.5">
                                      <Calendar className="w-2.5 h-2.5" />
                                      Joined {formatJoined(c.createdAt)}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* Contact & Location */}
                              <td className="py-3.5 px-4 align-middle">
                                {c.phone ? (
                                  <a
                                    href={`tel:${c.phone}`}
                                    className="font-semibold text-[#164B36] hover:underline inline-flex items-center gap-1"
                                  >
                                    <Phone className="w-3 h-3 text-[#315B3C]" />
                                    {c.phone}
                                  </a>
                                ) : (
                                  <span className="text-[11px] text-[#A39D93] italic">
                                    No phone added
                                  </span>
                                )}
                                {c.alternatePhone && (
                                  <span className="text-[10px] text-[#77736D] block mt-0.5">
                                    Alt: {c.alternatePhone}
                                  </span>
                                )}
                                {c.primaryLocation && (
                                  <span className="text-[10.5px] text-[#6E6A63] flex items-center gap-1 mt-0.5">
                                    <MapPin className="w-3 h-3 text-[#8E8A82] shrink-0" />
                                    <span className="truncate max-w-[160px]">
                                      {c.primaryLocation}
                                    </span>
                                  </span>
                                )}
                              </td>

                              {/* Sign-in Provider Pills */}
                              <td className="py-3.5 px-4 align-middle">
                                <div className="flex flex-wrap gap-1">
                                  {(c.providers.length > 0 ? c.providers : ['credentials']).map(
                                    (prov) => {
                                      const isGoogle = prov.toLowerCase().includes('google');
                                      return (
                                        <span
                                          key={prov}
                                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                            isGoogle
                                              ? 'bg-sky-50 text-sky-800 border-sky-200'
                                              : 'bg-[#FAF8F4] text-[#5A5752] border-[#E4DFD5]'
                                          }`}
                                        >
                                          <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                              isGoogle ? 'bg-sky-500' : 'bg-[#8E8A82]'
                                            }`}
                                          />
                                          {isGoogle ? 'Google' : 'Email'}
                                        </span>
                                      );
                                    }
                                  )}
                                </div>
                              </td>

                              {/* Addresses Count */}
                              <td className="py-3.5 px-4 align-middle">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${
                                    c.addressesCount > 0
                                      ? 'bg-[#EEF6F0] text-[#164B36] border-[#CFE0CE]'
                                      : 'bg-[#FAF8F4] text-[#8E8A82] border-[#EAE5DC]'
                                  }`}
                                >
                                  <MapPin className="w-3 h-3" />
                                  {c.addressesCount > 0
                                    ? `${c.addressesCount} saved`
                                    : 'None'}
                                </span>
                              </td>

                              {/* Orders & Lifetime Spend */}
                              <td className="py-3.5 px-4 align-middle">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`font-extrabold text-[13px] ${
                                      c.totalSpent > 0 ? 'text-[#164B36]' : 'text-[#8E8A82]'
                                    }`}
                                  >
                                    ₹{c.totalSpent.toLocaleString('en-IN')}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                      c.ordersCount > 0
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-[#F4F1EC] text-[#77736D]'
                                    }`}
                                  >
                                    {c.ordersCount} {c.ordersCount === 1 ? 'order' : 'orders'}
                                  </span>
                                </div>
                                {c.lastOrderDate && (
                                  <span className="text-[10px] text-[#8E8A82] block mt-0.5">
                                    Last order: {c.lastOrderDate}
                                  </span>
                                )}
                              </td>

                              {/* Role Toggle Pill */}
                              <td className="py-3.5 px-4 align-middle">
                                <button
                                  type="button"
                                  onClick={() => handleToggleRole(c)}
                                  title="Click to switch role between User and Admin"
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border transition-colors ${
                                    c.role === 'admin'
                                      ? 'bg-[#164B36] text-white border-[#164B36] hover:bg-[#113A2A]'
                                      : 'bg-white text-[#5A5752] border-[#DCD6CA] hover:border-[#164B36] hover:text-[#164B36]'
                                  }`}
                                >
                                  <ShieldCheck className="w-3 h-3" />
                                  {c.role}
                                </button>
                              </td>

                              {/* Quick Actions */}
                              <td className="py-3.5 px-4 align-middle text-right whitespace-nowrap">
                                <a
                                  href={`mailto:${c.email}`}
                                  title={`Email ${c.name}`}
                                  className="w-8 h-8 rounded-lg border border-[#EAE5DC] hover:border-[#164B36] hover:bg-[#EEF6F0] text-[#164B36] inline-flex items-center justify-center mr-1.5 transition-colors align-middle"
                                >
                                  <Mail className="w-3.5 h-3.5" />
                                </a>
                                {waHref && (
                                  <a
                                    href={waHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={`WhatsApp ${c.name}`}
                                    className="w-8 h-8 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 inline-flex items-center justify-center transition-colors align-middle"
                                  >
                                    <MessageCircle className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>

                <AdminPaginationBar
                  page={customersPage}
                  totalPages={customersTotalPages}
                  total={customersTotal}
                  limit={CUSTOMERS_PER_PAGE}
                  itemLabel="customers"
                  isLoading={isRefreshing}
                  onPageChange={(next) =>
                    void loadCustomersPage(next, customerSearch || globalSearch)
                  }
                />
              </div>
            );
          })()}

          {/* ── SECTION: ANALYTICS ───────────────────────────────────── */}
          {activeSection === 'analytics' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
                  Store Analytics
                </h1>
                <p className="text-xs text-[#6E6A63]">
                  Revenue performance, customer retention, and product mix from live orders.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-8">
                  <SalesChart
                    range={dateRange}
                    onRangeChange={setDateRange}
                    series={analytics.salesSeries}
                  />
                </div>
                <div className="lg:col-span-4">
                  <TopProducts
                    products={analytics.topProducts}
                    onViewAll={() => handleSelectSection('products')}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <UserInsights
                  returningPct={analytics.userInsights.returningPct}
                  newPct={analytics.userInsights.newPct}
                  returningCount={analytics.userInsights.returningCount}
                  newCount={analytics.userInsights.newCount}
                />
                <RevenueBreakdown items={analytics.revenueBreakdown} />
              </div>
            </div>
          )}

          {/* ── SECTION: MARKETING / COUPONS ─────────────────────────── */}
          {activeSection === 'marketing' && (
            <div className="space-y-4">
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
                  Marketing &amp; Coupons
                </h1>
                <p className="text-xs text-[#6E6A63]">
                  Create and toggle promotional discount codes applied at checkout.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <form
                  onSubmit={handleCreateCoupon}
                  className="lg:col-span-4 bg-white rounded-2xl border border-[#EAE5DC] p-6 shadow-[0_2px_10px_rgba(22,75,54,0.03)] space-y-4"
                >
                  <h3 className="font-heading text-sm font-bold text-[#164B36] uppercase tracking-wider">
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
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs font-bold uppercase outline-none focus:border-[#164B36]"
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
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs font-bold outline-none focus:border-[#164B36]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold block mb-1">Description</label>
                    <input
                      type="text"
                      value={newCouponDesc}
                      onChange={(e) => setNewCouponDesc(e.target.value)}
                      placeholder="Festive frame offer"
                      className="w-full h-10 px-3 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] text-xs outline-none focus:border-[#164B36]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full h-10 rounded-xl bg-[#164B36] hover:bg-[#113A2A] text-white text-xs font-bold transition-colors"
                  >
                    Create Coupon
                  </button>
                </form>

                <div className="lg:col-span-8 bg-white rounded-2xl border border-[#EAE5DC] p-6 shadow-[0_2px_10px_rgba(22,75,54,0.03)] space-y-3">
                  <h3 className="font-heading text-sm font-bold text-[#164B36] uppercase tracking-wider mb-2">
                    Stored Coupons ({coupons.length})
                  </h3>
                  {coupons.map((c) => (
                    <div
                      key={c.code}
                      className="p-4 rounded-xl bg-[#FAF8F4] border border-[#EAE5DC] flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <span className="text-sm font-extrabold text-[#164B36]">{c.code}</span>
                        <span className="ml-2 text-[#315B3C] font-bold">
                          {c.discountPercent}% OFF
                        </span>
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
            </div>
          )}

          {/* ── SECTION: OFFICIAL RATE CARD ──────────────────────────── */}
          {activeSection === 'rates' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
                    {STUDIO_INFO.labName}
                  </h1>
                  <p className="text-xs text-[#6E6A63]">{STUDIO_INFO.location}</p>
                </div>
                <Link
                  href="/catalog"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#164B36] text-white text-xs font-bold"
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
                    className="bg-white rounded-2xl border border-[#EAE5DC] overflow-hidden shadow-[0_2px_10px_rgba(22,75,54,0.03)]"
                  >
                    <div className="px-4 py-3 bg-[#164B36] text-white font-bold uppercase text-[11px]">
                      {group.title}
                    </div>
                    <div className="divide-y divide-[#EFEAE2]">
                      {group.rows.map((r) => (
                        <div key={r.size} className="px-4 py-2 flex justify-between">
                          <span>{r.size} in</span>
                          <span className="font-bold text-[#164B36]">
                            ₹{r.price.toLocaleString('en-IN')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="bg-white rounded-2xl border border-[#EAE5DC] overflow-hidden shadow-[0_2px_10px_rgba(22,75,54,0.03)]">
                  <div className="px-4 py-3 bg-[#164B36] text-white font-bold uppercase text-[11px]">
                    Acrylic Frames (Classic / Original)
                  </div>
                  <div className="divide-y divide-[#EFEAE2]">
                    {ACRYLIC_FRAME_PRICES.map((r) => (
                      <div key={r.size} className="px-4 py-2 flex justify-between">
                        <span>{r.size} in</span>
                        <span className="font-bold text-[#164B36]">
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

          {/* ── SECTION: SETTINGS ────────────────────────────────────── */}
          {activeSection === 'settings' && (
            <div className="space-y-4">
              <div>
                <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
                  Studio Settings
                </h1>
                <p className="text-xs text-[#6E6A63]">
                  Om Frames brand details, active integrations, and quick admin links.
                </p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-[#EAE5DC] p-6 shadow-[0_2px_10px_rgba(22,75,54,0.03)] space-y-4 text-xs">
                  <div className="flex items-center gap-2 text-[#164B36] font-bold text-sm">
                    <Store className="w-4 h-4" />
                    <span>Studio Profile</span>
                  </div>
                  <div className="space-y-2.5 text-[#3F433E]">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#164B36] shrink-0 mt-0.5" />
                      <span>{STUDIO_INFO.location}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-[#164B36] shrink-0" />
                      <span>+91 62653 03386 · 10:00 AM – 8:00 PM (IST)</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-[#164B36] shrink-0" />
                      <span>om.photography.2003@gmail.com</span>
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#F2EEE6] flex flex-wrap gap-2">
                    <Link
                      href="/"
                      className="px-3.5 py-2 rounded-xl bg-[#164B36] text-white font-semibold inline-flex items-center gap-1.5"
                    >
                      Open Storefront <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/contact"
                      className="px-3.5 py-2 rounded-xl bg-[#EEF6F0] text-[#164B36] font-semibold"
                    >
                      Contact Page
                    </Link>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#EAE5DC] p-6 shadow-[0_2px_10px_rgba(22,75,54,0.03)] space-y-3 text-xs">
                  <div className="flex items-center gap-2 text-[#164B36] font-bold text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Connected Services</span>
                  </div>
                  {[
                    { name: 'MongoDB Database', status: 'Connected' },
                    { name: 'Razorpay Live Checkout', status: 'Active' },
                    { name: 'Cloudinary Media CDN', status: 'Configured' },
                    { name: 'Gmail SMTP Notifications', status: 'Configured' },
                    { name: 'Google Sign-In (Domain)', status: 'Active' },
                  ].map((svc) => (
                    <div
                      key={svc.name}
                      className="flex items-center justify-between py-2 border-b last:border-b-0 border-[#F2EEE6]"
                    >
                      <span className="font-medium text-[#252525]">{svc.name}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        {svc.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* DETAILED ORDER MODAL */}
      <AdminOrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onOpenInvoice={(order) => setInvoiceOrder(order)}
        onUpdateOrder={handleUpdateOrder}
        onDeleteOrder={handleDeleteOrder}
      />

      {/* IN-PLACE A4 INVOICE POPUP */}
      <AdminInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />

      {/* MULTI-IMAGE PRODUCT CREATE / EDIT MODAL */}
      <ProductEditorModal
        isOpen={isProductModalOpen}
        editingProduct={editingProduct}
        onClose={() => setIsProductModalOpen(false)}
        onSaved={(msg) => {
          showToast('ok', msg);
          void loadProductsPage(productsPage, productCategoryFilter, globalSearch);
        }}
        onError={(msg) => showToast('err', msg)}
      />
    </div>
  );
}
