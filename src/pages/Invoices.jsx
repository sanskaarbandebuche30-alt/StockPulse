import React, { useState } from "react";
import { Eye, FileText } from "lucide-react";
import InvoicePreviewModal from "../components/InvoicePreviewModal";

export default function Invoices({ invoices }) {
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white/95 shadow-xs backdrop-blur-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4.5 w-4.5 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">
              All Invoices ({invoices.length})
            </h3>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Invoice ID</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="transition hover:bg-emerald-50/40">
                  <td className="px-5 py-3.5 font-bold text-emerald-700">
                    {inv.id}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900">
                      {inv.customerName}
                    </p>
                    {inv.phone && (
                      <p className="text-xs text-slate-500">{inv.phone}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{inv.date}</td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {inv.paymentMode}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {inv.items.reduce((s, i) => s + i.qty, 0)}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900">
                    ₹{inv.total.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View / Print
                    </button>
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-500">
                    No invoices generated yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <InvoicePreviewModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </>
  );
}