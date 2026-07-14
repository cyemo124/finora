import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Download,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Card, Button, EmptyState, Modal } from "../components/UI";
import { TransactionRow } from "../components/TransactionRow";
import { CATEGORIES, catById, ACCOUNTS } from "../constants";
import { formatCurrency, formatDate } from "../utils";

export function Transactions({ ctx }) {
  const {
    t,
    transactions,
    loading,
    currency,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    pushToast,
  } = ctx;
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [pageNum, setPageNum] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);
  const pageSize = 10;

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(id);
  }, [search]);
  useEffect(() => setPageNum(1), [debouncedSearch, category]);

  const filtered = useMemo(() => {
    let rows = transactions.filter((tx) => {
      const matchesSearch = tx.merchant
        .toLowerCase()
        .includes(debouncedSearch.toLowerCase());
      const matchesCat = category === "all" || tx.category === category;
      return matchesSearch && matchesCat;
    });
    rows.sort((a, b) => {
      let av = a[sortKey],
        bv = b[sortKey];
      if (sortKey === "date") {
        av = new Date(av);
        bv = new Date(bv);
      }
      if (sortKey === "amount") {
        av = Math.abs(av);
        bv = Math.abs(bv);
      }
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return rows;
  }, [transactions, debouncedSearch, category, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((pageNum - 1) * pageSize, pageNum * pageSize);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const exportCsv = () => {
    const header = [
      "Date",
      "Merchant",
      "Category",
      "Amount",
      "Payment Method",
      "Status",
    ];
    const rows = filtered.map((tx) => [
      formatDate(tx.date, "long"),
      tx.merchant,
      catById[tx.category].name,
      tx.amount,
      tx.paymentMethod,
      tx.status,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "finora-transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast("Export ready");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: t.textFaint }}
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transactions..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm border focus:outline-none focus-visible:ring-2"
            style={{
              borderColor: t.border,
              backgroundColor: t.card,
              color: t.text,
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2.5 rounded-xl text-sm border focus:outline-none focus-visible:ring-2"
              style={{
                borderColor: t.border,
                backgroundColor: t.card,
                color: t.text,
              }}
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Button t={t} variant="outline" size="md" onClick={exportCsv}>
            <Download size={15} />
            Export
          </Button>
          <Button
            t={t}
            variant="primary"
            size="md"
            onClick={() => {
              setEditingTx(null);
              setFormOpen(true);
            }}
          >
            <Plus size={15} />
            Add
          </Button>
        </div>
      </div>

      <Card t={t} className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-10 rounded-lg animate-pulse"
                style={{ backgroundColor: t.bgAlt }}
              />
            ))}
          </div>
        ) : pageRows.length === 0 ? (
          <EmptyState
            t={t}
            icon={Search}
            title="No transactions found"
            subtitle="Try adjusting your search or filters."
          />
        ) : (
          <>
            <div
              className="hidden sm:grid grid-cols-[1fr_120px_120px_90px] gap-3 px-6 py-3 text-xs font-medium border-b"
              style={{ borderColor: t.border, color: t.textFaint }}
            >
              <button
                className="text-left"
                onClick={() => toggleSort("merchant")}
              >
                Transaction
              </button>
              <button className="text-left" onClick={() => toggleSort("date")}>
                Date
              </button>
              <button
                className="text-left"
                onClick={() => toggleSort("amount")}
              >
                Amount
              </button>
              <span></span>
            </div>
            <div className="divide-y" style={{ borderColor: t.border }}>
              {pageRows.map((tx) => (
                <div key={tx.id} className="px-6">
                  <TransactionRow
                    t={t}
                    tx={tx}
                    currency={currency}
                    onEdit={(x) => {
                      setEditingTx(x);
                      setFormOpen(true);
                    }}
                    onDelete={(x) => setDeletingTx(x)}
                  />
                </div>
              ))}
            </div>
            <div
              className="flex items-center justify-between px-6 py-4 border-t"
              style={{ borderColor: t.border }}
            >
              <p className="text-xs" style={{ color: t.textFaint }}>
                Page {pageNum} of {totalPages} · {filtered.length} results
              </p>
              <div className="flex items-center gap-1">
                <button
                  disabled={pageNum === 1}
                  onClick={() => setPageNum((p) => p - 1)}
                  className="p-1.5 rounded-lg disabled:opacity-40 focus:outline-none focus-visible:ring-2"
                  style={{ color: t.textMuted }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  disabled={pageNum === totalPages}
                  onClick={() => setPageNum((p) => p + 1)}
                  className="p-1.5 rounded-lg disabled:opacity-40 focus:outline-none focus-visible:ring-2"
                  style={{ color: t.textMuted }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </Card>

      <TransactionForm
        t={t}
        open={formOpen}
        onClose={() => setFormOpen(false)}
        initial={editingTx}
        onSubmit={(data) => {
          if (editingTx) updateTransaction(editingTx.id, data);
          else addTransaction(data);
          setFormOpen(false);
        }}
      />

      <Modal
        t={t}
        open={!!deletingTx}
        onClose={() => setDeletingTx(null)}
        title="Delete transaction?"
      >
        <p className="text-sm mb-5" style={{ color: t.textMuted }}>
          This will permanently remove "{deletingTx?.merchant}" from your
          transaction history. This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button t={t} variant="outline" onClick={() => setDeletingTx(null)}>
            Cancel
          </Button>
          <Button
            t={t}
            variant="danger"
            onClick={() => {
              deleteTransaction(deletingTx.id);
              setDeletingTx(null);
            }}
          >
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function TransactionForm({ t, open, onClose, onSubmit, initial }) {
  const blank = {
    merchant: "",
    category: "food",
    amount: "",
    type: "expense",
    accountId: "checking",
    paymentMethod: "Card",
    date: new Date().toISOString().slice(0, 10),
  };
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          merchant: initial.merchant,
          category: initial.category,
          amount: Math.abs(initial.amount),
          type: initial.amount > 0 ? "income" : "expense",
          accountId: initial.accountId,
          paymentMethod: initial.paymentMethod,
          date: initial.date.slice(0, 10),
        });
      } else setForm(blank);
      setErrors({});
    }
  }, [open, initial]);

  const validate = () => {
    const errs = {};
    if (!form.merchant.trim()) errs.merchant = "Merchant is required";
    if (!form.amount || Number(form.amount) <= 0)
      errs.amount = "Enter an amount greater than 0";
    if (!form.date) errs.date = "Date is required";
    return errs;
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    onSubmit({
      merchant: form.merchant.trim(),
      category: form.type === "income" ? "income" : form.category,
      amount:
        form.type === "income" ? Number(form.amount) : -Number(form.amount),
      accountId: form.accountId,
      paymentMethod: form.paymentMethod,
      date: new Date(form.date).toISOString(),
      status: "completed",
    });
  };

  const inputClass =
    "w-full px-3 py-2.5 rounded-xl text-sm border focus:outline-none focus-visible:ring-2";
  const inputStyle = {
    borderColor: t.border,
    backgroundColor: t.bg,
    color: t.text,
  };

  return (
    <Modal
      t={t}
      open={open}
      onClose={onClose}
      title={initial ? "Edit transaction" : "Add transaction"}
    >
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setForm({ ...form, type: "expense" })}
            className="py-2 rounded-xl text-sm font-medium border"
            style={{
              borderColor: form.type === "expense" ? t.primary : t.border,
              color: form.type === "expense" ? t.primaryDark : t.textMuted,
              backgroundColor:
                form.type === "expense" ? t.primarySoft : "transparent",
            }}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setForm({ ...form, type: "income" })}
            className="py-2 rounded-xl text-sm font-medium border"
            style={{
              borderColor: form.type === "income" ? t.primary : t.border,
              color: form.type === "income" ? t.primaryDark : t.textMuted,
              backgroundColor:
                form.type === "income" ? t.primarySoft : "transparent",
            }}
          >
            Income
          </button>
        </div>

        <div>
          <label
            className="text-xs font-medium block mb-1"
            style={{ color: t.textMuted }}
          >
            Merchant
          </label>
          <input
            className={inputClass}
            style={inputStyle}
            value={form.merchant}
            onChange={(e) => setForm({ ...form, merchant: e.target.value })}
            placeholder="e.g. Chicken Republic"
          />
          {errors.merchant && (
            <p className="text-xs mt-1" style={{ color: t.error }}>
              {errors.merchant}
            </p>
          )}
        </div>

        {form.type === "expense" && (
          <div>
            <label
              className="text-xs font-medium block mb-1"
              style={{ color: t.textMuted }}
            >
              Category
            </label>
            <select
              className={inputClass}
              style={inputStyle}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.filter((c) => c.id !== "income").map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              className="text-xs font-medium block mb-1"
              style={{ color: t.textMuted }}
            >
              Amount
            </label>
            <input
              type="number"
              min="0"
              className={inputClass}
              style={inputStyle}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00"
            />
            {errors.amount && (
              <p className="text-xs mt-1" style={{ color: t.error }}>
                {errors.amount}
              </p>
            )}
          </div>
          <div>
            <label
              className="text-xs font-medium block mb-1"
              style={{ color: t.textMuted }}
            >
              Date
            </label>
            <input
              type="date"
              className={inputClass}
              style={inputStyle}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              className="text-xs font-medium block mb-1"
              style={{ color: t.textMuted }}
            >
              Account
            </label>
            <select
              className={inputClass}
              style={inputStyle}
              value={form.accountId}
              onChange={(e) => setForm({ ...form, accountId: e.target.value })}
            >
              {ACCOUNTS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="text-xs font-medium block mb-1"
              style={{ color: t.textMuted }}
            >
              Payment Method
            </label>
            <select
              className={inputClass}
              style={inputStyle}
              value={form.paymentMethod}
              onChange={(e) =>
                setForm({ ...form, paymentMethod: e.target.value })
              }
            >
              <option>Card</option>
              <option>Bank Transfer</option>
              <option>Cash</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button t={t} type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button t={t} type="submit" variant="primary">
            {initial ? "Save changes" : "Add transaction"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
