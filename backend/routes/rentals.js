import express from "express";
import pool from "../db.js";

const router = express.Router();

// optional test
router.get("/test", (req, res) => res.json({ ok: true }));

// POST /api/rentals (create booking)
router.post("/", async (req, res) => {
  try {
    const {
      car_id,
      user_id,
      first_name,
      last_name,
      email,
      phone,
      start_date,
      end_date,
      payment_method, // ✅ NEW
    } = req.body;

    if (
      !user_id ||
      !car_id ||
      !first_name ||
      !last_name ||
      !email ||
      !phone ||
      !start_date ||
      !end_date
    ) {
      return res.status(400).json({
        message:
          "user_id, car_id, first_name, last_name, email, phone, start_date, end_date are required",
      });
    }

    // ✅ allow only 1 valid method
    const allowed = ["card", "paypal", "cash"];
    const pm = allowed.includes(String(payment_method || "").toLowerCase())
      ? String(payment_method).toLowerCase()
      : "card";

    const start = new Date(start_date);
    const end = new Date(end_date);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
    if (isNaN(diffDays) || diffDays < 1) {
      return res.status(400).json({
        message: "End date must be at least 1 full day after start date.",
      });
    }

    const [result] = await pool.query(
      `INSERT INTO rentals (user_id, car_id, first_name, last_name, email, phone, start_date, end_date, payment_method, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        Number(user_id),
        Number(car_id),
        first_name,
        last_name,
        email,
        phone,
        start_date,
        end_date,
        pm,
      ]
    );

    return res.status(201).json({
      message: "Booking submitted",
      rentalId: result.insertId,
      days: diffDays,
      payment_method: pm,
    });
  } catch (err) {
    console.error("Create rental error:", err);
    return res.status(500).json({
      message: "Server error",
      error: err.message,
      code: err.code,
      sqlMessage: err.sqlMessage,
    });
  }
});

export default router;
