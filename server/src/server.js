import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import postsRouter from "./routes/posts.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Social Feed API is running" });
});
app.use("/api/posts", postsRouter);
app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: err.message || "Server error" });
});

async function start() {
  try {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is missing. Configure server/.env.");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");
    app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
  } catch (error) {
    console.error("Could not start server:", error.message);
    process.exit(1);
  }
}
start();
