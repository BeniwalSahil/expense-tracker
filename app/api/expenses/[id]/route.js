import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/mongodb";
import Expense from "@/models/Expense";
import mongoose from "mongoose";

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

export async function PUT(request, { params }) {
    try {
        await dbConnect();

        if (!mongoose.isValidObjectId(params.id)) {
            return NextResponse.json({ error: "Invalid id" }, { status: 400 });
        }

        const body = await request.json();
        const updated = await Expense.findByIdAndUpdate(params.id, body, {
            new: true,
            runValidators: true,
        });

        if (!updated) {
            return NextResponse.json({ error: "Expense not found" }, { status: 404 });
        }
        return NextResponse.json(updated);

    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }
}

// Delete api expenses id


export async function DELETE(request, { params }) {
    try {
        await dbConnect();

        if (!mongoose.isValidObjectId(params.id)) {
            return NextResponse.json({ error: "Invalid id" }, { status: 400 });
        }

        const deleted = await Expense.findByIdAndDelete(params.id);

        if (!deleted) {
            return NextResponse.json({ error: "Expense not found" }, { status: 400 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        return NextResponse.json({ error: "Failed to delete Expense" }, { status: 400 });
    }
}