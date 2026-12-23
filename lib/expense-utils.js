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
