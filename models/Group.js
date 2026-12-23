import mongoose from "mongoose";

const GroupSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 80 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });

GroupSchema.index({ members: 1 });

export default mongoose.models.Group || mongoose.model("Group", GroupSchema);
