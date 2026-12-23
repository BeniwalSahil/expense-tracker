"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AuthScreen from "@/components/AuthScreen";
import GroupPanel from "@/components/GroupPanel";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

function makeSuggestions(members) {
    const debtors = members.filter((member) => member.balance < -0.005).map((member) => ({ ...member, amount: Math.abs(member.balance) }));
    const creditors = members.filter((member) => member.balance > 0.005).map((member) => ({ ...member, amount: member.balance }));
    const suggestions = [];
    let debtorIndex = 0;
    let creditorIndex = 0;
    while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
        const amount = Math.min(debtors[debtorIndex].amount, creditors[creditorIndex].amount);
        suggestions.push({ from: debtors[debtorIndex], to: creditors[creditorIndex], amount: Math.round(amount * 100) / 100 });
        debtors[debtorIndex].amount -= amount;
        creditors[creditorIndex].amount -= amount;
        if (debtors[debtorIndex].amount < 0.005) debtorIndex += 1;
        if (creditors[creditorIndex].amount < 0.005) creditorIndex += 1;
    }
    return suggestions;
}

export default function SettlementsPage() {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [groups, setGroups] = useState([]);
    const [groupId, setGroupId] = useState("");
    const [balanceData, setBalanceData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch("/api/auth/me").then((response) => response.ok ? response.json() : { user: null }).then((data) => setUser(data.user)).finally(() => setAuthLoading(false));
    }, []);

    const loadGroups = useCallback(async () => {
        if (!user) return;
        const response = await fetch("/api/groups", { cache: "no-store" });
        if (response.ok) setGroups(await response.json());
    }, [user]);

    useEffect(() => { loadGroups(); }, [loadGroups]);
    useEffect(() => {
        if (!groupId) { setBalanceData(null); return; }
        setLoading(true); setError("");
        fetch(`/api/groups/${groupId}/balances`, { cache: "no-store" }).then(async (response) => {
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not load balances");
            setBalanceData(data);
        }).catch((err) => setError(err.message)).finally(() => setLoading(false));
    }, [groupId]);

    const suggestions = useMemo(() => makeSuggestions(balanceData?.members || []), [balanceData]);
    const selectedGroup = groups.find((group) => group._id === groupId);

    async function logout() {
        await fetch("/api/auth/logout", { method: "POST" });
        setUser(null); setGroups([]); setBalanceData(null);
    }

    if (authLoading) return <div className="auth-loading"><span className="brand-mark">₹</span><span>Loading Spendly...</span></div>;
    if (!user) return <AuthScreen onAuthenticated={setUser} />;

    return <main className="app-shell">
        <aside className="sidebar"><div><div className="brand"><span className="brand-mark">₹</span><span>Spendly</span></div><p className="brand-caption">Personal finance, simplified.</p><nav className="nav" aria-label="Main navigation"><a className="nav-link" href="/"><span className="nav-icon">⌂</span>Overview</a><a className="nav-link" href="/transactions"><span className="nav-icon">↗</span>Transactions</a><a className="nav-link active" href="/settle"><span className="nav-icon">⇄</span>Settle up</a></nav><GroupPanel groups={groups} selectedGroupId={groupId} onSelect={setGroupId} onCreated={(group) => { setGroups((current) => [group, ...current]); setGroupId(group._id); }} user={user} onLogout={logout} /></div></aside>
        <div className="dashboard"><header className="topbar"><div><p className="eyebrow">SHARED MONEY</p><h1>Settle up</h1><p className="subtitle">See exactly who needs to pay whom in each group.</p></div></header>{error && <div className="alert error-alert" role="alert">{error}</div>}
            {!groupId ? <section className="panel settle-empty"><div className="settle-empty-icon">⇄</div><h2>Choose a group to settle up</h2><p>Select a group from the sidebar to see the exact payment suggestions.</p></section> : loading ? <section className="panel balance-loading">Loading group balances...</section> : <><section className="settle-hero"><div><p className="eyebrow">CURRENT GROUP</p><h2>{selectedGroup?.name || balanceData?.group.name}</h2><p>{balanceData?.members.length || 0} members · {balanceData?.expenseCount || 0} shared expenses</p></div><div className="settle-hero-icon">✓</div></section><section className="panel settlement-panel"><div className="panel-header"><div><p className="eyebrow">PAYMENT PLAN</p><h2>Suggested settlements</h2></div><span className="member-pill">{suggestions.length} payments</span></div>{suggestions.length ? <div className="settlement-list">{suggestions.map((suggestion, index) => <div className="settlement-row" key={`${suggestion.from._id}-${suggestion.to._id}-${index}`}><div className="settlement-person"><span className="user-avatar">{suggestion.from.name.charAt(0).toUpperCase()}</span><strong>{suggestion.from.name}</strong></div><span className="settlement-arrow">owes</span><div className="settlement-person"><span className="user-avatar receiver-avatar">{suggestion.to.name.charAt(0).toUpperCase()}</span><strong>{suggestion.to.name}</strong></div><strong className="settlement-amount">{money.format(suggestion.amount)}</strong><button className="settle-button" onClick={() => alert("Settlement tracking will be added next.")}>Mark paid</button></div>)}</div> : <div className="settled-success"><span>✓</span><div><strong>Everyone is settled up</strong><p>There are no pending payments in this group.</p></div></div>}</section><section className="panel member-balances"><div className="panel-header"><div><p className="eyebrow">MEMBER SUMMARY</p><h2>Individual balances</h2></div></div><div className="balance-list">{balanceData?.members.map((member) => <div className="balance-row" key={member._id}><span className="user-avatar small-avatar">{member.name.charAt(0).toUpperCase()}</span><div className="balance-name"><strong>{member.name}</strong><small>{member.email}</small></div><strong className={member.balance > 0.005 ? "positive" : member.balance < -0.005 ? "negative" : "settled"}>{member.balance > 0.005 ? `gets ${money.format(member.balance)}` : member.balance < -0.005 ? `owes ${money.format(Math.abs(member.balance))}` : "settled up"}</strong></div>)}</div></section></>}
        </div>
    </main>;
}
