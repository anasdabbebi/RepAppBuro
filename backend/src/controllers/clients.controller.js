import { Client } from "../models/client.model.js";
import { Repair } from "../models/repair.model.js";

export async function createClient(req, res) {
  try {
    const client = await Client.create(req.body);
    res.status(201).json(client);
  } catch (err) {
    res.status(400).json({ message: "Erreur création client" });
  }
}

export async function getClients(req, res) {
  try {
    const { q } = req.query;
    let filter = {};
    if (q) {
      const regex = new RegExp(q, "i");
      filter = { $or: [{ name: regex }, { phone: regex }] };
    }
    const clients = await Client.find(filter).sort({ createdAt: -1 });
    res.json(clients);
  } catch (err) {
    res.status(500).json({ message: "Erreur liste clients" });
  }
}

export async function updateClient(req, res) {
  try {
    const { id } = req.params;
    const client = await Client.findByIdAndUpdate(id, req.body, { new: true });
    res.json(client);
  } catch (err) {
    res.status(400).json({ message: "Erreur mise à jour client" });
  }
}

export async function deleteClient(req, res) {
  try {
    const { id } = req.params;
    await Client.findByIdAndDelete(id);
    res.json({ message: "Client supprimé" });
  } catch (err) {
    res.status(400).json({ message: "Erreur suppression client" });
  }
}

export async function getClientHistory(req, res) {
  try {
    const { id } = req.params;
    const repairs = await Repair.find({ client: id }).sort({ createdAt: -1 });
    res.json(repairs);
  } catch (err) {
    res.status(500).json({ message: "Erreur historique client" });
  }
}
