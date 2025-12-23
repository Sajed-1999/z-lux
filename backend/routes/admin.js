import express from "express";
import pool from "../db.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

/**
 * GET /api/admin/stats
 * returns: usersCount, carsCount, pendingRentals
 */
router.get("/stats", adminAuth, async (req, res) => {
  try {
    const [[u]] = await pool.query("SELECT COUNT(*) AS usersCount FROM users");
    const [[c]] = await pool.query("SELECT COUNT(*) AS carsCount FROM cars");
    const [[p]] = await pool.query(
      "SELECT COUNT(*) AS pendingRentals FROM rentals WHERE status='pending'"
    );

    return res.json({
      usersCount: u.usersCount,
      carsCount: c.carsCount,
      pendingRentals: p.pendingRentals,
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * GET /api/admin/users
 * list users
 */
router.get("/users", adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, fullname, email, role FROM users ORDER BY id DESC"
    );
    return res.json(rows);
  } catch (err) {
    console.error("Admin users error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * GET /api/admin/rentals
 * list all rental requests (for approval page)
 */
router.get("/rentals", adminAuth, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        r.id,
        r.user_id,
        r.car_id,
        r.start_date,
        r.end_date,
        r.status,
        r.payment_method,                 -- ✅ NEW
        u.fullname,
        u.email,
        c.brand,
        c.model,
        c.price_per_day
      FROM rentals r
      LEFT JOIN users u ON u.id = r.user_id
      LEFT JOIN cars c ON c.id = r.car_id
      ORDER BY r.id DESC
    `);

    return res.json(rows);
  } catch (err) {
    console.error("Admin rentals list error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

/**
 * PATCH /api/admin/rentals/:id/status
 * body: { status: "approved" | "rejected" | "pending" }
 */
router.patch("/rentals/:id/status", adminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["pending", "approved", "rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const [result] = await pool.query(
      "UPDATE rentals SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Rental not found" });
    }

    return res.json({ message: "Status updated" });
  } catch (err) {
    console.error("Admin rentals status error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
