import mongoose from "mongoose";

import { CATEGORIES } from "@/lib/constants";

const ExpenseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 100 },
        amount: { type: Number, required: true, min: 0.01 },
        category: { type: String, required: true, enum: CATEGORIES },
        date: { type: Date, required: true, default: Date.now },
        note: { type: String, trim: true, maxlength: 500, default: "" },
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
        groupId: { type: mongoose.Schema.Types.ObjectId, ref: "Group", default: null },
        paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
        splitType: { type: String, enum: ["equal", "personal"], default: "personal" },
        splits: [{
            user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
            amount: { type: Number, min: 0 },
        }],
    },
    {
        timestamps: true
    }
);

ExpenseSchema.index({ date: -1 });

export default mongoose.models.Expense || mongoose.model("Expense", ExpenseSchema);
