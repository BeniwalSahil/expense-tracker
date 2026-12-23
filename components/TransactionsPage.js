"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import AuthScreen from "@/components/AuthScreen";
import GroupPanel from "@/components/GroupPanel";
import Modal from "@/components/Modal";
import { CATEGORIES } from "@/lib/constants";

export default function TransactionsPage() {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [groups, setGroups] = useState([]);
    const [groupId, setGroupId] = useState("");
    const [expenses, setExpenses] = useState([]);
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [category, setCategory] = useState("All");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [editing, setEditing] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [formOpen, setFormOpen] = useState(false);

    useEffect(() => {
        fetch("/api/auth/me")
            .then((response) => response.ok ? response.json() : { user: null })
            .then((data) => setUser(data.user))
            .finally(() => setAuthLoading(false));
    }, []);

    const loadGroups = useCallback(async () => {
        if (!user) return;
        const response = await fetch("/api/groups", { cache: "no-store" });
        if (response.ok) setGroups(await response.json());
    }, [user]);

    const loadExpenses = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const params = new URLSearchParams({ category, month });
            if (groupId) params.set("groupId", groupId);
            const response = await fetch(`/api/expenses?${params}`, { cache: "no-store" });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not load transactions");
            setExpenses(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user, category, month, groupId]);

    useEffect(() => { loadGroups(); }, [loadGroups]);
    useEffect(() => { loadExpenses(); }, [loadExpenses]);

    const visibleExpenses = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return expenses;
        return expenses.filter((expense) => [expense.title, expense.note, expense.category, expense.paidBy?.name].some((value) => value?.toLowerCase().includes(query)));
    }, [expenses, search]);

    async function saveExpense(data) {
        const isEdit = Boolean(editing);
        const response = await fetch(isEdit ? `/api/expenses/${editing._id}` : "/api/expenses", {
            method: isEdit ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        const result = await response.json();
        if (!response.ok) { setError(result.error || "Could not save transaction"); return false; }
        setError(""); setNotice(isEdit ? "Transaction updated" : "Transaction added"); setEditing(null); setFormOpen(false); loadExpenses();
        return true;
    }

    async function confirmDelete() {
        if (!deleteTarget) return;
        const response = await fetch(`/api/expenses/${deleteTarget._id}`, { method: "DELETE" });
        if (!response.ok) { setError("Could not delete this transaction"); return; }
        setDeleteTarget(null); setNotice("Transaction deleted"); loadExpenses();
    }

    async function logout() {
        await fetch("/api/auth/logout", { method: "POST" });
        setUser(null); setGroups([]); setExpenses([]);
    }

    function startEdit(expense) { setEditing(expense); setFormOpen(true); }
    function startAdd() { setEditing(null); setFormOpen(true); }

    if (authLoading) return <div className="auth-loading"><span className="brand-mark">₹</span><span>Loading Spendly...</span></div>;
    if (!user) return <AuthScreen onAuthenticated={setUser} />;

    return <main className="app-shell">
        <aside className="sidebar"><div><div className="brand"><span className="brand-mark">₹</span><span>Spendly</span></div><p className="brand-caption">Personal finance, simplified.</p><nav className="nav" aria-label="Main navigation"><a className="nav-link" href="/"><span className="nav-icon">⌂</span>Overview</a><a className="nav-link active" href="/transactions"><span className="nav-icon">↗</span>Transactions</a><a className="nav-link" href="/settle"><span className="nav-icon">⇄</span>Settle up</a></nav><GroupPanel groups={groups} selectedGroupId={groupId} onSelect={setGroupId} onCreated={(group) => { setGroups((current) => [group, ...current]); setGroupId(group._id); }} user={user} onLogout={logout} /></div></aside>
        <div className="dashboard">
            <header className="topbar"><div><p className="eyebrow">YOUR ACTIVITY</p><h1>Transactions</h1><p className="subtitle">Review, edit and manage all your personal and shared expenses.</p></div><button className="primary-button top-add" onClick={startAdd}><span className="plus">+</span> Add expense</button></header>
            {error && <div className="alert error-alert" role="alert">{error}<button className="alert-close" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
            {notice && <div className="alert success-alert" role="status">{notice}<button className="alert-close" onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div>}
            <section className="panel transactions-page-panel"><div className="transaction-summary"><div><span className="stat-label">Showing</span><strong>{visibleExpenses.length} transactions</strong></div><div><span className="stat-label">Period</span><strong>{month ? new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "All time"}</strong></div></div><div className="filters page-filters"><label className="search-field"><span className="search-icon">⌕</span><input aria-label="Search transactions" placeholder="Search transactions..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><label><span className="sr-only">Month</span><input type="month" value={month} onChange={(event) => setMonth(event.target.value)} aria-label="Filter by month" /></label><label><span className="sr-only">Category</span><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category"><option value="All">All categories</option>{CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>{(month || category !== "All" || search) && <button className="text-button" onClick={() => { setMonth(new Date().toISOString().slice(0, 7)); setCategory("All"); setSearch(""); }}>Clear filters</button>}</div><ExpenseList expenses={visibleExpenses} loading={loading} onEdit={startEdit} onDelete={setDeleteTarget} /></section>
        </div>
        <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} wide><ExpenseForm editing={editing} onSave={saveExpense} onCancel={() => { setFormOpen(false); setEditing(null); }} error={error} groups={groups} defaultGroupId={groupId} /></Modal>
        <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)}><div className="delete-dialog"><div className="delete-icon">!</div><h2>Delete transaction?</h2><p>This will permanently remove <strong>{deleteTarget?.title}</strong> from your expenses.</p><div className="delete-actions"><button className="ghost" onClick={() => setDeleteTarget(null)}>Cancel</button><button className="danger-button" onClick={confirmDelete}>Delete</button></div></div></Modal>
    </main>;
}
