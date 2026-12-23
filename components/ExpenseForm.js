"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/constants";

const todayStr = () => new Date().toISOString().slice(0, 10);

const blankForm = () => ({
    title: "",
    amount: "",
    category: "Food",
    date: todayStr(),
    note: "",
});

export default function ExpenseForm({ editing, onSave, onCancel, error }) {
    const [form, setForm] = useState(blankForm);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        setForm(
            editing
                ? {
                    title: editing.title,
                    amount: String(editing.amount),
                    category: editing.category,
                    date: editing.date.slice(0, 10),
                    note: editing.note || "",
                }
                : blankForm()
        );
    }, [editing]);

    const update = (field) => (e) => {
        const value = e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    async function handleSubmit(e) {
        e.preventDefault();
        setSubmitting(true);
        const ok = await onSave({ ...form, amount: Number(form.amount) });
        setSubmitting(false);
        if (ok && !editing) setForm(blankForm());
    }

    return (
        <form className="card form" onSubmit={handleSubmit}>
            <h2>{editing ? "Edit expense" : "Add expense"}</h2>
            {error && <p className="error">{error}</p>}

            <label>
                Title
                <input required maxLength={100} value={form.title} onChange={update("title")} />
            </label>

            <label>
                Amount
                <input type="number" step="0.01" min="0.01" required value={form.amount} onChange={update("amount")} />
            </label>

            <label>
                Category
                <select value={form.category} onChange={update("category")}>
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
            </label>

            <label>
                Date
                <input type="date" required value={form.date} onChange={update("date")} />
            </label>

            <label>
                Note
                <textarea rows={2} maxLength={500} value={form.note} onChange={update("note")} />
            </label>

            <div className="form-actions">
                <button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : editing ? "Update" : "Add expense"}
                </button>
                {editing && (
                    <button type="button" className="ghost" onClick={onCancel}>
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
}