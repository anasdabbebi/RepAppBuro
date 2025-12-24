import mongoose from "mongoose";

const invoiceSchema = new mongoose.Schema(
  {
    repair: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Repair",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: false,
    },

    ticketNumber: { type: String, required: true },
    clientName: { type: String, required: true },
    clientPhone: { type: String, required: true },

    totalHT: { type: Number, required: true },
    tva: { type: Number, required: true },
    totalTTC: { type: Number, required: true },

    createdBy: { type: String, required: true },
    createdByName: { type: String },
    createdByRole: { type: String },
    paid: { type: Boolean, default: false },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

export const Invoice = mongoose.model("Invoice", invoiceSchema);
