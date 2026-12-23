import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Group from "@/models/Group";
import Expense from "@/models/Expense";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Please log in first" }, { status: 401 });
        if (!mongoose.isValidObjectId(params.id)) return NextResponse.json({ error: "Invalid group" }, { status: 400 });

        const group = await Group.findOne({ _id: params.id, members: user._id }).populate("members", "name email").lean();
        if (!group) return NextResponse.json({ error: "Group not found" }, { status: 404 });
        const expenses = await Expense.find({ groupId: group._id }).lean();
        const balances = Object.fromEntries(group.members.map((member) => [String(member._id), 0]));

        expenses.forEach((expense) => {
            if (expense.paidBy && balances[String(expense.paidBy)] !== undefined) balances[String(expense.paidBy)] += expense.amount;
            (expense.splits || []).forEach((split) => {
                if (balances[String(split.user)] !== undefined) balances[String(split.user)] -= split.amount;
            });
        });

        return NextResponse.json({
            group: { _id: group._id, name: group.name },
            members: group.members.map((member) => ({ ...member, balance: Math.round((balances[String(member._id)] || 0) * 100) / 100 })),
            expenseCount: expenses.length,
        });
    } catch (error) {
        return NextResponse.json({ error: "Could not load group balances" }, { status: 500 });
    }
}
