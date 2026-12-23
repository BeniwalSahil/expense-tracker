import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Expense from "@/models/Expense";
import Group from "@/models/Group";
import mongoose from "mongoose";
import { makeEqualSplits } from "@/lib/expense-utils";

export const dynamic = "force-dynamic";

const validId = (id) => mongoose.isValidObjectId(id);

export async function PUT(request, { params }) {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Please log in first" }, { status: 401 });
        if (!validId(params.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

        const body = await request.json();
        const current = await Expense.findOne({ _id: params.id, owner: user._id }).lean();
        if (!current) return NextResponse.json({ error: "Expense not found" }, { status: 404 });
        let groupId = body.groupId || null;
        let splits = [{ user: user._id, amount: Number(body.amount) }];
        let splitType = "personal";
        if (groupId) {
            const group = await Group.findOne({ _id: groupId, members: user._id }).lean();
            if (!group) return NextResponse.json({ error: "You are not a member of this group" }, { status: 403 });
            const groupMemberIds = group.members.map((member) => String(member));
            const requestedMembers = Array.isArray(body.splitUsers) ? body.splitUsers.map((member) => String(member)) : groupMemberIds;
            const selectedMembers = [...new Set(requestedMembers)].filter((member) => groupMemberIds.includes(member));
            if (!selectedMembers.length) return NextResponse.json({ error: "Select at least one person for this split" }, { status: 400 });
            splitType = "equal";
            splits = makeEqualSplits(body.amount, selectedMembers);
        }
        const updated = await Expense.findByIdAndUpdate(
            params.id,
            { title: body.title, amount: body.amount, category: body.category, date: body.date, note: body.note || "", groupId, paidBy: user._id, splitType, splits },
            { new: true, runValidators: true }
        );

        if (!updated) return NextResponse.json({ error: "Expense not found" }, { status: 404 });
        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ error: error.message || "Could not update expense" }, { status: 400 });
    }
}

export async function DELETE(request, { params }) {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ error: "Please log in first" }, { status: 401 });
        if (!validId(params.id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

        const deleted = await Expense.findOneAndDelete({ _id: params.id, owner: user._id });
        if (!deleted) return NextResponse.json({ error: "Expense not found" }, { status: 404 });
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
    }
}
