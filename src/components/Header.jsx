import React, { useState } from "react";
import {
  Menu,
  Search,
  Bell,
  ScanLine,
  LogOut,
  ChevronDown,
} from "lucide-react";

const titles = {
  dashboard: { title: "Executive Dashboard", sub: "Live store sales, stock health & AI insights" },
  inventory: { title: "Inventory Management", sub: "Manage grocery products & real-time stock" },
  billing: { title: "Billing & POS", sub: "Create GST bills with preview, print & PDF" },
  alerts: { title: "Low-Stock Alerts", sub: "Reorder levels & supplier purchase orders" },
  invoices: { title: "Invoice History", sub: "View, print or download past bills" },
};

export default function Header({
  activeTab,
  setActiveTab,
  lowStockCount,
  searchQuery,
  setSearchQuery,
  onMenuClick,
  onOpenScanner,
  user,
  onLogout,
  dbReady,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const current = titles[activeTab] || titles.dashboard;
  const initials =
    user?.initials ||
    (user?.name || "U")
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <header className="sticky top-0 z-10 flex h-18 items-center justify-between gap-3 border-b border-emerald-200/70 bg-white/80 px-4 backdrop-blur-xl sm:px-6">
      {/* Left: Menu + Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-bold text-slate-900 sm:text-lg">
              {current.title}
            </h2>
            <span
              title={dbReady ? "Connected to Firebase Firestore" : "Connecting..."}
              className={`hidden items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold sm:inline-flex ${
                dbReady
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dbReady ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
                }`}
              />
              {dbReady ? "Live" : "Syncing"}
            </span>
          </div>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {current.sub}
          </p>
        </div>
      </div>

      {/* Right: Search + Scan + Alerts + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="relative hidden md:block">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search item or SKU..."
            className="w-52 rounded-xl border border-emerald-200/80 bg-white/90 py-2 pr-3 pl-9 text-xs outline-none transition focus:w-64 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        {/* Scan SKU moved neatly to Header */}
        <button
          onClick={onOpenScanner}
          title="Scan QR / Barcode"
          className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
        >
          <ScanLine className="h-4 w-4" />
          <span className="hidden sm:inline">Scan SKU</span>
        </button>

        {/* Alerts Bell */}
        <button
          onClick={() => setActiveTab("alerts")}
          className="relative rounded-xl border border-emerald-200/80 bg-white/90 p-2 text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700"
          title="Low-Stock Alerts"
        >
          <Bell className="h-4.5 w-4.5" />
          {lowStockCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {lowStockCount}
            </span>
          )}
        </button>

        {/* Polished Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-white/90 py-1 pr-2.5 pl-1.5 transition hover:border-emerald-300 hover:bg-emerald-50/50"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 text-xs font-bold text-white">
              {initials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-bold leading-tight text-slate-800">
                {user?.name || "User"}
              </p>
              <p className="text-[10px] font-semibold text-emerald-700">
                {user?.role || "Staff"}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {profileOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setProfileOpen(false)}
              />
              <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-2xl border border-emerald-100 bg-white p-1.5 shadow-xl shadow-emerald-900/10">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="text-xs font-bold text-slate-900">{user?.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Role: {user?.role}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}