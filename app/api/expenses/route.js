import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Expense from "@/models/Expense";

// get the data
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const category = searchParams.get("category");
        const month = searchParams.get("month");

        const filter = {};
        if (category && category !== "All") filter.category = category;

        if (month) {
            const [year, m] = month.split("-").map(Number);
            filter.date = {
                $gte: new Date(Date.UTC(year, m - 1, 1)),
                $lt: new Date(Date.UTC(year, m, 1)),
            };
        }

        const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).lean();
        return NextResponse.json(expenses);
    } catch (error) {
        return NextResponse.json({ error: "Failed to load expenses" }, { status: 500 });
    }
}

// post api expenses

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const expense = await Expense.create(body);
        return NextResponse.json(expense, { status: 201 });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }
}