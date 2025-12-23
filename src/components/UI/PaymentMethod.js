import React from "react";

const PaymentMethod = ({ value, onChange }) => {
  return (
    <div>
      <div className="payment mb-3">
        <input
          type="radio"
          name="paymentMethod"
          value="card"
          checked={value === "card"}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="ms-2">Card</label>
      </div>

      <div className="payment mb-3">
        <input
          type="radio"
          name="paymentMethod"
          value="paypal"
          checked={value === "paypal"}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="ms-2">PayPal</label>
      </div>

      <div className="payment mb-3">
        <input
          type="radio"
          name="paymentMethod"
          value="cash"
          checked={value === "cash"}
          onChange={(e) => onChange(e.target.value)}
        />
        <label className="ms-2">Cash</label>
      </div>
    </div>
  );
};

export default PaymentMethod;
