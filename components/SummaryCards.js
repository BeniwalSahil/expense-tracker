"use client";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function SummaryCards({ expenses, periodLabel }) {
    const total = expenses.reduce((sum, e) => sum + e.amount, 0);
    const average = expenses.length ? total / expenses.length : 0;

    const byCategory = expenses.reduce((acc, e) => {
        acc[e.category] = (acc[e.category] || 0) + e.amount;
        return acc;
    }, {});

    const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const topCategory = entries[0]?.[0] || "—";

    const cards = [
        { label: "Total spent", value: money.format(total), helper: periodLabel, icon: "₹", tone: "purple" },
        { label: "Transactions", value: expenses.length, helper: "recorded this period", icon: "↗", tone: "blue" },
        { label: "Average spend", value: money.format(average), helper: "per transaction", icon: "≈", tone: "green" },
        { label: "Top category", value: topCategory, helper: topCategory === "—" ? "no data yet" : money.format(entries[0][1]), icon: "✦", tone: "orange" },
    ];

    return <section className="summary-grid">
        {cards.map((card) => (
            <div className="stat-card" key={card.label}>
                <div className={`stat-icon ${card.tone}`}>{card.icon}</div>
                <div><span className="stat-label">{card.label}</span><strong className="stat-value">{card.value}</strong><span className="stat-helper">{card.helper}</span></div>
            </div>
        ))}
        </section>
}
