import express from "express";
import {
  getParts,
  createPart,
  updatePart,
  adjustQuantity,
  deletePart,
} from "../controllers/parts.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

router.get("/", requireRole(["RESP", "ADMIN"]), getParts);
router.post("/", requireRole(["RESP", "ADMIN"]), createPart);
router.put("/:id", requireRole(["RESP", "ADMIN"]), updatePart);
router.patch(
  "/:id/quantity",
  requireRole(["TECH", "RESP", "ADMIN"]),
  adjustQuantity
);
router.delete("/:id", requireRole(["RESP", "ADMIN"]), deletePart);

export default router;
