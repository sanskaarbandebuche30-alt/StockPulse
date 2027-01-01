import React, { useState } from "react";
import { Plus, Minus, Trash2, ShoppingCart, Eye, CheckCircle2 } from "lucide-react";
import InvoicePreviewModal from "../components/InvoicePreviewModal";

export default function BillingPOS({
  products,
  setProducts,
  invoices,
  setInvoices,
  searchQuery,
}) {
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [discount, setDiscount] = useState(0);
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [successMsg, setSuccessMsg] = useState("");
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const availableProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (product) => {
    if (product.stock <= 0) return;
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      if (existing.qty >= product.stock) return;
      setCart(
        cart.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      );
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateQty = (id, delta) => {
    const prod = products.find((p) => p.id === id);
    setCart(
      cart
        .map((item) => {
          if (item.id !== id) return item;
          const nextQty = item.qty + delta;
          if (nextQty > (prod?.stock || 0)) return item;
          return { ...item, qty: nextQty };
        })
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.sellingPrice * item.qty, 0);
  const gstAmount = cart.reduce(
    (sum, item) => sum + (item.sellingPrice * item.qty * item.gst) / 100,
    0
  );
  const grandTotal = Math.max(0, subtotal + gstAmount - Number(discount || 0));

  const handleCheckout = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const newInvoice = {
      id: `INV-2027-${String(invoices.length + 1).padStart(3, "0")}`,
      customerName: customerName.trim() || "Walk-in Customer",
      phone: phone.trim(),
      date: new Date().toISOString().split("T")[0],
      paymentMode,
      subtotal,
      gstAmount,
      discount: Number(discount || 0),
      total: grandTotal,
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        qty: item.qty,
        price: item.sellingPrice,
        gst: item.gst,
      })),
    };

    const updatedProducts = products.map((p) => {
      const sold = cart.find((c) => c.id === p.id);
      return sold ? { ...p, stock: Math.max(0, p.stock - sold.qty) } : p;
    });

    setProducts(updatedProducts);
    setInvoices([newInvoice, ...invoices]);
    setPreviewInvoice(newInvoice);

    setCart([]);
    setCustomerName("");
    setPhone("");
    setDiscount(0);
    setSuccessMsg(`Invoice ${newInvoice.id} created & stock synced!`);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Left: Clean Product Cards */}
        <div className="space-y-4 xl:col-span-2">
          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {availableProducts.map((p) => {
              const outOfStock = p.stock === 0;
              return (
                <div
                  key={p.id}
                  className={`flex flex-col justify-between rounded-2xl border bg-white/95 p-4 shadow-xs transition-all ${
                    outOfStock
                      ? "border-slate-200 opacity-60"
                      : "border-emerald-100 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {p.sku}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          outOfStock
                            ? "bg-rose-100 text-rose-700"
                            : p.stock <= p.minStock
                            ? "bg-amber-100 text-amber-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {outOfStock ? "Out" : `${p.stock} left`}
                      </span>
                    </div>
                    <h4 className="mt-2.5 text-sm font-bold text-slate-900">
                      {p.name}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {p.category} • GST {p.gst}%
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-base font-bold text-slate-900">
                      ₹{p.sellingPrice}
                    </span>
                    <button
                      disabled={outOfStock}
                      onClick={() => addToCart(p)}
                      className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Sticky Invoice Cart */}
        <form
          onSubmit={handleCheckout}
          className="flex h-fit flex-col rounded-2xl border border-emerald-100 bg-white/95 p-5 shadow-xs backdrop-blur-sm xl:sticky xl:top-22"
        >
          <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
            <ShoppingCart className="h-5 w-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Current Bill</h3>
            <span className="ml-auto rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
              {cart.reduce((s, i) => s + i.qty, 0)} items
            </span>
          </div>

          <div className="mb-4 space-y-2.5">
            <input
              type="text"
              placeholder="Customer Name (optional)"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              >
                <option>UPI</option>
                <option>Cash</option>
                <option>Card</option>
              </select>
            </div>
          </div>

          <div className="max-h-60 space-y-2.5 overflow-y-auto border-y border-slate-100 py-3">
            {cart.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">
                Select products from the left to build a bill.
              </p>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      ₹{item.sellingPrice} × {item.qty} (+{item.gst}% GST)
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      className="rounded-md border border-slate-200 bg-white p-1 hover:bg-slate-100"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      className="rounded-md border border-slate-200 bg-white p-1 hover:bg-slate-100"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="ml-0.5 rounded-md p-1 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>GST Total</span>
              <span>₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Discount (₹)</span>
              <input
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-right text-xs outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-slate-900">
              <span>Grand Total</span>
              <span className="text-emerald-700">₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Eye className="h-4 w-4" />
            Generate & Preview Bill
          </button>
        </form>
      </div>

      {/* Preview Modal */}
      <InvoicePreviewModal
        invoice={previewInvoice}
        onClose={() => setPreviewInvoice(null)}
      />
    </>
  );
}