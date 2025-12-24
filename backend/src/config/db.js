import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/repappburo";

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log("MongoDB connecté✅");
  } catch (err) {
    console.error("Erreur connexion MongoDB", err);
    throw err;
  }
}
