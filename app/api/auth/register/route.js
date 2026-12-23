import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import User from "@/models/User";
import { hashPassword, publicUser, startSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const name = String(body.name || "").trim();
        const email = String(body.email || "").trim().toLowerCase();
        const password = String(body.password || "");

        if (name.length < 2) return NextResponse.json({ error: "Please enter your name" }, { status: 400 });
        if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email" }, { status: 400 });
        if (password.length < 6) return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
        if (await User.exists({ email })) return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });

        const user = await User.create({ name, email, passwordHash: await hashPassword(password) });
        await startSession(user._id);
        return NextResponse.json({ user: publicUser(user) }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: "Could not create your account" }, { status: 500 });
    }
}
