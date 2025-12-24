import {
  listRepairs,
  createRepair as createRepairService,
  updateRepair as updateRepairService,
  deleteRepair as deleteRepairService,
  getRepairById,
} from "../services/repairs.service.js";

function validatePayload(body = {}) {
  const required = [
    "clientName",
    "clientPhone",
    "deviceBrand",
    "deviceModel",
    "depositDate",
    "expectedReturnDate",
  ];
  const missing = required.filter((field) => !body[field]);
  if (missing.length) {
    const message = `Champs requis manquants: ${missing.join(", ")}`;
    const error = new Error(message);
    error.statusCode = 400;
    throw error;
  }
}

export const getRepairs = async (req, res) => {
  try {
    const repairs = await listRepairs();
    res.json(repairs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getRepair = async (req, res) => {
  try {
    const repair = await getRepairById(req.params.id);
    if (!repair) {
      return res.status(404).json({ error: "Reparation introuvable" });
    }
    res.json(repair);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createRepair = async (req, res) => {
  try {
    validatePayload(req.body);
    const savedRepair = await createRepairService(req.body);
    res.status(201).json(savedRepair);
  } catch (error) {
    res.status(error.statusCode || 400).json({ error: error.message });
  }
};

export const updateRepair = async (req, res) => {
  try {
    const updated = await updateRepairService(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: "Reparation introuvable" });
    }
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteRepair = async (req, res) => {
  try {
    const deleted = await deleteRepairService(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Reparation introuvable" });
    }
    res.json({ message: "Reparation supprimee" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
