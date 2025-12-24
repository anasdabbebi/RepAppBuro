import mongoose from "mongoose";

const partSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    quantity: {
      type: Number,
      default: 0,
      min: [0, "La quantité ne peut pas être négative"],
    },
    price: {
      type: Number,
      default: 0,
      min: [0, "Le prix ne peut pas être négatif"],
    },
  },
  { timestamps: true }
);

export const Part = mongoose.model("Part", partSchema);
