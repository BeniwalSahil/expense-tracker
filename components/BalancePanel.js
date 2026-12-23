"use client";

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function BalancePanel({ group, balanceData, loading }) {
    if (!group) return <section className="panel split-card"><div className="split-card-icon">↗</div><h2>Split expenses with friends</h2><p>Select a group to see who owes whom, or create a new group from the sidebar.</p></section>;
    if (loading || !balanceData) return <section className="panel split-card"><div className="balance-loading">Loading balances...</div></section>;

    return <section className="panel split-card"><div className="panel-header balance-header"><div><p className="eyebrow">GROUP BALANCE</p><h2>{group.name}</h2></div><span className="member-pill">{balanceData.members.length} members</span></div><div className="balance-list">{balanceData.members.map((member) => <div className="balance-row" key={member._id}><span className="user-avatar small-avatar">{member.name.charAt(0).toUpperCase()}</span><div className="balance-name"><strong>{member.name}</strong>{member.email && <small>{member.email}</small>}</div><strong className={member.balance > 0.005 ? "positive" : member.balance < -0.005 ? "negative" : "settled"}>{member.balance > 0.005 ? `gets ${money.format(member.balance)}` : member.balance < -0.005 ? `owes ${money.format(Math.abs(member.balance))}` : "settled up"}</strong></div>)}</div><p className="balance-footnote">Expenses are split equally among everyone in this group.</p></section>;
}
