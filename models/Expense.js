import mongoose, { Mongoose } from "mongoose";

import { CATEGORIES } from "@/lib/constants";

const ExpenseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 100 },
        amount: { type: Number, required: true, min: 0.01 },
        category: { type: String, required: true, enum: CATEGORIES },
        date: { type: Date, required: true, default: Date.now },
        note: { type: String, trim: true, maxlength: 500, default: "" },
    },
    {
        timestamps: true
    }
);

ExpenseSchema.index({ date: -1 });

export default mongoose.models.Expense || mongoose.model("Expense", ExpenseSchema);