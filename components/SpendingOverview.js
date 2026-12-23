"use client";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const categoryColors = {
    Food: "#f59e0b",
    Transport: "#3b82f6",
    Housing: "#8b5cf6",
    Utilities: "#06b6d4",
    Entertainment: "#ec4899",
    Health: "#10b981",
    Shopping: "#f97316",
    Other: "#94a3b8",
};

export default function SpendingOverview({ expenses, periodLabel }) {
    const byCategory = expenses.reduce((acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
        return acc;
    }, {});
    const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, amount]) => sum + amount, 0);
    const max = entries[0]?.[1] || 1;

    return (
        <section className="panel overview-panel" id="overview">
            <div className="panel-header">
                <div>
                    <p className="eyebrow">BREAKDOWN</p>
                    <h2>Spending by category</h2>
                </div>
                <span className="period-pill">{periodLabel}</span>
            </div>
            {!entries.length ? (
                <div className="empty-overview"><span>◌</span><p>No spending data for this period yet.</p></div>
            ) : (
                <div className="category-chart">
                    {entries.map(([category, amount]) => {
                        const percentage = total ? Math.round((amount / total) * 100) : 0;
                        return (
                            <div className="category-row" key={category}>
                                <div className="category-meta"><span className="category-dot" style={{ background: categoryColors[category] || "#94a3b8" }} /><span>{category}</span><span className="category-percent">{percentage}%</span></div>
                                <div className="category-track"><div className="category-fill" style={{ width: `${(amount / max) * 100}%`, background: categoryColors[category] || "#94a3b8" }} /></div>
                                <strong>{money.format(amount)}</strong>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
