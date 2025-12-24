import { User } from "../models/user.model.js";

export async function login(req, res) {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });

    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Identifiants invalides" });
    }

    res.json({
      id: user._id,
      username: user.username,
      role: user.role,
    });
  } catch (err) {
    console.error("Erreur login", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
}

export async function seedUsers(req, res) {
  try {
    const count = await User.countDocuments();
    if (count > 0) {
      return res.json({ message: "Utilisateurs déjà présents" });
    }

    await User.insertMany([
      { username: "rsc1", password: "password", role: "RSC" },
      { username: "tech1", password: "password", role: "TECH" },
      { username: "resp1", password: "password", role: "RESP" },
      { username: "admin1", password: "password", role: "ADMIN" },
    ]);

    res.json({ message: "Utilisateurs de test créés" });
  } catch (err) {
    console.error("Erreur seed users", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
}
