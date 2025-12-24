import { Part } from "../models/part.model.js";

const toNonNegative = (value, fallback = 0, { round = false } = {}) => {
  if (value === undefined || value === null || value === "") return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const normalized = round ? Math.round(parsed) : parsed;
  return normalized < 0 ? 0 : normalized;
};

export async function getParts(req, res) {
  try {
    const { q } = req.query;
    const filter = q
      ? {
          $or: [
            { reference: { $regex: q, $options: "i" } },
            { label: { $regex: q, $options: "i" } },
          ],
        }
      : {};

    const parts = await Part.find(filter).sort({ createdAt: -1 });
    res.json(parts);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Erreur lors de la récupération du stock" });
  }
}

export async function createPart(req, res) {
  try {
    const { reference, label, quantity = 0, price = 0 } = req.body;

    if (!reference || !label) {
      return res
        .status(400)
        .json({ message: "Référence et libellé sont obligatoires" });
    }

    const normalizedReference = reference.trim();
    const normalizedLabel = label.trim();

    const existing = await Part.findOne({ reference: normalizedReference });
    if (existing) {
      return res
        .status(409)
        .json({ message: "Cette référence existe déjà" });
    }

    const payload = {
      reference: normalizedReference,
      label: normalizedLabel,
      quantity: toNonNegative(quantity, 0, { round: true }),
      price: toNonNegative(price, 0),
    };

    const part = await Part.create(payload);
    res.status(201).json(part);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Erreur lors de la création de la pièce" });
  }
}

export async function updatePart(req, res) {
  try {
    const { id } = req.params;
    const { reference, label, quantity, price } = req.body;

    const part = await Part.findById(id);
    if (!part) {
      return res.status(404).json({ message: "Pièce introuvable" });
    }

    if (reference && reference.trim() !== part.reference) {
      const duplicate = await Part.findOne({ reference: reference.trim() });
      if (duplicate) {
        return res
          .status(409)
          .json({ message: "Une autre pièce utilise déjà cette référence" });
      }
      part.reference = reference.trim();
    }

    if (label) {
      part.label = label.trim();
    }

    if (quantity !== undefined) {
      part.quantity = toNonNegative(quantity, part.quantity, { round: true });
    }

    if (price !== undefined) {
      part.price = toNonNegative(price, part.price);
    }

    await part.save();
    res.json(part);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Erreur lors de la mise à jour de la pièce" });
  }
}

export async function adjustQuantity(req, res) {
  try {
    const { id } = req.params;
    const { delta } = req.body;
    const numericDelta = Number(delta);

    if (!Number.isFinite(numericDelta) || numericDelta === 0) {
      return res.status(400).json({ message: "Delta invalide" });
    }

    const part = await Part.findById(id);
    if (!part) {
      return res.status(404).json({ message: "Pièce introuvable" });
    }

    part.quantity = Math.max(0, part.quantity + Math.round(numericDelta));
    await part.save();
    res.json(part);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Erreur lors de l'ajustement du stock" });
  }
}

export async function deletePart(req, res) {
  try {
    const { id } = req.params;
    const part = await Part.findByIdAndDelete(id);

    if (!part) {
      return res.status(404).json({ message: "Pièce introuvable" });
    }

    res.status(204).send();
  } catch (err) {
    res
      .status(400)
      .json({ message: "Erreur lors de la suppression de la pièce" });
  }
}
