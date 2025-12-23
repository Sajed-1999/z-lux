import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import rentalsRoutes from "./routes/rentals.js";
import carsRoutes from "./routes/cars.js";
import userRoutes from "./routes/user.js";

dotenv.config();

const app = express();

// parse JSON body
app.use(express.json());

// allow frontend on port 3000
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// serve uploaded files
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// test route
app.get("/api/ping", (req, res) => res.json({ message: "pong" }));

// mount routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/rentals", rentalsRoutes);
app.use("/api/cars", carsRoutes);
app.use("/api/user", userRoutes);

// start server (keep LAST)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Backend server running on port", PORT));
