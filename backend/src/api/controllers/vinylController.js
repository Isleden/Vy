import { supabase } from "../../database/supabase.js";
import { submitMetadataTx } from "../../blockchain/txBuilder.js";
import { METADATA_LABELS } from "../../blockchain/metadataLabels.js";

export async function listVinyl(req, res) {
  const { data, error } = await supabase
    .from("vinyl_records")
    .select("blockchain_hash, title, artist, price, status, created_at")
    .eq("status", "verified")
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(500).json({ error: "Failed to fetch vinyl records", details: error.message });
  }

  return res.json(data);
}

export async function createVinyl(req, res) {
  const { title, artist, price } = req.body;

  if (!title || !artist || price === undefined || price === null) {
    return res.status(400).json({ error: "title, artist, and price are required" });
  }
  if (typeof price !== "number" || price < 0) {
    return res.status(400).json({ error: "price must be a non-negative number" });
  }

  const { data: record, error: insertError } = await supabase
    .from("vinyl_records")
    .insert({ title, artist, price, status: "pending" })
    .select()
    .single();

  if (insertError) {
    return res.status(500).json({ error: "Failed to save vinyl record", details: insertError.message });
  }

  try {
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
