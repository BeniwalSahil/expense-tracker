"use client";

import { useCallback, useEffect, useState } from "react";
import ExpenseForm from "@/components/ExpenseForm";
import SummaryCards from "@/components/SummaryCards";
import SpendingOverview from "@/components/SpendingOverview";
import AuthScreen from "@/components/AuthScreen";
import GroupPanel from "@/components/GroupPanel";
import BalancePanel from "@/components/BalancePanel";
import Modal from "@/components/Modal";

export default function Home() {
    const [authUser, setAuthUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [expenses, setExpenses] = useState([]);
    const [category, setCategory] = useState("All");
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [groups, setGroups] = useState([]);
    const [selectedGroupId, setSelectedGroupId] = useState("");
    const [balanceData, setBalanceData] = useState(null);
    const [balanceLoading, setBalanceLoading] = useState(false);
    const [formOpen, setFormOpen] = useState(false);

    useEffect(() => {
        fetch("/api/auth/me")
            .then((response) => response.ok ? response.json() : { user: null })
            .then((data) => setAuthUser(data.user))
            .finally(() => setAuthLoading(false));
    }, []);

    const loadGroups = useCallback(async () => {
        if (!authUser) return;
        const response = await fetch("/api/groups", { cache: "no-store" });
        if (response.ok) setGroups(await response.json());
    }, [authUser]);

    useEffect(() => { loadGroups(); }, [loadGroups]);

    useEffect(() => {
        if (!selectedGroupId) { setBalanceData(null); return; }
        setBalanceLoading(true);
        fetch(`/api/groups/${selectedGroupId}/balances`, { cache: "no-store" })
            .then((response) => response.ok ? response.json() : null)
            .then(setBalanceData)
            .finally(() => setBalanceLoading(false));
    }, [selectedGroupId]);

    const load = useCallback(async () => {
        if (!authUser) return;
        try {
            const params = new URLSearchParams({ category, month });
            if (selectedGroupId) params.set("groupId", selectedGroupId);
            const res = await fetch(`/api/expenses?${params}`, { cache: "no-store" });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to load");
            setExpenses(data);
        } catch (err) {
            setError(err.message);
        }
    }, [authUser, category, month, selectedGroupId]);

    useEffect(() => { if (authUser) load(); }, [authUser, load]);

    async function handleSave(data) {
        const isEdit = Boolean(editing);
        const res = await fetch(isEdit ? `/api/expenses/${editing._id}` : "/api/expenses", {
            method: isEdit ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            const body = await res.json();
            setError(body.error || "Something went wrong");
            return false;
        }

        setError("");
        setNotice(isEdit ? "Expense updated successfully" : "Expense added successfully");
        setEditing(null);
        setFormOpen(false);
        load();
        return true;
    }

    async function handleLogout() {
        await fetch("/api/auth/logout", { method: "POST" });
        setAuthUser(null);
        setGroups([]);
        setExpenses([]);
    }

    const visibleExpenses = expenses;

    const periodLabel = month
        ? new Date(`${month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
        : "all time";

    if (authLoading) return <div className="auth-loading"><span className="brand-mark">₹</span><span>Loading Spendly...</span></div>;
    if (!authUser) return <AuthScreen onAuthenticated={(user) => setAuthUser(user)} />;

    return (
        <main className="app-shell">
            <aside className="sidebar">
                <div>
                    <div className="brand"><span className="brand-mark">₹</span><span>Spendly</span></div>
                    <p className="brand-caption">Personal finance, simplified.</p>
                    <nav className="nav" aria-label="Main navigation">
                        <a className="nav-link active" href="#overview"><span className="nav-icon">⌂</span>Overview</a>
                        <a className="nav-link" href="/transactions"><span className="nav-icon">↗</span>Transactions</a>
                        <a className="nav-link" href="/settle"><span className="nav-icon">⇄</span>Settle up</a>
                    </nav>
                    <GroupPanel groups={groups} selectedGroupId={selectedGroupId} onSelect={setSelectedGroupId} onCreated={(group) => { setGroups((current) => [group, ...current]); setSelectedGroupId(group._id); }} user={authUser} onLogout={handleLogout} />
                </div>
            </aside>

            <div className="dashboard">
                <header className="topbar">
                    <div>
                        <p className="eyebrow">PERSONAL FINANCE</p>
                        <h1>Your spending overview</h1>
                        <p className="subtitle">A clear view of where your money is going in {periodLabel}.</p>
                    </div>
                    <button className="primary-button top-add" onClick={() => { setEditing(null); setFormOpen(true); }}>
                        <span className="plus">+</span> Add expense
                    </button>
                </header>

                {error && <div className="alert error-alert" role="alert">{error}<button className="alert-close" onClick={() => setError("")} aria-label="Dismiss error">×</button></div>}
                {notice && <div className="alert success-alert" role="status">{notice}<button className="alert-close" onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div>}

                <SummaryCards expenses={visibleExpenses} periodLabel={periodLabel} />

                <div className="dashboard-grid">
                    <div className="primary-column">
                        <SpendingOverview expenses={visibleExpenses} periodLabel={periodLabel} />
                        <BalancePanel group={groups.find((item) => item._id === selectedGroupId)} balanceData={balanceData} loading={balanceLoading} />
                        <section className="panel transactions-cta"><div className="transactions-cta-icon">↗</div><div><p className="eyebrow">ACTIVITY</p><h2>Manage your transactions</h2><p>View, search, edit and delete all your expenses from one place.</p></div><a className="primary-button" href="/transactions">View transactions <span>→</span></a></section>
                    </div>

                    <aside className="side-column">
                        <section className="panel quick-add-card"><div className="form-badge">₹</div><h2>Track a new expense</h2><p>Add a personal expense or split it equally with one of your groups.</p><button className="primary-button" onClick={() => { setEditing(null); setFormOpen(true); }}>Add expense <span>→</span></button></section>
                    </aside>
                </div>
            </div>
            <Modal open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} wide><ExpenseForm editing={editing} onSave={handleSave} onCancel={() => { setFormOpen(false); setEditing(null); }} error={error} groups={groups} defaultGroupId={selectedGroupId} /></Modal>
        </main>
    );
}
