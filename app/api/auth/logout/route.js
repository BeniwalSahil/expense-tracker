import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import { endSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
    await dbConnect();
    await endSession();
    return NextResponse.json({ success: true });
}
