import React from "react";
import { AlertTriangle, FileDown, RefreshCw, CheckCircle2 } from "lucide-react";
import { generatePurchaseOrderPDF } from "../utils/pdfGenerator";

export default function Alerts({ products, setProducts }) {
  const lowStockItems = products.filter((p) => p.stock <= p.minStock);

  const restockProduct = (id, qty = 20) => {
    setProducts(
      products.map((p) =>
        p.id === id ? { ...p, stock: p.stock + qty } : p
      )
    );
  };

  if (lowStockItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/60 py-16 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        <h3 className="mt-3 text-lg font-bold text-slate-900">
          All Stock Levels Are Healthy!
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          No items are currently below their minimum reorder level.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
        <span>
          <strong>{lowStockItems.length}</strong> product(s) need restocking soon. Generate a Purchase Order PDF to send to suppliers.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {lowStockItems.map((p) => {
          const isOut = p.stock === 0;
          return (
            <div
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xs backdrop-blur-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">
                    {p.sku} • {p.supplier}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isOut
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {isOut ? "OUT OF STOCK" : "LOW STOCK"}
                  </span>
                </div>
                <h4 className="mt-2 text-base font-bold text-slate-900">
                  {p.name}
                </h4>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <span>
                    Current: <strong className="text-rose-600">{p.stock}</strong>
                  </span>
                  <span>
                    Min Required: <strong className="text-slate-900">{p.minStock}</strong>
                  </span>
                  <span>
                    Cost: <strong>₹{p.buyingPrice}/unit</strong>
                  </span>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  onClick={() => generatePurchaseOrderPDF(p, 20)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-600"
                >
                  <FileDown className="h-4 w-4" />
                  Download PO (PDF)
                </button>
                <button
                  onClick={() => restockProduct(p.id, 20)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  Mark Restocked (+20)
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}