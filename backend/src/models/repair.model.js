import mongoose from "mongoose";

const repairSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true },
    clientName: { type: String, required: true },
    clientPhone: { type: String, required: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: "Client" },
    deviceBrand: { type: String, required: true },
    deviceModel: { type: String, required: true },
    depositDate: { type: Date, required: true },
    expectedReturnDate: { type: Date, required: true },
    status: {
      type: String,
      enum: [
        "EN_COURS",
        "EN_ATTENTE_PIECE",
        "TERMINE",
        "A_FACTURER",
        "LIVRE",
        "ANNULE",
      ],
      default: "EN_COURS",
    },
    description: String,
    notes: String,
    technician: String,
    partsCost: { type: Number, default: 0 },
    laborHours: { type: Number, default: 0 },
    laborRate: { type: Number, default: 45 },
  },
  { timestamps: true }
);

export const Repair = mongoose.model("Repair", repairSchema);
