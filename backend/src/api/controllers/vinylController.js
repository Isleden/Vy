import { supabase } from "../../database/supabase.js";
import { submitMetadataTx } from "../../blockchain/txBuilder.js";
import { METADATA_LABELS } from "../../blockchain/metadataLabels.js";

function parseVinylInput(body) {
  const { title, artist } = body;
  const price = Number(body.price);
  const imageUrl = typeof body.image_url === "string" && body.image_url.trim() ? body.image_url.trim() : null;
  return { title, artist, price, imageUrl };
}

function validateVinylInput({ title, artist, price }) {
  if (!title || !artist || !Number.isFinite(price)) {
    return "title, artist, and price are required";
  }
  if (price < 0) {
    return "price must be a non-negative number";
  }
  return null;
}

export async function listVinyl(req, res) {
  let query = supabase
    .from("vinyl_records")
    .select("blockchain_hash, title, artist, price, image_url, status, created_at")
    .order("created_at", { ascending: false });

  if (req.query.all !== "true") {
    query = query.eq("status", "verified");
  }

  const { data, error } = await query;

  if (error) {
    return res.status(500).json({ error: "Failed to fetch vinyl records", details: error.message });
  }

  return res.json(data);
}

export async function createVinyl(req, res) {
  const { title, artist, price, imageUrl } = parseVinylInput(req.body);

  const validationError = validateVinylInput({ title, artist, price });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const { data: record, error: insertError } = await supabase
    .from("vinyl_records")
    .insert({ title, artist, price, image_url: imageUrl, status: "pending" })
    .select()
    .single();

  if (insertError) {
    return res.status(500).json({ error: "Failed to save vinyl record", details: insertError.message });
  }

  try {
    // Only compact, fixed-length fields go on-chain — Cardano metadata caps
    // each string at 64 bytes, and image_url wouldn't reliably fit.
    const txHash = await submitMetadataTx(METADATA_LABELS.VINYL, {
      id: record.id,
      title,
      artist,
      price: String(price),
    });

    const { data: updated, error: updateError } = await supabase
      .from("vinyl_records")
      .update({ blockchain_hash: txHash, status: "verified" })
      .eq("id", record.id)
      .select()
      .single();

    if (updateError) throw updateError;

    return res.status(201).json({
      blockchain_hash: updated.blockchain_hash,
      status: updated.status,
      image_url: updated.image_url,
      created_at: updated.created_at,
    });
  } catch (err) {
    console.error("[vinyl] blockchain transaction failed:", err.message);

    await supabase
      .from("vinyl_records")
      .update({ status: "failed", error_message: err.message })
      .eq("id", record.id);

    return res.status(502).json({ error: "Blockchain transaction failed", details: err.message });
  }
}

export async function updateVinyl(req, res) {
  const { hash } = req.params;
  const { title, artist, price, imageUrl } = parseVinylInput(req.body);

  const validationError = validateVinylInput({ title, artist, price });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const { data: existing, error: findError } = await supabase
    .from("vinyl_records")
    .select("id")
    .eq("blockchain_hash", hash)
    .single();

  if (findError || !existing) {
    return res.status(404).json({ error: "Vinyl record not found for given hash" });
  }

  const { error: updateFieldsError } = await supabase
    .from("vinyl_records")
    .update({ title, artist, price, image_url: imageUrl, status: "pending" })
    .eq("id", existing.id);

  if (updateFieldsError) {
    return res.status(500).json({ error: "Failed to update vinyl record", details: updateFieldsError.message });
  }

  try {
    // Editing title/artist/price puts new data on-chain, so it gets its own
    // transaction — the old blockchain_hash is superseded by a new one.
    const txHash = await submitMetadataTx(METADATA_LABELS.VINYL, {
      id: existing.id,
      title,
      artist,
      price: String(price),
    });

    const { data: updated, error: finalizeError } = await supabase
      .from("vinyl_records")
      .update({ blockchain_hash: txHash, status: "verified" })
      .eq("id", existing.id)
      .select()
      .single();

    if (finalizeError) throw finalizeError;

    return res.json({
      blockchain_hash: updated.blockchain_hash,
      status: updated.status,
      image_url: updated.image_url,
      created_at: updated.created_at,
    });
  } catch (err) {
    console.error("[vinyl] update blockchain transaction failed:", err.message);

    await supabase
      .from("vinyl_records")
      .update({ status: "failed", error_message: err.message })
      .eq("id", existing.id);

    return res.status(502).json({ error: "Blockchain transaction failed", details: err.message });
  }
}

export async function deleteVinyl(req, res) {
  const { hash } = req.params;

  const { data: existing, error: findError } = await supabase
    .from("vinyl_records")
    .select("id")
    .eq("blockchain_hash", hash)
    .single();

  if (findError || !existing) {
    return res.status(404).json({ error: "Vinyl record not found for given hash" });
  }

  const { error: deleteError } = await supabase.from("vinyl_records").delete().eq("id", existing.id);

  if (deleteError) {
    // Postgres foreign key violation
    if (deleteError.code === "23503") {
      return res.status(409).json({ error: "Cannot delete: this record has existing orders" });
    }
    return res.status(500).json({ error: "Failed to delete vinyl record", details: deleteError.message });
  }

  return res.status(204).send();
}
