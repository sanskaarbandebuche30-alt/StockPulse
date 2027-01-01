import React from "react";
import {
  IndianRupee,
  Package,
  AlertTriangle,
  Receipt,
  Clock,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import StatCard from "../components/StatCard";
import AiAdvisor from "../components/AiAdvisor";
import { weeklySalesData } from "../data/mockData";

export default function Dashboard({ products, invoices, setActiveTab }) {
  const totalRevenue = invoices.reduce((sum, inv) => sum + inv.total, 0);
  const lowStockItems = products.filter((p) => p.stock <= p.minStock);
  const outOfStockCount = products.filter((p) => p.stock === 0).length;

  // Estimated stock-out days based on dailyAvgSale
  const urgentItems = [...products]
    .map((p) => ({
      ...p,
      daysLeft:
        p.dailyAvgSale > 0 ? Math.floor(p.stock / p.dailyAvgSale) : 99,
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Gemini AI Smart Restock Advisor */}
      <AiAdvisor products={products} invoices={invoices} />

      {/* Top 4 Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString("en-IN", {
            maximumFractionDigits: 0,
          })}`}
          subtitle="From all generated invoices"
          icon={IndianRupee}
          color="emerald"
        />
        <StatCard
          title="Total Products"
          value={products.length}
          subtitle={`${products.reduce((s, p) => s + p.stock, 0)} total units in stock`}
          icon={Package}
          color="indigo"
        />
        <StatCard
          title="Low-Stock Alerts"
          value={lowStockItems.length}
          subtitle={`${outOfStockCount} out of stock`}
          icon={AlertTriangle}
          color={lowStockItems.length > 0 ? "rose" : "emerald"}
        />
        <StatCard
          title="Invoices Generated"
          value={invoices.length}
          subtitle="Click Billing & POS to add"
          icon={Receipt}
          color="amber"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Weekly Sales Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-xs backdrop-blur-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Weekly Sales Overview
              </h3>
              <p className="text-xs text-slate-500">
                Revenue trend over the last 7 days
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              +14.2% this week
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklySalesData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <Tooltip
                  formatter={(value) => [`₹${value}`, "Sales"]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fill="url(#salesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Estimated Stock-Out Prediction */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-xs backdrop-blur-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Stock-Out Forecast
              </h3>
              <p className="text-xs text-slate-500">
                Based on avg. daily sales
              </p>
            </div>
            <Clock className="h-5 w-5 text-amber-500" />
          </div>

          <div className="flex-1 space-y-3">
            {urgentItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    Stock: <span className="font-medium">{item.stock}</span> / Min: {item.minStock}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    item.stock === 0
                      ? "bg-rose-100 text-rose-700"
                      : item.daysLeft <= 3
                      ? "bg-amber-100 text-amber-700"
                      : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  {item.stock === 0 ? "Out Now" : `~${item.daysLeft}d left`}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => setActiveTab("alerts")}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
          >
            Manage Low Stock
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}