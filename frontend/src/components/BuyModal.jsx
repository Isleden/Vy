import { useState } from "react";
import { createOrder } from "../api/client.js";

export default function BuyModal({ vinyl, onClose, onOrdered }) {
  const [customerName, setCustomerName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    setError(null);

    try {
      const data = await createOrder({
        vinyl_hash: vinyl.blockchain_hash,
        customer_name: customerName,
        quantity: Number(quantity),
      });
      setResult(data);
      onOrdered?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Buy &ldquo;{vinyl.title}&rdquo;</h2>
        <p className="modal-subtitle">
          {vinyl.artist} — ${vinyl.price}
        </p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="customer_name">Customer Name</label>
            <input
              id="customer_name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="quantity">Quantity</label>
            <input
              id="quantity"
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          <button className="submit-btn" type="submit" disabled={submitting}>
            {submitting ? "Submitting to chain…" : "Confirm Order"}
          </button>
        </form>

        {result && (
          <div className="result success">
            <div>status: {result.status}</div>
            <div>blockchain_hash: {result.blockchain_hash}</div>
          </div>
        )}
        {error && <div className="result error">{error}</div>}

        <button className="modal-close" type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
