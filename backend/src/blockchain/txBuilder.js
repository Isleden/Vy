import { getLucid } from "./wallet.js";

const MAX_METADATA_STRING_BYTES = 64;

// Cardano transaction metadata caps individual string values at 64 bytes.
function assertMetadataStringLimits(value) {
  if (typeof value === "string" && Buffer.byteLength(value, "utf8") > MAX_METADATA_STRING_BYTES) {
    throw new Error(`Metadata string exceeds Cardano's ${MAX_METADATA_STRING_BYTES}-byte limit: "${value}"`);
  }
  if (value && typeof value === "object") {
    for (const nested of Object.values(value)) assertMetadataStringLimits(nested);
  }
}

export async function submitMetadataTx(label, metadata) {
  assertMetadataStringLimits(metadata);

  const lucid = await getLucid();
  const address = await lucid.wallet().address();

  const tx = await lucid
    .newTx()
    .pay.ToAddress(address, { lovelace: 1_000_000n })
    .attachMetadata(label, metadata)
    .complete();

  const signedTx = await tx.sign.withWallet().complete();
  return signedTx.submit();
}
