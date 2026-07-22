import { useState, useEffect } from "react";
import { createOrder, listVinyl } from "../api/client.js";

export default function OrderForm({ catalogVersion, onCreated }) {
  const [vinylOptions, setVinylOptions] = useState([]);
  const [catalogError, setCatalogError] = useState(null);
  const [form, setForm] = useState({ vinyl_hash: "", customer_name: "", quantity: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    listVinyl()
      .then((data) => {
        if (cancelled) return;
        setVinylOptions(data);
        setCatalogError(null);
        setForm((prev) => ({
          ...prev,
          vinyl_hash: prev.vinyl_hash || data[0]?.blockchain_hash || "",
        }));
      })
      .catch((err) => {
        if (!cancelled) setCatalogError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [catalogVersion]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    setError(null);

    try {
      const data = await createOrder({
        vinyl_hash: form.vinyl_hash,
        customer_name: form.customer_name,
        quantity: Number(form.quantity),
      });
      setResult(data);
      onCreated?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <h2>Place Order</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="vinyl_hash">Vinyl Record</label>
          <select
            id="vinyl_hash"
            value={form.vinyl_hash}
            onChange={(e) => updateField("vinyl_hash", e.target.value)}
            required
          >
            <option value="" disabled>
              {vinylOptions.length ? "Select a record…" : "No records available yet"}
            </option>
            {vinylOptions.map((v) => (
              <option key={v.blockchain_hash} value={v.blockchain_hash}>
                {v.title} — {v.artist} (${v.price})
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="customer_name">Customer Name</label>
          <input
            id="customer_name"
            value={form.customer_name}
            onChange={(e) => updateField("customer_name", e.target.value)}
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
            value={form.quantity}
            onChange={(e) => updateField("quantity", e.target.value)}
            required
          />
        </div>
        <button className="submit-btn" type="submit" disabled={submitting || !form.vinyl_hash}>
          {submitting ? "Submitting to chain…" : "Place Order"}
        </button>
      </form>

      {catalogError && <div className="result error">Could not load catalog: {catalogError}</div>}
      {result && (
        <div className="result success">
          <div>status: {result.status}</div>
          <div>blockchain_hash: {result.blockchain_hash}</div>
        </div>
      )}
      {error && <div className="result error">{error}</div>}
    </div>
  );
}
