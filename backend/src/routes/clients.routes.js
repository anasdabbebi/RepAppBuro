import express from "express";
import {
  createClient,
  getClients,
  updateClient,
  deleteClient,
  getClientHistory,
} from "../controllers/clients.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", requireRole(["RSC", "RESP", "ADMIN"]), getClients);
router.post("/", requireRole(["RSC", "RESP", "ADMIN"]), createClient);
router.put("/:id", requireRole(["RSC", "RESP", "ADMIN"]), updateClient);
router.delete("/:id", requireRole(["RSC", "RESP", "ADMIN"]), deleteClient);
router.get("/:id/history", requireRole(["RSC", "RESP", "ADMIN"]), getClientHistory);

export default router;
