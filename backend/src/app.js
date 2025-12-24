import express from "express";
import cors from "cors";
import repairsRouter from "./routes/repairs.routes.js";
import publicRouter from "./routes/public.routes.js";
import clientsRouter from "./routes/clients.routes.js";
import usersRouter from "./routes/users.routes.js";
import partsRouter from "./routes/parts.routes.js";
import invoicesRouter from "./routes/invoices.routes.js";
import authRouter from "./routes/auth.routes.js";
import { connectDB } from "./config/db.js";

const app = express();

const allowedOrigins = ["http://localhost:3000", "http://localhost:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin non autorisee"));
    },
    credentials: true,
  })
);

app.use(express.json());

if (process.env.USE_MONGO === "true") {
  connectDB().catch((error) => {
    console.error("MongoDB indisponible, utilisation du store JSON", error);
  });
}

app.get("/health", (req, res) => {
  res.json({ status: "ok", dataSource: process.env.USE_MONGO ? "mongo" : "json" });
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/clients", clientsRouter);
app.use("/api/parts", partsRouter);
app.use("/api/invoices", invoicesRouter);
app.use("/api/repairs", repairsRouter);
app.use("/api/public", publicRouter);

export default app;
