// backend/src/controllers/invoices.controller.js
import { Invoice } from "../models/invoice.model.js";
import { Repair } from "../models/repair.model.js";

const TVA_RATE = Number(process.env.TVA_RATE || 0.2);

const toAmount = (value) => Number((Number(value || 0)).toFixed(2));

export async function createInvoice(req, res) {
  try {
    const { repairId } = req.body;
    const createdBy = req.user?.id;

    if (!createdBy) {
      return res.status(401).json({ message: "Utilisateur non authentifié" });
    }

    if (!repairId) {
      return res.status(400).json({ message: "Identifiant réparation requis" });
    }

    const repair = await Repair.findById(repairId).populate(
      "client",
      "name phone"
    );
    if (!repair) {
      return res.status(400).json({ message: "Réparation introuvable" });
    }

    if (repair.status !== "A_FACTURER") {
      return res.status(400).json({ message: "Cette réparation n'est pas prête à être facturée" });
    }

    const parts = toAmount(repair.partsCost);
    const laborTotal = toAmount(repair.laborHours * repair.laborRate);
    const totalHT = toAmount(parts + laborTotal);
    const tva = toAmount(totalHT * TVA_RATE);
    const totalTTC = toAmount(totalHT + tva);

    const invoice = await Invoice.create({
      repair: repair._id,
      client: repair.client || null,
      ticketNumber: repair.ticketNumber,
      clientName: repair.clientName || (repair.client ? repair.client.name : ""),
      clientPhone:
        repair.clientPhone || (repair.client ? repair.client.phone : ""),
      totalHT,
      tva,
      totalTTC,
      createdBy,
      createdByName: req.user?.name || req.user?.username || createdBy,
      createdByRole: req.user?.role,
      paid: false,
    });

    // marquer la réparation comme déjà facturée
    repair.status = "LIVRE";
    await repair.save();

    const payload = await invoice
      .populate("repair", "ticketNumber status")
      .populate("client", "name phone");

    res.status(201).json(payload);
  } catch (err) {
    console.error("Erreur création facture", err);
    res
      .status(400)
      .json({ message: "Erreur création facture", error: err.message });
  }
}

export async function getInvoices(req, res) {
  try {
    const { userId } = req.query;
    const filter = {};

    if (userId) {
      filter.createdBy = userId;
    } else if (req.user?.role !== "ADMIN") {
      filter.createdBy = req.user?.id;
    }

    const invoices = await Invoice.find(filter)
      .populate("repair", "ticketNumber status")
      .populate("client", "name phone")
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (err) {
    console.error("Erreur liste factures", err);
    res.status(500).json({ message: "Erreur liste factures" });
  }
}

export async function updateInvoice(req, res) {
  try {
    const { id } = req.params;
    const { totalHT, tva, totalTTC, paid } = req.body;

    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return res.status(404).json({ message: "Facture introuvable" });
    }

    if (req.user?.role !== "ADMIN" && invoice.createdBy !== req.user?.id) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    if (typeof totalHT === "number") invoice.totalHT = toAmount(totalHT);
    if (typeof tva === "number") invoice.tva = toAmount(tva);
    if (typeof totalTTC === "number") invoice.totalTTC = toAmount(totalTTC);
    if (typeof paid === "boolean") {
      invoice.paid = paid;
      invoice.paidAt = paid ? new Date() : null;
    }

    await invoice.save();
    res.json(invoice);
  } catch (err) {
    console.error("Erreur mise à jour facture", err);
    res.status(400).json({ message: "Erreur mise à jour facture" });
  }
}

export async function deleteInvoice(req, res) {
  try {
    const { id } = req.params;
    const invoice = await Invoice.findById(id);
    if (!invoice) {
      return res.status(404).json({ message: "Facture introuvable" });
    }

    if (req.user?.role !== "ADMIN" && invoice.createdBy !== req.user?.id) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const repair = await Repair.findById(invoice.repair);
    await invoice.deleteOne();

    if (repair) {
      repair.status = "A_FACTURER";
      await repair.save();
    }

    res.json({ message: "Facture supprimée" });
  } catch (err) {
    console.error("Erreur suppression facture", err);
    res.status(500).json({ message: "Erreur suppression facture" });
  }
}
