import { CATEGORIES } from "@/lib/constants";

export function validateExpenseInput(body = {}) {
    const title = String(body.title || "").trim();
    const amount = Number(body.amount);
    const category = String(body.category || "");
    const note = String(body.note || "").trim();
    const date = body.date ? new Date(body.date) : new Date();

    if (!title || title.length > 100) return { error: "Title must be between 1 and 100 characters" };
    if (!Number.isFinite(amount) || amount <= 0) return { error: "Enter a valid amount greater than zero" };
    if (!CATEGORIES.includes(category)) return { error: "Choose a valid category" };
    if (note.length > 500) return { error: "Note cannot exceed 500 characters" };
    if (Number.isNaN(date.getTime())) return { error: "Choose a valid date" };

    return { value: { title, amount: Math.round(amount * 100) / 100, category, date, note } };
}

export function makeEqualSplits(amount, memberIds) {
    const count = memberIds.length;
    if (!count) return [];
    const base = Math.floor((Number(amount) / count) * 100) / 100;
    const splits = memberIds.map((user, index) => ({
        user,
        amount: index === count - 1 ? Math.round((Number(amount) - base * (count - 1)) * 100) / 100 : base,
    }));
    return splits;
}
