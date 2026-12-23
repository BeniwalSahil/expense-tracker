"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/lib/constants";

const todayStr = () => new Date().toISOString().slice(0, 10);

const membersForGroup = (groupId, groups) => groups.find((group) => group._id === groupId)?.members.map((member) => String(member._id)) || [];

const blankForm = (groupId = "", groups = []) => ({
    title: "",
    amount: "",
    category: "Food",
    date: todayStr(),
    note: "",
    groupId,
    splitUsers: membersForGroup(groupId, groups),
});

export default function ExpenseForm({ editing, onSave, onCancel, error, groups = [], defaultGroupId = "" }) {
    const [form, setForm] = useState(() => blankForm(defaultGroupId, groups));
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        setForm(
            editing
                ? {
                    title: editing.title,
                    amount: String(editing.amount),
                    category: editing.category,
                    date: editing.date.slice(0, 10),
                    note: editing.note || "",
                    groupId: editing.groupId || "",
                    splitUsers: editing.splits?.length ? editing.splits.map((split) => String(split.user)) : membersForGroup(editing.groupId || "", groups),
                }
                : blankForm(defaultGroupId, groups)
        );
        setFormError("");
    }, [editing, defaultGroupId, groups]);

    const update = (field) => (e) => {
        const value = e.target.value;
        setFormError("");
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const selectedGroup = groups.find((group) => group._id === form.groupId);

    function changeGroup(event) {
        const groupId = event.target.value;
        setFormError("");
        setForm((prev) => ({ ...prev, groupId, splitUsers: membersForGroup(groupId, groups) }));
    }

    function toggleMember(memberId) {
        const id = String(memberId);
        setFormError("");
        setForm((prev) => ({
            ...prev,
            splitUsers: prev.splitUsers.includes(id) ? prev.splitUsers.filter((item) => item !== id) : [...prev.splitUsers, id],
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (form.groupId && !form.splitUsers.length) {
            setFormError("Select at least one person for this split");
            return;
        }
        setSubmitting(true);
        const ok = await onSave({ ...form, amount: Number(form.amount) });
        setSubmitting(false);
        if (ok && !editing) setForm(blankForm(defaultGroupId, groups));
    }

    return (
        <form className="form-card form" id="expense-form" onSubmit={handleSubmit}>
            <div className="form-header">
                <div><h2>{editing ? "Edit expense" : "Add expense"}</h2><p>{editing ? "Update the details below." : "Keep your spending records up to date."}</p></div>
                <span className="form-badge">₹</span>
            </div>
            {(formError || error) && <p className="error">{formError || error}</p>}

            <label>
                What did you spend on?
                <input required maxLength={100} placeholder="e.g. Grocery shopping" value={form.title} onChange={update("title")} />
            </label>

            <label>
                Amount
                <div className="amount-input"><span>₹</span><input type="number" step="0.01" min="0.01" required placeholder="0.00" value={form.amount} onChange={update("amount")} /></div>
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
                Split with
                <select value={form.groupId} onChange={changeGroup}>
                    <option value="">Personal expense</option>
                    {groups.map((group) => <option key={group._id} value={group._id}>{group.name} · {group.members.length} people</option>)}
                </select>
                {form.groupId && <span className="field-hint">This expense will be split equally with the group.</span>}
            </label>

            {selectedGroup && <div className="split-members"><div className="split-members-heading"><span>Split between</span><small>{form.splitUsers.length} selected</small></div><div className="member-checkboxes">{selectedGroup.members.map((member) => <label className="member-checkbox" key={member._id}><input type="checkbox" checked={form.splitUsers.includes(String(member._id))} onChange={() => toggleMember(member._id)} /><span className="checkbox-mark">✓</span><span className="member-check-name"><strong>{member.name}</strong><small>{member.email}</small></span></label>)}</div></div>}

            <label>
                Date
                <input type="date" required value={form.date} onChange={update("date")} />
            </label>

            <label>
                Note <span className="muted">(optional)</span>
                <textarea rows={2} maxLength={500} placeholder="Add a note for your records" value={form.note} onChange={update("note")} />
            </label>

            <div className="form-actions">
                <button type="submit" className="primary-button" disabled={submitting}>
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
