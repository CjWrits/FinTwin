import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { api } from '../api/client.js';
import HoloCard from '../components/HoloCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  formatCurrency,
  formatShortDate,
  toInputDate,
} from '../utils/format.js';

const EMPTY_FORM = {
  type: 'expense',
  category: 'Food',
  amount: '',
  date: toInputDate(),
  description: '',
};

export default function TransactionsPage() {
  const { setProfile } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', category: '', search: '' });

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getTransactions(filters);
      setTransactions(data.transactions);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const categoriesForForm =
    form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (newType) => {
    const validCats =
      newType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    setForm((prev) => ({
      ...prev,
      type: newType,
      category: validCats.includes(prev.category) ? prev.category : validCats[0],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const payload = {
        type: form.type,
        category: form.category,
        amount: Number(form.amount),
        date: form.date,
        description: form.description,
      };
      if (editingId) {
        const data = await api.updateTransaction(editingId, payload);
        setProfile(data.profile);
        setFeedback({ type: 'success', message: 'Ledger record updated and Digital Twin recalculated.' });
        setEditingId(null);
      } else {
        const data = await api.createTransaction(payload);
        setProfile(data.profile);
        setFeedback({ type: 'success', message: 'Ledger record committed and Digital Twin synced.' });
      }
      setForm({ ...EMPTY_FORM, type: form.type, category: categoriesForForm[0] });
      await loadTransactions();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (tx) => {
    setEditingId(tx.id);
    setForm({
      type: tx.type,
      category: tx.category,
      amount: String(tx.amount),
      date: toInputDate(tx.date),
      description: tx.description || '',
    });
    setFeedback(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = async (id) => {
    setFeedback(null);
    try {
      const data = await api.deleteTransaction(id);
      setProfile(data.profile);
      setFeedback({ type: 'success', message: 'Ledger entry purged and balances recalculated.' });
      if (editingId === id) cancelEdit();
      await loadTransactions();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const allFilterCategories = Array.from(
    new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-cyan-400">
          Immutable Financial Log
        </p>
        <h1 className="font-display text-2xl font-bold text-slate-50 tracking-wide mt-0.5">
          Ledger Stream
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Add, edit, search, and filter income or expense events. Every mutation updates your Digital Twin.
        </p>
      </div>

      {/* 24/7 Data Packet Bus Conduit */}
      <HoloCard className="p-3.5 holo-laser-x overflow-hidden" accent="cyan">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-cyan-300 flex items-center gap-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            Packet Bus Live
          </span>
          <div className="flex-1 overflow-hidden">
            <div className="animate-marquee font-mono-tech text-[10px] text-emerald-300/80 tracking-widest uppercase whitespace-nowrap">
              <span className="mx-6">
                &gt;&gt;&gt; INGESTING_LEDGER_STREAM &gt;&gt;&gt; VALIDATION_ACTIVE &gt;&gt;&gt; PAISE_INTEGER_PRECISION &gt;&gt;&gt; SYNCING_TWIN_STATE
              </span>
              <span className="mx-6">
                &gt;&gt;&gt; INGESTING_LEDGER_STREAM &gt;&gt;&gt; VALIDATION_ACTIVE &gt;&gt;&gt; PAISE_INTEGER_PRECISION &gt;&gt;&gt; SYNCING_TWIN_STATE
              </span>
            </div>
          </div>
          <span className="font-mono-tech text-[10px] text-cyan-300 shrink-0">
            {transactions.length} Records
          </span>
        </div>
      </HoloCard>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/50 border-rose-500/40 text-rose-200'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Add / Edit Form */}
      <HoloCard className="p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm uppercase tracking-wider font-semibold text-cyan-100">
              {editingId ? 'Modify Ledger Entry' : 'Record New Transaction'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="inline-flex items-center gap-1 text-xs font-mono-tech text-slate-400 hover:text-cyan-200"
              >
                <X className="w-4 h-4" />
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Type
              </label>
              <select
                value={form.type}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Sector
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              >
                {categoriesForForm.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="0.00"
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-[11px] uppercase text-cyan-300/80 mb-1">
                Description
              </label>
              <input
                type="text"
                maxLength={240}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g., Groceries"
                className="w-full px-3 py-2 rounded-xl holo-input text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="cyber-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-60"
            >
              <Plus className="w-4 h-4" />
              {submitting
                ? 'Syncing...'
                : editingId
                  ? 'Update Transaction'
                  : 'Add Transaction'}
            </button>
          </div>
        </form>
      </HoloCard>

      {/* Filters & History */}
      <HoloCard className="overflow-hidden">
        <div className="p-4 border-b border-cyan-500/20 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-cyan-400/70 absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search description or sector..."
              className="w-full pl-9 pr-3 py-2 rounded-xl holo-input text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
              className="px-3 py-2 rounded-xl holo-input text-sm"
            >
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="px-3 py-2 rounded-xl holo-input text-sm"
            >
              <option value="">All Sectors</option>
              {allFilterCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center font-mono-tech text-sm text-cyan-300">
            [ SCANNING LEDGER STREAM... ]
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No matching transactions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-950/70 text-cyan-300/80 font-mono-tech text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Sector</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyan-500/10">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-cyan-500/5 transition-colors">
                    <td className="px-5 py-3 font-mono-tech text-xs text-slate-400 whitespace-nowrap">
                      {formatShortDate(tx.date)}
                    </td>
                    <td className="px-5 py-3 capitalize">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full font-mono-tech text-[11px] border ${
                          tx.type === 'income'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                            : 'bg-rose-500/15 text-rose-300 border-rose-400/35'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-300">{tx.category}</td>
                    <td className="px-5 py-3 text-slate-100">
                      {tx.description || '—'}
                    </td>
                    <td
                      className={`px-5 py-3 text-right font-mono-tech font-semibold whitespace-nowrap ${
                        tx.type === 'income' ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startEdit(tx)}
                        className="p-1.5 text-slate-400 hover:text-cyan-300 rounded-lg hover:bg-cyan-500/10"
                        title="Edit transaction"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tx.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 ml-1"
                        title="Delete transaction"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </HoloCard>
    </div>
  );
}
