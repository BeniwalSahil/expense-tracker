"use client";

import { useCallback, useEffect, useState } from "react";
import AuthScreen from "@/components/AuthScreen";
import AppSidebar from "@/components/AppSidebar";

export default function ProfilePage() {
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [groups, setGroups] = useState([]);
    const [groupId, setGroupId] = useState("");

    useEffect(() => {
        fetch("/api/auth/me").then((response) => response.ok ? response.json() : { user: null }).then((data) => setUser(data.user)).finally(() => setAuthLoading(false));
    }, []);

    const loadGroups = useCallback(async () => {
        if (!user) return;
        const response = await fetch("/api/groups", { cache: "no-store" });
        if (response.ok) setGroups(await response.json());
    }, [user]);

    useEffect(() => { loadGroups(); }, [loadGroups]);

    async function logout() {
        await fetch("/api/auth/logout", { method: "POST" });
        setUser(null); setGroups([]);
    }

    if (authLoading) return <div className="auth-loading"><span className="brand-mark">₹</span><span>Loading Spendly...</span></div>;
    if (!user) return <AuthScreen onAuthenticated={setUser} />;

    return <main className="app-shell"><AppSidebar active="profile" groups={groups} selectedGroupId={groupId} onSelect={setGroupId} onCreated={(group) => { setGroups((current) => [group, ...current]); setGroupId(group._id); }} user={user} onLogout={logout} /><div className="dashboard"><header className="topbar"><div><p className="eyebrow">ACCOUNT</p><h1>Profile</h1><p className="subtitle">Manage your Spendly account details.</p></div></header><section className="profile-layout"><div className="panel profile-card"><div className="profile-hero"><span className="profile-avatar">{user.name.charAt(0).toUpperCase()}</span><div><h2>{user.name}</h2><p>{user.email}</p></div></div><div className="profile-details"><div><span className="stat-label">Full name</span><strong>{user.name}</strong></div><div><span className="stat-label">Email address</span><strong>{user.email}</strong></div><div><span className="stat-label">Account type</span><strong>Personal account</strong></div></div></div><div className="panel profile-note"><div className="form-badge">✦</div><h2>Your shared money space</h2><p>You are part of {groups.length} {groups.length === 1 ? "group" : "groups"}. Create a group to start splitting expenses with friends.</p><a className="primary-button" href="/">Back to overview</a></div></section></div></main>;
}
