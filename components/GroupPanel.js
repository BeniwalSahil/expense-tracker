"use client";

import { useState } from "react";

export default function GroupPanel({ groups, selectedGroupId, onSelect, onCreated, user, onLogout }) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [emails, setEmails] = useState("");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function createGroup(event) {
        event.preventDefault();
        setSaving(true); setError("");
        try {
            const response = await fetch("/api/groups", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, memberEmails: emails.split(",").map((email) => email.trim()).filter(Boolean) }) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Could not create group");
            onCreated(data);
            setName(""); setEmails(""); setOpen(false);
        } catch (err) { setError(err.message); } finally { setSaving(false); }
    }

    return <>
        <div className="group-section">
            <div className="group-section-header"><span>YOUR GROUPS</span><button onClick={() => setOpen(!open)} aria-label="Create group">+</button></div>
            <button className={`group-item ${!selectedGroupId ? "selected" : ""}`} onClick={() => onSelect("")}><span className="group-icon personal">◉</span><span>All expenses</span></button>
            {groups.map((group) => <button key={group._id} className={`group-item ${selectedGroupId === group._id ? "selected" : ""}`} onClick={() => onSelect(group._id)}><span className="group-icon">{group.name.charAt(0).toUpperCase()}</span><span>{group.name}</span><small>{group.members.length}</small></button>)}
            {open && <form className="group-create" onSubmit={createGroup}><input required placeholder="Group name" value={name} onChange={(event) => setName(event.target.value)} /><input placeholder="Friend emails, comma separated" value={emails} onChange={(event) => setEmails(event.target.value)} /><p>Friends must already have a Spendly account.</p>{error && <span>{error}</span>}<button className="primary-button" disabled={saving}>{saving ? "Creating..." : "Create group"}</button></form>}
        </div>
        <div className="sidebar-footer"><div className="user-menu"><a className="user-profile-link" href="/profile"><span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span><span><strong>{user.name}</strong><small>{user.email}</small></span></a><button onClick={onLogout} aria-label="Log out">↪</button></div><span className="sidebar-version">Spendly · Shared expenses</span></div>
    </>;
}
