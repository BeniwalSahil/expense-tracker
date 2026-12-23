"use client";

import { useState } from "react";

export default function AuthScreen({ onAuthenticated }) {
    const [mode, setMode] = useState("login");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

    async function submit(event) {
        event.preventDefault();
        setLoading(true);
        setError("");
        try {
            const response = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || "Something went wrong");
            onAuthenticated(data.user);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="auth-shell">
            <section className="auth-visual">
                <div className="auth-brand"><span className="brand-mark">₹</span><span>Spendly</span></div>
                <div className="auth-pitch"><p className="eyebrow">SHARED MONEY, LESS FRICTION</p><h1>Split expenses.<br /><span>Keep friendships easy.</span></h1><p>Track personal spending and settle shared expenses with your people—all in one simple place.</p></div>
                <div className="auth-orbit"><div className="orbit-card orbit-card-one"><span>🍜</span><div><strong>Team dinner</strong><small>Split equally · ₹2,400</small></div></div><div className="orbit-card orbit-card-two"><span>✓</span><div><strong>Balance settled</strong><small>With Ayesha · just now</small></div></div></div>
            </section>
            <section className="auth-card-wrap">
                <div className="auth-card">
                    <div className="auth-heading"><p className="eyebrow">WELCOME TO SPENDLY</p><h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2><p>{mode === "login" ? "Log in to continue to your dashboard." : "Start managing expenses with your friends."}</p></div>
                    <form className="auth-form" onSubmit={submit}>
                        {mode === "register" && <label>Full name<input required minLength={2} placeholder="Your name" value={form.name} onChange={update("name")} /></label>}
                        <label>Email address<input required type="email" placeholder="you@example.com" value={form.email} onChange={update("email")} /></label>
                        <label>Password<input required minLength={6} type="password" placeholder="At least 6 characters" value={form.password} onChange={update("password")} /></label>
                        {error && <p className="auth-error">{error}</p>}
                        <button className="primary-button auth-submit" disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}<span>→</span></button>
                    </form>
                    <p className="auth-switch">{mode === "login" ? "New to Spendly?" : "Already have an account?"} <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create an account" : "Log in"}</button></p>
                </div>
            </section>
        </main>
    );
}
