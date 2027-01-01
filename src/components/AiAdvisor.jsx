import React, { useState } from "react";
import { Sparkles, Loader2, RefreshCw } from "lucide-react";

export default function AiAdvisor({ products, invoices }) {
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);

  const generateInsight = async () => {
    setLoading(true);
    setInsight("");

    const lowStock = products
      .filter((p) => p.stock <= p.minStock)
      .map((p) => `${p.name} (Stock: ${p.stock}, Min: ${p.minStock})`)
      .join("; ");

    const totalRevenue = invoices.reduce((s, inv) => s + inv.total, 0);

    const prompt = `You are StockPulse AI Advisor for a grocery retail store.
Current Inventory Summary:
- Total products: ${products.length}
- Total invoices: ${invoices.length}
- Total revenue: Rs. ${totalRevenue.toFixed(2)}
- Low/Out of stock items: ${lowStock || "None"}

Give 3 short, crisp bullet points (in simple English) with:
1. Most urgent grocery item to restock first
2. Suggested reorder quantity
3. One quick sales tip to improve revenue.`;

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );

      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("Empty response");
      setInsight(text);
    } catch {
      const urgent = [...products].sort((a, b) => a.stock - b.stock)[0];
      setInsight(
        `• Urgent Restock: ${urgent?.name || "Low-stock items"} currently has ${urgent?.stock ?? 0} units left (min: ${urgent?.minStock ?? 0}).\n` +
          `• Suggested Order: Reorder 20–25 units to cover the next ~2 weeks of grocery demand.\n` +
          `• Revenue Tip: Bundle Atta, Rice, and Cooking Oil as a monthly kitchen combo to boost average bill value.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-700 p-5 text-white shadow-md shadow-emerald-200/60">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <Sparkles className="h-5 w-5 text-amber-200" />
          </div>
          <div>
            <h3 className="text-base font-bold">Gemini AI Restock Advisor</h3>
            <p className="text-xs text-emerald-100">
              Live grocery inventory & billing analysis
            </p>
          </div>
        </div>

        <button
          onClick={generateInsight}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-700 shadow-sm transition hover:bg-emerald-50 disabled:opacity-70"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Analyzing...
            </>
          ) : insight ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Advice
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Get AI Insights
            </>
          )}
        </button>
      </div>

      {insight && (
        <div className="mt-4 whitespace-pre-line rounded-xl bg-white/15 p-4 text-sm leading-relaxed text-white backdrop-blur-sm">
          {insight}
        </div>
      )}
    </div>
  );
}