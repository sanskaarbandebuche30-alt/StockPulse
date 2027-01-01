import React from "react";
import { X, Printer, Download, Boxes } from "lucide-react";
import { generateInvoicePDF } from "../utils/pdfGenerator";

export default function InvoicePreviewModal({ invoice, onClose }) {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal Header (Hidden on Print) */}
        <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-6 py-4 print:hidden">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Invoice Preview
            </h3>
            <p className="text-xs text-slate-500">
              {invoice.id} • Ready to print or save as PDF
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-500 transition hover:bg-white hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Printable Invoice Paper */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8" id="printable-invoice">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Boxes className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  StockPulse <span className="text-emerald-600">SmartMart</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Tax Invoice • GST Retail Billing
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm font-bold text-slate-900">{invoice.id}</p>
              <p className="text-xs text-slate-500">Date: {invoice.date}</p>
              <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                Paid via {invoice.paymentMode}
              </span>
            </div>
          </div>

          {/* Customer Info */}
          <div className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-xs">
            <div>
              <p className="font-semibold uppercase tracking-wider text-slate-400">
                Billed To
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {invoice.customerName}
              </p>
              {invoice.phone && (
                <p className="text-slate-600">Phone: {invoice.phone}</p>
              )}
            </div>
            <div className="text-right">
              <p className="font-semibold uppercase tracking-wider text-slate-400">
                Total Items
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {invoice.items.reduce((s, i) => s + i.qty, 0)} Units
              </p>
            </div>
          </div>

          {/* Items Table */}
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Item</th>
                  <th className="px-3 py-2.5 text-center">Qty</th>
                  <th className="px-3 py-2.5 text-right">Rate</th>
                  <th className="px-3 py-2.5 text-right">GST</th>
                  <th className="px-4 py-2.5 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item, idx) => {
                  const base = item.price * item.qty;
                  const gstAmt = (base * item.gst) / 100;
                  return (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        {item.name}
                      </td>
                      <td className="px-3 py-2.5 text-center text-slate-600">
                        {item.qty}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-600">
                        ₹{item.price.toFixed(2)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-slate-500">
                        {item.gst}%
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                        ₹{(base + gstAmt).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="mt-5 ml-auto w-full max-w-xs space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{invoice.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST Total</span>
              <span>₹{invoice.gstAmount.toFixed(2)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>- ₹{invoice.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="text-emerald-700">
                ₹{invoice.total.toFixed(2)}
              </span>
            </div>
          </div>

          <p className="mt-8 border-t border-dashed border-slate-200 pt-4 text-center text-[11px] text-slate-400">
            Thank you for shopping with StockPulse SmartMart! This is a computer-generated invoice.
          </p>
        </div>

        {/* Action Buttons (Hidden on Print) */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50 px-6 py-4 print:hidden">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
          >
            <Printer className="h-4 w-4" />
            Print Bill
          </button>
          <button
            onClick={() => generateInvoicePDF(invoice)}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}