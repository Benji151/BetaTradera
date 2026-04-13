import { Schema } from "mongoose";

export const bidSchema = new Schema({
  userId: { type: String, required: true },
  amount: { type: Number, required: true },
  createdAt: { type: Date, required: true, default: Date.now },
});
