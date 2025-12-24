import express from "express";
import {
  getUsers,
  createUser,
  deleteUser,
} from "../controllers/users.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

// RSC/RESP doivent pouvoir sélectionner un technicien; ADMIN garde la vision totale
router.get("/", requireRole(["RSC", "RESP", "ADMIN"]), getUsers);

// La gestion des comptes est réservée à l'administrateur
router.post("/", requireRole(["ADMIN"]), createUser);
router.delete("/:id", requireRole(["ADMIN"]), deleteUser);

export default router;
