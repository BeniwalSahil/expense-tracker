import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        await dbConnect();
        const user = await getCurrentUser();
        if (!user) return NextResponse.json({ user: null }, { status: 401 });
        return NextResponse.json({ user });
    } catch (error) {
        return NextResponse.json({ error: "Authentication service is unavailable" }, { status: 503 });
    }
}
