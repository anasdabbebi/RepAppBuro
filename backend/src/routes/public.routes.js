import { Router } from "express";
import { getRepairByTicket } from "../services/repairs.service.js";

const router = Router();

router.get("/repairs", async (req, res) => {
  try {
    const { ticketNumber } = req.query;
    if (!ticketNumber) {
      return res.status(400).json({ message: "ticketNumber requis" });
    }

    const repair = await getRepairByTicket(ticketNumber);
    if (!repair) {
      return res.status(404).json({ message: "Reparation introuvable" });
    }

    res.json({
      ticketNumber: repair.ticketNumber,
      clientName: repair.clientName,
      deviceBrand: repair.deviceBrand,
      deviceModel: repair.deviceModel,
      status: repair.status,
      depositDate: repair.depositDate,
      expectedReturnDate: repair.expectedReturnDate,
      notes: repair.notes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
