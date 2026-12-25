'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  AreaChart,
  Area,
} from 'recharts';
import {
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  Percent,
  Tag,
  PackageCheck,
  CreditCard,
  MapPin,
  Users,
  Layers,
  Award,
  Truck,
  RefreshCw,
} from 'lucide-react';
import { DashboardAnalytics, DateRangeKey } from '@/lib/admin-analytics';
import { SalesChart } from './SalesChart';
import { TopProducts } from './TopProducts';
import { UserInsights } from './UserInsights';
import { RevenueBreakdown } from './RevenueBreakdown';

interface AdminAnalyticsViewProps {
  analytics: DashboardAnalytics;
  dateRange: DateRangeKey;
  onRangeChange: (range: DateRangeKey) => void;
  onNavigate: (section: 'orders' | 'products' | 'customers') => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const AdminAnalyticsView: React.FC<AdminAnalyticsViewProps> = ({
  analytics,
  dateRange,
  onRangeChange,
  onNavigate,
  onRefresh,
  isRefreshing,
}) => {
  const ext = analytics.extended;

  const kpis = [
    {
      label: 'Gross Revenue',
      value: `₹${analytics.totalRevenue.toLocaleString('en-IN')}`,
      sub: `${ext?.paidOrdersCount ?? analytics.totalOrders} paid orders`,
      icon: IndianRupee,
      tint: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Avg. Order Value',
      value: `₹${(ext?.aov ?? 0).toLocaleString('en-IN')}`,
      sub: `${ext?.unitsSold ?? 0} total units sold`,
      icon: ShoppingBag,
      tint: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Buyer Conversion',
      value: `${ext?.conversionRate ?? 0}%`,
      sub: `${analytics.totalCustomers} registered users`,
      icon: TrendingUp,
      tint: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Repeat Buyer Rate',
      value: `${ext?.repeatBuyerRate ?? 0}%`,
      sub: `${analytics.userInsights.returningCount} returning buyers`,
      icon: Percent,
      tint: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Fulfillment Rate',
      value: `${ext?.fulfillmentRate ?? 0}%`,
      sub: `${ext?.deliveredOrdersCount ?? 0} delivered · ${ext?.pendingOrdersCount ?? 0} open`,
      icon: Truck,
      tint: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Discounts Applied',
      value: `₹${(ext?.totalDiscounts ?? 0).toLocaleString('en-IN')}`,
      sub: `${ext?.couponsUsedCount ?? 0} coupon orders`,
      icon: Tag,
      tint: 'bg-rose-50 text-rose-600',
    },
  ];

  const orderStatusFunnel = ext?.orderStatusFunnel || [];
  const paymentMethods = ext?.paymentMethods || [];
  const topLocations = ext?.topLocations || [];
  const customerGrowth = ext?.customerGrowthSeries || [];
  const categoryPerformance = ext?.categoryPerformance || [];
  const topCustomers = ext?.topCustomers || [];
  const totalPayOrders = paymentMethods.reduce((s, m) => s + m.count, 0);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-[#1E241E]">
            Store Analytics
          </h1>
          <p className="text-xs text-[#6E6A63]">
            Comprehensive live revenue, fulfillment, payment, customer, and category intelligence.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="h-9 px-4 rounded-xl bg-white hover:bg-[#EEF6F0] border border-[#EAE5DC] hover:border-[#164B36] text-[#164B36] text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors disabled:opacity-60 w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Refreshing…' : 'Refresh Live Data'}</span>
        </button>
      </div>

      {/* 6 Executive KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-[#EAE5DC] p-3.5 shadow-[0_2px_8px_rgba(22,75,54,0.03)] flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-semibold text-[#6E6A63] truncate">
                  {kpi.label}
                </span>
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${kpi.tint}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-extrabold text-[#1E241E] leading-tight">
                  {kpi.value}
                </p>
                <p className="text-[10px] text-[#8E8A82] mt-0.5 truncate">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Sales Trend + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <SalesChart
            range={dateRange}
            onRangeChange={onRangeChange}
            series={analytics.salesSeries}
          />
        </div>
        <div className="lg:col-span-4">
          <TopProducts
            products={analytics.topProducts}
            onViewAll={() => onNavigate('products')}
          />
        </div>
      </div>

      {/* Row 3: Order Status Pipeline + Payment Methods Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Order Status Bar Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#164B36]" />
              <h3 className="text-[14px] font-bold text-[#252525]">Order Status Pipeline</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="text-[11px] font-bold text-[#164B36] hover:underline"
            >
              Manage Orders →
            </button>
          </div>

          <div className="w-full h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={orderStatusFunnel}
                margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fontSize: 10, fill: '#6E6A63' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#6E6A63' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val) => [`${Number(val ?? 0)} orders`, 'Count']}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E6E1D8',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={38}>
                  {orderStatusFunnel.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5 mt-3 pt-2.5 border-t border-[#F2EEE6]">
            {orderStatusFunnel.map((s) => (
              <div key={s.status} className="text-center">
                <span className="text-[9.5px] font-semibold text-[#77736D] block truncate">
                  {s.shortLabel}
                </span>
                <span className="text-xs font-extrabold" style={{ color: s.color }}>
                  {s.count} ({s.pct}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Methods Mix */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#164B36]" />
              <h3 className="text-[14px] font-bold text-[#252525]">Payment Methods</h3>
            </div>
            <span className="text-[10.5px] font-semibold text-[#77736D]">
              {totalPayOrders} transactions
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 flex-1">
            <div className="w-[155px] h-[155px] shrink-0 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethods.map((m) => ({
                      ...m,
                      chartVal: m.count > 0 ? m.count : 1,
                    }))}
                    dataKey="chartVal"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={68}
                    stroke="#fff"
                    strokeWidth={2}
                  >
                    {paymentMethods.map((m, idx) => (
                      <Cell key={idx} fill={m.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val, _n, props) => {
                      const row = props?.payload as { name: string; count: number; revenue: number };
                      return [
                        `${row?.count ?? val} orders · ₹${(row?.revenue ?? 0).toLocaleString('en-IN')}`,
                        row?.name || 'Method',
                      ];
                    }}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E6E1D8',
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-lg font-extrabold text-[#164B36]">{totalPayOrders}</span>
                <span className="text-[9.5px] font-semibold text-[#77736D]">Total</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5 text-xs">
              {paymentMethods.map((m) => (
                <div key={m.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-[#343833]">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: m.color }}
                      />
                      {m.name}
                    </span>
                    <span className="font-bold text-[#1E241E]">
                      {m.pct}% · ₹{m.revenue.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#F2EEE6] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(m.count > 0 ? 6 : 0, m.pct)}%`, backgroundColor: m.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Customer Signup Growth + User Insights + Revenue Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4">
        {/* Customer Signup Growth */}
        <div className="xl:col-span-5 bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_6px_rgba(22,75,54,0.03)] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#164B36]" />
              <h3 className="text-[14px] font-bold text-[#252525]">Customer Growth</h3>
            </div>
            <span className="text-[10.5px] font-semibold text-[#77736D]">Last 30 Days</span>
          </div>
          <div className="w-full h-[145px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={customerGrowth}
                margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="custGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: '#77736D' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: '#77736D' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val, name) => [
                    Number(val ?? 0),
                    name === 'total' ? 'Total Users' : 'New Signups',
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E6E1D8',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="#2563EB"
                  strokeWidth={2.2}
                  fill="url(#custGrowthGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-3">
          <UserInsights
            returningPct={analytics.userInsights.returningPct}
            newPct={analytics.userInsights.newPct}
            returningCount={analytics.userInsights.returningCount}
            newCount={analytics.userInsights.newCount}
          />
        </div>

        <div className="xl:col-span-4">
          <RevenueBreakdown items={analytics.revenueBreakdown} />
        </div>
      </div>

      {/* Row 5: Top Locations + Top Spending Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Geographic Demand */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_6px_rgba(22,75,54,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#164B36]" />
              <h3 className="text-[14px] font-bold text-[#252525]">Sales by City &amp; State</h3>
            </div>
            <span className="text-[10.5px] font-semibold text-[#77736D]">Top locations</span>
          </div>

          {topLocations.length === 0 ? (
            <p className="text-xs text-[#77736D] py-10 text-center">
              Location data will populate automatically as orders come in.
            </p>
          ) : (
            <div className="w-full h-[195px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topLocations}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE2" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: '#77736D' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="location"
                    width={130}
                    tick={{ fontSize: 10.5, fill: '#343833' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val, _n, props) => {
                      const row = props?.payload as { orders: number; revenue: number };
                      return [
                        `₹${(row?.revenue ?? val ?? 0).toLocaleString('en-IN')} (${row?.orders ?? 0} orders)`,
                        'Revenue',
                      ];
                    }}
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #E6E1D8',
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="revenue" fill="#164B36" radius={[0, 8, 8, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Top Spending Customers Leaderboard */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#EAE5DC] p-4 shadow-[0_1px_6px_rgba(22,75,54,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#E9A52D]" />
              <h3 className="text-[14px] font-bold text-[#252525]">Top Customers</h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('customers')}
              className="text-[11px] font-bold text-[#164B36] hover:underline"
            >
              View All →
            </button>
          </div>

          {topCustomers.length === 0 ? (
            <p className="text-xs text-[#77736D] py-10 text-center">No customers registered yet.</p>
          ) : (
            <div className="space-y-2.5">
              {topCustomers.map((c, idx) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAF8F4] border border-[#F0ECE4]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[#164B36] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                      {(c.name || c.email || 'U').trim().charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1E241E] truncate">
                        #{idx + 1} · {c.name}
                      </p>
                      <p className="text-[10px] text-[#77736D] truncate">{c.email}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-extrabold text-[#164B36]">
                      ₹{c.totalSpent.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-[#77736D]">
                      {c.ordersCount} {c.ordersCount === 1 ? 'order' : 'orders'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 6: Category Performance & Inventory Health */}
      <div className="bg-white rounded-2xl border border-[#EAE5DC] overflow-hidden shadow-[0_1px_6px_rgba(22,75,54,0.03)]">
        <div className="px-4 py-3.5 border-b border-[#F2EEE6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#164B36]" />
            <h3 className="text-[14px] font-bold text-[#252525]">
              Category Performance &amp; Inventory Health
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <PackageCheck className="w-3 h-3" />
              {ext?.totalInventoryInStock ?? 0} In Stock
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              {ext?.totalInventoryOutOfStock ?? 0} Out of Stock
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F4] text-[#5A5752] border border-[#EAE5DC]">
              Avg Price: ₹{(ext?.avgProductPrice ?? 0).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[600px]">
            <thead className="bg-[#FAF8F4] border-b border-[#EAE5DC] text-[10.5px] font-bold uppercase tracking-wider text-[#6E6A63]">
              <tr>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Catalog Items</th>
                <th className="py-2.5 px-4">In Stock</th>
                <th className="py-2.5 px-4">Avg Price</th>
                <th className="py-2.5 px-4">Units Sold</th>
                <th className="py-2.5 px-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EEE6]">
              {categoryPerformance.map((cat) => {
                const stockPct =
                  cat.productsCount > 0 ? Math.round((cat.inStock / cat.productsCount) * 100) : 0;
                return (
                  <tr key={cat.name} className="hover:bg-[#FAF8F4]/70">
                    <td className="py-2.5 px-4 font-bold text-[#1E241E]">{cat.name}</td>
                    <td className="py-2.5 px-4 text-[#5A5752]">{cat.productsCount}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-[#EFEAE2] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${stockPct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#343833]">
                          {cat.inStock}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-[#5A5752]">
                      ₹{cat.avgPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-4 font-bold text-[#164B36]">{cat.unitsSold}</td>
                    <td className="py-2.5 px-4 text-right font-extrabold text-[#164B36]">
                      ₹{cat.revenue.toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
