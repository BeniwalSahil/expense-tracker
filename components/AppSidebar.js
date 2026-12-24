"use client";

import { useState } from "react";
import GroupPanel from "@/components/GroupPanel";

export default function AppSidebar({ active = "overview", groups, selectedGroupId, onSelect, onCreated, user, onLogout }) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    const selectGroup = (id) => { onSelect(id); close(); };
    // tesintg b branch
    return <>
        <button className="mobile-menu-button" onClick={() => setOpen(true)} aria-label="Open navigation menu"><span>☰</span></button>
        {open && <button className="sidebar-overlay" onClick={close} aria-label="Close navigation menu" />}
        <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
            <div>
                <div className="brand"><span className="brand-mark">₹</span><span>Spendly</span><button className="sidebar-close-button" onClick={close} aria-label="Close navigation menu">×</button></div>
                <p className="brand-caption">Personal finance, simplified.</p>
                <nav className="nav" aria-label="Main navigation">
                    <a className={`nav-link ${active === "overview" ? "active" : ""}`} href="/" onClick={close}><span className="nav-icon">⌂</span>Overview</a>
                    <a className={`nav-link ${active === "transactions" ? "active" : ""}`} href="/transactions" onClick={close}><span className="nav-icon">↗</span>Transactions</a>
                    <a className={`nav-link ${active === "settle" ? "active" : ""}`} href="/settle" onClick={close}><span className="nav-icon">⇄</span>Settle up</a>
                    <a className={`nav-link ${active === "profile" ? "active" : ""}`} href="/profile" onClick={close}><span className="nav-icon">◎</span>Profile</a>
                </nav>
                <GroupPanel groups={groups} selectedGroupId={selectedGroupId} onSelect={selectGroup} onCreated={(group) => { onCreated(group); close(); }} user={user} onLogout={onLogout} />
            </div>
        </aside>
    </>;
}
