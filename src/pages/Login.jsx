import React, { useState } from "react";
import {
  Boxes,
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

const DEMO_USERS = [
  { username: "admin", password: "123", role: "Admin", name: "Store Manager", initials: "SM" },
  { username: "staff", password: "123", role: "Staff", name: "Billing Staff", initials: "BS" },
];

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("123");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const matched = DEMO_USERS.find(
      (u) =>
        u.username === username.trim().toLowerCase() &&
        u.password === password
    );
    if (!matched) {
      setError("Invalid credentials. Use admin / 123 or staff / 123.");
      return;
    }
    setError("");
    onLogin(matched);
  };

  const quickFill = (u) => {
    setUsername(u.username);
    setPassword(u.password);
    setError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-emerald-200/80 bg-white/90 shadow-2xl shadow-emerald-900/10 backdrop-blur-xl md:grid-cols-2">
        {/* Left Brand Panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-9 text-white md:flex">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                <Boxes className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">
                  StockPulse
                </h1>
                <p className="text-[11px] font-medium uppercase tracking-widest text-emerald-100">
                  SmartMart OS
                </p>
              </div>
            </div>

            <h2 className="mt-10 text-2xl font-bold leading-snug">
              Smart Inventory, Low-Stock Alerts & GST Billing
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/90">
              Manage grocery stock, generate printable invoices, and track
              real-time updates powered by Firebase & Gemini AI.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-emerald-50">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Real-time Firestore database sync
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Role-based access (Admin & Billing Staff)
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              Instant GST Bill Preview, Print & PDF
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="mb-7 md:hidden">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Boxes className="h-5 w-5" />
              </div>
              <h1 className="text-xl font-extrabold text-slate-900">
                Stock<span className="text-emerald-600">Pulse</span>
              </h1>
            </div>
          </div>

          <h3 className="text-2xl font-bold text-slate-900">Welcome back</h3>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to continue to your workspace
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Username
              </label>
              <div className="relative">
                <User className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin or staff"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-10 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-10 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-emerald-600"
                >
                  {showPass ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-700"
            >
              Sign In
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* One-Click Demo Accounts */}
          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Quick Demo Login
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_USERS.map((u) => (
                <button
                  key={u.username}
                  type="button"
                  onClick={() => quickFill(u)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    username === u.username
                      ? "border-emerald-500 bg-white font-semibold text-emerald-800 shadow-xs"
                      : "border-emerald-200/70 bg-white/60 text-slate-600 hover:bg-white"
                  }`}
                >
                  <div className="font-bold">{u.role}</div>
                  <div className="text-[11px] text-slate-500">
                    {u.username} / {u.password}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}