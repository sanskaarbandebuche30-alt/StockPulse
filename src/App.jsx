import React, { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  collection,
  onSnapshot,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import QrScannerModal from "./components/QrScannerModal";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Inventory from "./pages/Inventory";
import BillingPOS from "./pages/BillingPOS";
import Alerts from "./pages/Alerts";
import Invoices from "./pages/Invoices";
import { initialProducts, initialInvoices } from "./data/mockData";

export default function App() {
  // Keeps user logged in on refresh, asks for Login in a new tab/browser
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem("stockpulse_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState(() => {
    const saved = sessionStorage.getItem("stockpulse_user");
    if (!saved) return "dashboard";
    return JSON.parse(saved).role === "Staff" ? "billing" : "dashboard";
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState("");
  const [seeding, setSeeding] = useState(false);

  // Guaranteed one-time seed if Firestore is empty
  const seedDatabaseIfNeeded = async (force = false) => {
    try {
      setSeeding(true);
      setDbError("");

      const prodSnap = await getDocs(collection(db, "products"));
      if (prodSnap.empty || force) {
        const batch = writeBatch(db);
        initialProducts.forEach((p) => {
          batch.set(doc(db, "products", String(p.id)), p);
        });
        await batch.commit();
      }

      const invSnap = await getDocs(collection(db, "invoices"));
      if (invSnap.empty || force) {
        const batch = writeBatch(db);
        initialInvoices.forEach((inv) => {
          batch.set(doc(db, "invoices", String(inv.id)), inv);
        });
        await batch.commit();
      }

      setDbReady(true);
    } catch (err) {
      console.error("Firestore seed error:", err);
      setDbError(err.message || "Firebase se connect nahi ho paaya.");
    } finally {
      setSeeding(false);
    }
  };

  useEffect(() => {
    seedDatabaseIfNeeded(false);

    const unsubProducts = onSnapshot(
      collection(db, "products"),
      (snap) => {
        const list = snap.docs.map((d) => d.data());
        list.sort((a, b) => Number(a.id) - Number(b.id));
        setProducts(list);
        setDbReady(true);
      },
      (err) => {
        console.error("Products sync error:", err);
        setDbError(err.message);
      }
    );

    const unsubInvoices = onSnapshot(
      collection(db, "invoices"),
      (snap) => {
        const list = snap.docs.map((d) => d.data());
        list.sort((a, b) => String(b.id).localeCompare(String(a.id)));
        setInvoices(list);
      },
      (err) => {
        console.error("Invoices sync error:", err);
        setDbError(err.message);
      }
    );

    return () => {
      unsubProducts();
      unsubInvoices();
    };
  }, []);

  // Real Firestore sync for products (Add / Update / Stock change / Delete)
  const handleSetProducts = async (updatedProducts) => {
    const prevIds = new Set(products.map((p) => String(p.id)));
    const nextIds = new Set(updatedProducts.map((p) => String(p.id)));

    setProducts(updatedProducts);

    try {
      const batch = writeBatch(db);

      updatedProducts.forEach((p) => {
        batch.set(doc(db, "products", String(p.id)), p);
      });

      prevIds.forEach((id) => {
        if (!nextIds.has(id)) {
          batch.delete(doc(db, "products", id));
        }
      });

      await batch.commit();
      setDbError("");
    } catch (err) {
      console.error("Product update failed:", err);
      setDbError(err.message);
    }
  };

  // Real Firestore sync for invoices
  const handleSetInvoices = async (updatedInvoices) => {
    setInvoices(updatedInvoices);
    const latest = updatedInvoices[0];
    if (!latest) return;

    try {
      await setDoc(doc(db, "invoices", String(latest.id)), latest);
      setDbError("");
    } catch (err) {
      console.error("Invoice save failed:", err);
      setDbError(err.message);
    }
  };

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    sessionStorage.setItem("stockpulse_user", JSON.stringify(loggedUser));
    setActiveTab(loggedUser.role === "Staff" ? "billing" : "dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem("stockpulse_user");
    setSearchQuery("");
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;

  const handleQrScan = (code) => {
    setSearchQuery(code);
    setActiveTab("inventory");
  };

  return (
    <div className="flex min-h-screen bg-transparent text-slate-900">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        lowStockCount={lowStockCount}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          lowStockCount={lowStockCount}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onMenuClick={() => setSidebarOpen(true)}
          onOpenScanner={() => setScannerOpen(true)}
          user={user}
          onLogout={handleLogout}
          dbReady={dbReady && !dbError}
        />

        <main className="flex-1 p-4 sm:p-6">
          {dbError && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              <span>Firebase Error: {dbError}</span>
              <button
                onClick={() => seedDatabaseIfNeeded(true)}
                className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
              >
                Retry Sync
              </button>
            </div>
          )}

          {!dbError && products.length === 0 && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
              <span>
                {seeding
                  ? "Firestore mein 16 grocery products upload ho rahe hain..."
                  : "Database abhi khaali hai. Sample grocery data upload karne ke liye button dabayein."}
              </span>
              {!seeding && (
                <button
                  onClick={() => seedDatabaseIfNeeded(true)}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
                >
                  Upload Data to Firebase
                </button>
              )}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {activeTab === "dashboard" && (
                <Dashboard
                  products={products}
                  invoices={invoices}
                  setActiveTab={setActiveTab}
                />
              )}
              {activeTab === "inventory" && (
                <Inventory
                  products={products}
                  setProducts={handleSetProducts}
                  searchQuery={searchQuery}
                />
              )}
              {activeTab === "billing" && (
                <BillingPOS
                  products={products}
                  setProducts={handleSetProducts}
                  invoices={invoices}
                  setInvoices={handleSetInvoices}
                  searchQuery={searchQuery}
                />
              )}
              {activeTab === "alerts" && (
                <Alerts products={products} setProducts={handleSetProducts} />
              )}
              {activeTab === "invoices" && <Invoices invoices={invoices} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleQrScan}
      />
    </div>
  );
}