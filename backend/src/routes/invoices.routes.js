// backend/src/routes/invoices.routes.js
import express from "express";
import {
  createInvoice,
  getInvoices,
  updateInvoice,
  deleteInvoice,
} from "../controllers/invoices.controller.js";
import {
  requireAuth,
  requireRole,
} from "../middleware/auth.middleware.js";

const router = express.Router();

// toutes les routes de facture nécessitent une auth
router.use(requireAuth);

// seuls RESP et ADMIN peuvent voir / créer des factures
router.get("/", requireRole(["RESP", "ADMIN"]), getInvoices);
router.post("/", requireRole(["RESP", "ADMIN"]), createInvoice);
router.put("/:id", requireRole(["RESP", "ADMIN"]), updateInvoice);
router.delete("/:id", requireRole(["RESP", "ADMIN"]), deleteInvoice);

export default router;
