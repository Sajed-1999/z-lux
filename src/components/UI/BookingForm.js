import React, { useMemo, useState } from "react";
import "../../styles/booking-form.css";
import { Form, FormGroup } from "reactstrap";

const BookingForm = ({ carId, paymentMethod }) => {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    pickup_date: "",
    return_date: "",
  });

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const days = useMemo(() => {
    if (!form.pickup_date || !form.return_date) return 0;
    const start = new Date(form.pickup_date);
    const end = new Date(form.return_date);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return isNaN(diff) ? 0 : diff;
  }, [form.pickup_date, form.return_date]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    setErr("");
    setMsg("");

    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user?.id) {
      setErr("Please login first to book.");
      return;
    }

    if (!carId) {
      setErr("Car ID not found. Open this car from the cars list.");
      return;
    }

    if (days < 1) {
      setErr("Return date must be at least 1 full day after pickup date.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          car_id: carId,
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          phone: form.phone,
          start_date: form.pickup_date,
          end_date: form.return_date,
          payment_method: paymentMethod || "card", // ✅ NEW
        }),
      });

      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      if (!res.ok) {
        setErr(data.message || "Booking failed");
        return;
      }

      setMsg(
        `✅ Booking sent! (${days} day${days > 1 ? "s" : ""}) | Payment: ${
          (paymentMethod || "card").toUpperCase()
        }`
      );

      setForm({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        pickup_date: "",
        return_date: "",
      });
    } catch (e) {
      console.error("Booking error:", e);
      setErr("Server error. Check backend terminal / Network tab.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form onSubmit={submitHandler}>
      {err && <p style={{ color: "red", marginBottom: 10 }}>{err}</p>}
      {msg && <p style={{ color: "#d4af37", marginBottom: 10 }}>{msg}</p>}

      <FormGroup className="booking__form d-inline-block me-4 mb-4">
        <input
          type="text"
          name="first_name"
          placeholder="First Name"
          value={form.first_name}
          onChange={onChange}
          required
        />
      </FormGroup>

      <FormGroup className="booking__form d-inline-block ms-1 mb-4">
        <input
          type="text"
          name="last_name"
          placeholder="Last Name"
          value={form.last_name}
          onChange={onChange}
          required
        />
      </FormGroup>

      <FormGroup className="booking__form d-inline-block me-4 mb-4">
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
          required
        />
      </FormGroup>

      <FormGroup className="booking__form d-inline-block ms-1 mb-4">
        <input
          type="text"
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={onChange}
          required
        />
      </FormGroup>

      <FormGroup className="booking__form d-inline-block me-4 mb-4">
        <input
          type="date"
          name="pickup_date"
          value={form.pickup_date}
          onChange={onChange}
          required
        />
        <small className="text-muted" style={{ display: "block", marginTop: 6 }}>
          Pickup Date
        </small>
      </FormGroup>

      <FormGroup className="booking__form d-inline-block ms-1 mb-4">
        <input
          type="date"
          name="return_date"
          value={form.return_date}
          onChange={onChange}
          required
          min={form.pickup_date || undefined}
        />
        <small className="text-muted" style={{ display: "block", marginTop: 6 }}>
          Return Date
        </small>
      </FormGroup>

      {form.pickup_date && form.return_date && (
        <p style={{ marginTop: -6, marginBottom: 12, color: "#f2f2f2" }}>
          Duration: <b style={{ color: "#d4af37" }}>{days}</b> day{days > 1 ? "s" : ""}
        </p>
      )}

      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading ? "Booking..." : "Book Now"}
      </button>
    </Form>
  );
};

export default BookingForm;
