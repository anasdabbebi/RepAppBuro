import { User } from "../models/user.model.js";

export async function getUsers(req, res) {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};

    console.log("🔍 Recherche users avec role:", role);

    const users = await User.find(query).select("-password").sort({ name: 1 });

    console.log("✅ Users trouvés:", users.length);
    res.json(users);
  } catch (err) {
    console.error("❌ Erreur liste users:", err);
    res.status(500).json({ message: "Erreur liste users" });
  }
}

export async function createUser(req, res) {
  try {
    const { name, email, username, password, role } = req.body;

    console.log("➕ Création user:", { name, username, role });

    // Vérifier unicité
    const existing = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (existing) {
      return res.status(400).json({
        message:
          existing.email === email
            ? "Email déjà utilisé"
            : "Username déjà utilisé",
      });
    }

    const user = await User.create({
      name,
      email,
      username,
      password, // ✅ Password en clair (à sécuriser plus tard)
      role,
    });

    console.log("✅ User créé:", user.username);

    const { password: _, ...userWithoutPassword } = user.toObject();
    res.status(201).json(userWithoutPassword);
  } catch (err) {
    console.error("❌ Erreur création user:", err);
    res.status(400).json({ message: "Erreur création user" });
  }
}

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;
    await User.findByIdAndDelete(id);
    res.json({ message: "User supprimé" });
  } catch (err) {
    console.error("❌ Erreur suppression user:", err);
    res.status(500).json({ message: "Erreur suppression user" });
  }
}
