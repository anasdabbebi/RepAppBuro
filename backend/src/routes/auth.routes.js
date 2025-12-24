import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";

const router = express.Router();

const DEFAULT_USERS = [
  {
    name: "Administrateur Atelier",
    email: "admin1@repappburo.test",
    username: "admin1",
    password: "password",
    role: "ADMIN",
  },
  {
    name: "Responsable Atelier",
    email: "resp1@repappburo.test",
    username: "resp1",
    password: "password",
    role: "RESP",
  },
  {
    name: "Service Client",
    email: "rsc1@repappburo.test",
    username: "rsc1",
    password: "password",
    role: "RSC",
  },
  {
    name: "Technicien Atelier",
    email: "tech1@repappburo.test",
    username: "tech1",
    password: "password",
    role: "TECH",
  },
];

let seedInProgress = false;

async function ensureDefaultUsers() {
  if (seedInProgress) return;
  seedInProgress = true;
  try {
    await Promise.all(
      DEFAULT_USERS.map((defaultUser) =>
        User.updateOne(
          { username: defaultUser.username },
          { $setOnInsert: defaultUser },
          { upsert: true }
        )
      )
    );
  } catch (error) {
    console.error("❌ Impossible d'initialiser les utilisateurs par défaut", error);
  } finally {
    seedInProgress = false;
  }
}

router.post("/login", async (req, res) => {
  try {
    await ensureDefaultUsers();
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    // ✅ Password en clair pour tests
    if (user.password !== password) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secret123",
      { expiresIn: "24h" }
    );

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Erreur login" });
  }
});

router.get("/me", async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Erreur profil" });
  }
});

export default router;
