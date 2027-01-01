import React from "react";
import {
  LayoutDashboard,
  Package,
  Receipt,
  AlertTriangle,
  FileText,
  Boxes,
  X,
  ShieldCheck,
} from "lucide-react";

const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "inventory", label: "Inventory", icon: Package },
  { id: "billing", label: "Billing & POS", icon: Receipt },
  { id: "alerts", label: "Low-Stock Alerts", icon: AlertTriangle, showBadge: true },
  { id: "invoices", label: "Invoice History", icon: FileText },
];

export default function Sidebar({
  activeTab,
  setActiveTab,
  lowStockCount,
  isOpen,
  setIsOpen,
}) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-emerald-950/30 backdrop-blur-xs lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-68 flex-col border-r border-emerald-200/70 bg-white/85 shadow-sm shadow-emerald-900/5 backdrop-blur-xl transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-18 items-center justify-between border-b border-emerald-100/90 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-200">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                Stock<span className="text-emerald-600">Pulse</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-emerald-700/70">
                SmartMart OS
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-emerald-50 hover:text-emerald-700 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 overflow-y-auto px-3.5 py-5">
          <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Main Menu
          </p>
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`group relative flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-200/80"
                      : "text-slate-600 hover:bg-emerald-50/90 hover:text-emerald-800"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-emerald-100 group-hover:text-emerald-700"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-semibold">{item.label}</span>
                  </span>

                  {item.showBadge && lowStockCount > 0 && (
                    <span
                      className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                        isActive
                          ? "bg-white text-emerald-700"
                          : "bg-rose-500 text-white"
                      }`}
                    >
                      {lowStockCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status Card */}
        <div className="border-t border-emerald-100/90 p-4">
          <div className="rounded-2xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50 to-teal-50/70 p-3.5">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600/15 text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-emerald-950">
                  Real-Time Sync
                </p>
                <p className="text-[11px] text-emerald-700/80">
                  POS & stock connected
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}