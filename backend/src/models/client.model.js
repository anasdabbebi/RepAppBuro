import mongoose from "mongoose";

const clientSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["particulier", "entreprise"], default: "particulier" },
    name: { type: String, required: true },
    address: { type: String },
    phone: { type: String, required: true },
    email: { type: String },
  },
  { timestamps: true }
);

export const Client = mongoose.model("Client", clientSchema);
