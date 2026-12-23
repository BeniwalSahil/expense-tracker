import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { publicUser, startSession, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const email = String(body.email || "").trim().toLowerCase();
        const password = String(body.password || "");
        const user = await User.findOne({ email });

        if (!user || !(await verifyPassword(password, user.passwordHash))) {
            return NextResponse.json({ error: "Email or password is incorrect" }, { status: 401 });
        }
        await startSession(user._id);
        return NextResponse.json({ user: publicUser(user) });
    } catch (error) {
        return NextResponse.json({ error: "Could not log you in" }, { status: 500 });
    }
}
