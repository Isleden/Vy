import { useState, useEffect } from "react";
import { createVinyl, updateVinyl } from "../api/client.js";

const EMPTY_FORM = { title: "", artist: "", price: "", image_url: "" };

export default function VinylForm({ editing, onSaved, onCancelEdit }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editing) {
      setForm({
        title: editing.title,
        artist: editing.artist,
        price: String(editing.price),
        image_url: editing.image_url || "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setResult(null);
    setError(null);
  }, [editing]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    setError(null);

    const payload = {
      title: form.title,
      artist: form.artist,
      price: Number(form.price),
      image_url: form.image_url,
    };

    try {
      const data = editing ? await updateVinyl(editing.blockchain_hash, payload) : await createVinyl(payload);
      setResult(data);
      onSaved?.();
      if (!editing) setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <h2>{editing ? "Edit Vinyl Record" : "Add Vinyl Record"}</h2>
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
        <div className="field">
          <label htmlFor="image_url">Cover Image URL</label>
          <input
            id="image_url"
            type="url"
            placeholder="https://…"
            value={form.image_url}
            onChange={(e) => updateField("image_url", e.target.value)}
          />
        </div>
        <button className="submit-btn" type="submit" disabled={submitting}>
          {submitting ? "Submitting to chain…" : editing ? "Save Changes" : "Create Vinyl Record"}
        </button>
        {editing && (
          <button className="modal-close" type="button" onClick={onCancelEdit}>
            Cancel Edit
          </button>
        )}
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
