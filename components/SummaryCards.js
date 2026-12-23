"use client";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "INR" });

export default function SummaryCards({ expenses }) {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);

    const byCategory = expenses.reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
    }, {});

    const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

    return (
        <section className="summary">
            <div className="card">
                <span className="muted">Total spent</span>
                <strong>{money.format(total)}</strong>
                <span className="muted small">{expenses.length} transactions</span>
            </div>

            <div className="card">
                <span className="muted">By category</span>
                {entries.length === 0 && <span className="muted small">No data yet</span>}
                {entries.map(([category, amount]) => (
                    <div key={category} className="bar-row">
                        <span>{category}</span>
                        <div className="bar">
                            <div style={{ width: `${(amount / total) * 100}%` }} />
                        </div>
                        <span>{money.format(amount)}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}