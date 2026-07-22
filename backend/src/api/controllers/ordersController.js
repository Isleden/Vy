import { supabase } from "../../database/supabase.js";
import { submitMetadataTx } from "../../blockchain/txBuilder.js";
import { METADATA_LABELS } from "../../blockchain/metadataLabels.js";

export async function createOrder(req, res) {
  const { vinyl_hash, customer_name, quantity } = req.body;

  if (!vinyl_hash || !customer_name || !quantity) {
    return res.status(400).json({ error: "vinyl_hash, customer_name, and quantity are required" });
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: "quantity must be a positive integer" });
  }

  const { data: vinyl, error: vinylError } = await supabase
    .from("vinyl_records")
    .select("id")
    .eq("blockchain_hash", vinyl_hash)
    .single();

  if (vinylError || !vinyl) {
    return res.status(404).json({ error: "Vinyl record not found for given vinyl_hash" });
  }

  const { data: order, error: insertError } = await supabase
    .from("orders")
    .insert({ vinyl_id: vinyl.id, customer_name, quantity, status: "pending" })
    .select()
    .single();

  if (insertError) {
    return res.status(500).json({ error: "Failed to save order", details: insertError.message });
  }

  try {
    const txHash = await submitMetadataTx(METADATA_LABELS.ORDER, {
      id: order.id,
      vinyl_hash,
      customer_name,
      quantity: String(quantity),
    });

    const { data: updated, error: updateError } = await supabase
      .from("orders")
      .update({ blockchain_hash: txHash, status: "verified" })
      .eq("id", order.id)
      .select()
      .single();

    if (updateError) throw updateError;

    return res.status(201).json({
      blockchain_hash: updated.blockchain_hash,
      status: updated.status,
      created_at: updated.created_at,
    });
  } catch (err) {
    console.error("[orders] blockchain transaction failed:", err.message);

    await supabase
      .from("orders")
      .update({ status: "failed", error_message: err.message })
      .eq("id", order.id);

    return res.status(502).json({ error: "Blockchain transaction failed", details: err.message });
  }
}
