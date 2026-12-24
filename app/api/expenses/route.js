import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Expense from "@/models/Expense";
import Group from "@/models/Group";
import { makeEqualSplits, validateExpenseInput } from "@/lib/expense-utils";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

// get the data
export async function GET(request) {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Please log in first" }, { status: 401 });
        const { searchParams } = new URL(request.url);
        const category = searchParams.get("category");
        const month = searchParams.get("month");
        const groupId = searchParams.get("groupId");

        const groups = await Group.find({ members: user._id }).select("_id").lean();
        const groupIds = groups.map((group) => group._id);
        if (groupId && !groupIds.some((id) => String(id) === String(groupId))) {
            return NextResponse.json({ error: "You are not a member of this group" }, { status: 403 });
        }
        const filter = groupId ? { groupId } : { $or: [{ owner: user._id }, { groupId: { $in: groupIds } }] };
        if (category && category !== "All") filter.category = category;

        if (month) {
            const [year, m] = month.split("-").map(Number);
            filter.date = {
                $gte: new Date(Date.UTC(year, m - 1, 1)),
                $lt: new Date(Date.UTC(year, m, 1)),
            };
        }

        const expenses = await Expense.find(filter).populate("paidBy", "name email").sort({ date: -1, createdAt: -1 }).lean();
        return NextResponse.json(expenses);
    } catch (error) {
        return NextResponse.json({ error: "Failed to load expenses" }, { status: 500 });
    }
}

// post api expenses

export async function POST(request) {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Please log in first" }, { status: 401 });
        const body = (await request.json()) || {};
        const input = validateExpenseInput(body);
        if (input.error) return NextResponse.json({ error: input.error }, { status: 400 });
        let groupId = body.groupId || null;
        if (groupId && !mongoose.isValidObjectId(groupId)) return NextResponse.json({ error: "Invalid group" }, { status: 400 });
        let paidBy = user._id;
        let splitType = "personal";
        let splits = [{ user: user._id, amount: input.value.amount }];

        if (groupId) {
            const group = await Group.findOne({ _id: groupId, members: user._id }).lean();
            if (!group) return NextResponse.json({ error: "You are not a member of this group" }, { status: 403 });
            const groupMemberIds = group.members.map((member) => String(member));
            const requestedMembers = Array.isArray(body.splitUsers) ? body.splitUsers.map((member) => String(member)) : groupMemberIds;
            const selectedMembers = [...new Set(requestedMembers)].filter((member) => groupMemberIds.includes(member));
            if (!selectedMembers.length) return NextResponse.json({ error: "Select at least one person for this split" }, { status: 400 });
            splitType = "equal";
            splits = makeEqualSplits(input.value.amount, selectedMembers);
        }
        const expense = await Expense.create({
            ...input.value,
            owner: user._id,
            groupId,
            paidBy,
            splitType,
            splits,
        });
        return NextResponse.json(expense, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }
}
