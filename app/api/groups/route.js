import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import User from "@/models/User";
import Group from "@/models/Group";

export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ error: "Please log in first" }, { status: 401 });

export async function GET() {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return unauthorized();
        const groups = await Group.find({ members: user._id }).populate("members", "name email").sort({ updatedAt: -1 }).lean();
        return NextResponse.json(groups);
    } catch (error) {
        return NextResponse.json({ error: "Could not load groups" }, { status: 503 });
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return unauthorized();

        const body = await request.json();
        const name = String(body.name || "").trim();
        const emails = Array.isArray(body.memberEmails) ? body.memberEmails : [];
        if (name.length < 2) return NextResponse.json({ error: "Give your group a name" }, { status: 400 });

        const invitedUsers = await User.find({ email: { $in: emails.map((email) => String(email).trim().toLowerCase()).filter(Boolean) } }).select("_id").lean();
        const memberIds = [...new Set([String(user._id), ...invitedUsers.map((member) => String(member._id))])];
        const group = await Group.create({ name, owner: user._id, members: memberIds });
        const saved = await Group.findById(group._id).populate("members", "name email").lean();
        return NextResponse.json(saved, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Could not create group" }, { status: 500 });
    }
}
