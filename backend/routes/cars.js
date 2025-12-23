import express from "express";
import pool from "../db.js";
import adminAuth from "../middleware/adminAuth.js";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "..", "uploads")),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + ext);
  },
});
const upload = multer({ storage });

/* =========================
   PUBLIC ROUTES
========================= */

// GET /api/cars  (list all cars)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM cars ORDER BY id DESC");
    res.json(rows);
  } catch (err) {
    console.error("List cars error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/cars/:id  (single car)
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query("SELECT * FROM cars WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Car not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


/* =========================
   ADMIN ROUTES
========================= */

// POST /api/cars  (add car + optional image upload)
router.post("/", adminAuth, upload.single("image"), async (req, res) => {
  try {
    const {
      brand,
      model,
      price_per_day,
      description,
      available,
      transmission,
      fuel_kmpl,
    } = req.body;

    if (!brand || !model || price_per_day === "" || price_per_day == null) {
      return res.status(400).json({
        message: "brand, model, price_per_day are required",
      });
    }

    const image_url = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(
      `INSERT INTO cars 
        (brand, model, price_per_day, image_url, description, available, transmission, fuel_kmpl)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        brand,
        model,
        Number(price_per_day),
        image_url,
        description || null,
        String(available) === "false" ? 0 : 1,
        transmission || "Automatic",
        fuel_kmpl === "" || fuel_kmpl === undefined ? null : Number(fuel_kmpl),
      ]
    );

    res.status(201).json({ message: "Car added", carId: result.insertId, image_url });
  } catch (err) {
    console.error("Add car error:", err);
    res.status(500).json({
      message: "Server error",
      code: err.code,
      sqlMessage: err.sqlMessage,
      error: err.message,
    });
  }
});

// PATCH /api/cars/:id  (edit car fields + status)
router.patch("/:id", adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const {
      brand,
      model,
      price_per_day,
      description,
      available,
      transmission,
      fuel_kmpl,
    } = req.body;

    const fields = [];
    const values = [];

    const add = (col, val) => {
      if (val !== undefined) {
        fields.push(`${col} = ?`);
        values.push(val);
      }
    };

    add("brand", brand);
    add("model", model);
    add("price_per_day", price_per_day !== undefined ? Number(price_per_day) : undefined);
    add("description", description);
    add(
      "available",
      available !== undefined
        ? (available === true || available === 1 || String(available) === "true" ? 1 : 0)
        : undefined
    );
    add("transmission", transmission);
    add(
      "fuel_kmpl",
      fuel_kmpl === ""
        ? null
        : fuel_kmpl !== undefined
        ? Number(fuel_kmpl)
        : undefined
    );

    if (fields.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }

    values.push(id);

    const [result] = await pool.query(
      `UPDATE cars SET ${fields.join(", ")} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Car not found" });
    }

    res.json({ message: "Car updated" });
  } catch (err) {
    console.error("Update car error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PATCH /api/cars/:id/availability  (quick status toggle)
router.patch("/:id/availability", adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { available } = req.body;

    if (available === undefined) {
      return res.status(400).json({ message: "available is required" });
    }

    const val =
      available === true || available === 1 || String(available) === "true" ? 1 : 0;

    const [result] = await pool.query(
      "UPDATE cars SET available = ? WHERE id = ?",
      [val, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Car not found" });
    }

    res.json({ message: "Availability updated" });
  } catch (err) {
    console.error("Availability error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/cars/:id  (delete car)
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query("DELETE FROM cars WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Car not found" });
    }

    res.json({ message: "Car deleted" });
  } catch (err) {
    console.error("Delete car error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
