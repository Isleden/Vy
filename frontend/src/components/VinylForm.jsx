import { useState } from "react";
import { createVinyl } from "../api/client.js";

export default function VinylForm({ onCreated }) {
  const [form, setForm] = useState({ title: "", artist: "", price: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    setError(null);

    try {
      const data = await createVinyl({
        title: form.title,
        artist: form.artist,
        price: Number(form.price),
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
      <h2>Add Vinyl Record</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="artist">Artist</label>
          <input
            id="artist"
            value={form.artist}
            onChange={(e) => updateField("artist", e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="price">Price</label>
          <input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => updateField("price", e.target.value)}
            required
          />
        </div>
        <button className="submit-btn" type="submit" disabled={submitting}>
          {submitting ? "Submitting to chain…" : "Create Vinyl Record"}
        </button>
      </form>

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
