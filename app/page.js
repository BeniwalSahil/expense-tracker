"use client";

import { useCallback, useEffect, useState } from "react";
import ExpenseForm from "@/components/ExpenseForm";
import ExpenseList from "@/components/ExpenseList";
import SummaryCards from "@/components/SummaryCards";
import { CATEGORIES } from "@/lib/constants";

export default function Home() {
    const [expenses, setExpenses] = useState([]);
    const [category, setCategory] = useState("All");
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [editing, setEditing] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ category, month });
            const res = await fetch(`/api/expenses?${params}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to load");
            setExpenses(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [category, month]);

    useEffect(() => {
        load();
    }, [load]);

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
        setEditing(null);
        load();
        return true;
    }

    async function handleDelete(id) {
        if (!confirm("Delete this expense?")) return;
        await fetch(`/api/expenses/${id}`, { method: "DELETE" });
        if (editing?._id === id) setEditing(null);
        load();
    }

    return (
        <main className="container">
            <h1>Expense Tracker</h1>

            <div className="layout">
                <aside>
                    <ExpenseForm
                        editing={editing}
                        onSave={handleSave}
                        onCancel={() => setEditing(null)}
                        error={error}
                    />
                </aside>

                <section>
                    <div className="card filters">
                        <label>
                            Month
                            <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
                        </label>
                        <label>
                            Category
                            <select value={category} onChange={(e) => setCategory(e.target.value)}>
                                <option value="All">All</option>
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </label>
                        <button
                            className="ghost"
                            onClick={() => {
                                setMonth("");
                                setCategory("All");
                            }}
                        >
                            Show all
                        </button>
                    </div>

                    <SummaryCards expenses={expenses} />

                    <div className="card">
                        <ExpenseList
                            expenses={expenses}
                            loading={loading}
                            onEdit={(e) => setEditing(e)}
                            onDelete={handleDelete}
                        />
                    </div>
                </section>
            </div>
        </main>
    );
}