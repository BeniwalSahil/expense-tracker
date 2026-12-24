"use client";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

const formatDate = (date) => new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));

export default function ExpenseList({ expenses, loading, onEdit, onDelete, canManage = () => true }) {
    if (loading) return <div className="list-state"><span className="spinner" />Loading transactions...</div>;
    if (!expenses.length) return <div className="list-state empty-state"><span className="empty-icon">₹</span><strong>No expenses found</strong><p>Try adjusting your filters or add a new expense.</p></div>;

    return (
        <div className="table-wrap">
            <table>
                <thead>
                    <tr>
                        <th>Transaction</th>
                        <th>Category</th>
                        <th>Date</th>
                        <th className="right">Amount</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {expenses.map((e) => (
                        <tr key={e._id}>
                            <td>
                                <div className="transaction-name"><span className="transaction-avatar">{e.title.charAt(0).toUpperCase()}</span><div><strong>{e.title}</strong>
                                {e.note && <div className="muted small">{e.note}</div>}
                                </div></div>
                            </td>
                            <td><span className={`badge badge-${e.category.toLowerCase()}`}>{e.category}</span></td>
                            <td className="date-cell">{formatDate(e.date)}</td>
                            <td className="right">{money.format(e.amount)}</td>
                            <td className="actions">
                                {canManage(e) ? <><button className="icon-button" onClick={() => onEdit(e)} aria-label={`Edit ${e.title}`}>Edit</button><button className="icon-button delete-button" onClick={() => onDelete(e)} aria-label={`Delete ${e.title}`}>Delete</button></> : <span className="view-only">View only</span>}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
