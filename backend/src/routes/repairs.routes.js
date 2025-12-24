import { Router } from "express";
import {
  getRepairs,
  getRepair,
  createRepair,
  updateRepair,
  deleteRepair,
} from "../controllers/repairs.controller.js";
import {
  requireAuth,
  requireRole,
} from "../middleware/auth.middleware.js";

const router = Router();

router.use(requireAuth);

router.get(
  "/",
  requireRole(["RSC", "TECH", "RESP", "ADMIN"]),
  getRepairs
);
router.get(
  "/:id",
  requireRole(["RSC", "TECH", "RESP", "ADMIN"]),
  getRepair
);
router.post(
  "/",
  requireRole(["RSC", "RESP", "ADMIN"]),
  createRepair
);
router.put(
  "/:id",
  requireRole(["TECH", "RSC", "RESP", "ADMIN"]),
  updateRepair
);
router.delete(
  "/:id",
  requireRole(["RESP", "ADMIN"]),
  deleteRepair
);

export default router;
