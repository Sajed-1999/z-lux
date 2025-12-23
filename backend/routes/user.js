import express from "express";
import pool from "../db.js";
import authRequired from "../middleware/authRequired.js";

const router = express.Router();

// GET /api/user/me  -> basic profile info from JWT id
router.get("/me", authRequired, async (req, res) => {
  try {
    if (req.user.role !== "user") {
      return res.status(403).json({ message: "Users only" });
    }

    const [rows] = await pool.query(
      "SELECT id, fullname, email FROM users WHERE id = ?",
      [req.user.id]
    );

    if (rows.length === 0) return res.status(404).json({ message: "User not found" });

    return res.json(rows[0]);
  } catch (err) {
    console.error("Me error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

// GET /api/user/my-rentals  -> list rentals for logged user
router.get("/my-rentals", authRequired, async (req, res) => {
  try {
    if (req.user.role !== "user") {
      return res.status(403).json({ message: "Users only" });
    }

    const [rows] = await pool.query(
      `
      SELECT
        r.*,
        c.brand,
        c.model,
        c.image_url,
        c.price_per_day
      FROM rentals r
      LEFT JOIN cars c ON c.id = r.car_id
      WHERE r.user_id = ?
      ORDER BY r.id DESC
      `,
      [req.user.id]
    );

    // Summary counts
    const [counts] = await pool.query(
      `
      SELECT
        SUM(status='pending')  AS pending,
        SUM(status='approved') AS approved,
        SUM(status='rejected') AS rejected
      FROM rentals
      WHERE user_id = ?
      `,
      [req.user.id]
    );

    return res.json({
      rentals: rows,
      summary: counts[0] || { pending: 0, approved: 0, rejected: 0 },
    });
  } catch (err) {
    console.error("My rentals error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
