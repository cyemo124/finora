import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Sidebar,
  Topbar,
  BottomNav,
  MobileDrawer,
  CommandPalette,
  ToastStack,
} from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { Transactions } from "./pages/Transactions";
import { Budgets } from "./pages/Budgets";
import { Goals } from "./pages/Goals";
import { Analytics } from "./pages/Analytics";
import { Accounts } from "./pages/Accounts";
import { SettingsPage } from "./pages/Settings";
import { useFinoraState } from "./hooks/useFinoraState";
import { THEME } from "./constants";

export default function App() {
  const state = useFinoraState();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const t = THEME[state.themeMode];

  const pushToast = useCallback((message, tone = "success") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((cur) => [...cur, { id, message, tone }]);
    setTimeout(() => setToasts((cur) => cur.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
      if (e.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const ctx = { t, ...state, pushToast, setPaletteOpen };

  const renderPage = () => {
    switch (state.page) {
      case "dashboard":
        return <Dashboard ctx={ctx} />;
      case "transactions":
        return <Transactions ctx={ctx} />;
      case "budgets":
        return <Budgets ctx={ctx} />;
      case "goals":
        return <Goals ctx={ctx} />;
      case "analytics":
        return <Analytics ctx={ctx} />;
      case "accounts":
        return <Accounts ctx={ctx} />;
      case "settings":
        return <SettingsPage ctx={ctx} />;
      default:
        return <Dashboard ctx={ctx} />;
    }
  };

  return (
    <div
      className="w-full min-h-screen flex antialiased"
      style={{ backgroundColor: t.bg, color: t.text }}
    >
      <Sidebar ctx={ctx} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar ctx={ctx} onMenu={() => setMobileNavOpen(true)} />
        <main
          className="flex-1 overflow-y-auto finora-scroll px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8 animate-fadeIn"
          style={{ backgroundColor: t.bg }}
        >
          {renderPage()}
        </main>
      </div>
      <BottomNav ctx={ctx} />
      {mobileNavOpen && (
        <MobileDrawer ctx={ctx} onClose={() => setMobileNavOpen(false)} />
      )}
      {paletteOpen && (
        <CommandPalette ctx={ctx} onClose={() => setPaletteOpen(false)} />
      )}
      <ToastStack t={t} toasts={toasts} />
    </div>
  );
}
