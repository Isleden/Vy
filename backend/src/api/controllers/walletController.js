import { getLucid } from "../../blockchain/wallet.js";

export async function getWalletBalance(req, res) {
  try {
    const lucid = await getLucid();
    const address = await lucid.wallet().address();
    const utxos = await lucid.wallet().getUtxos();
    const lovelace = utxos.reduce((sum, u) => sum + u.assets.lovelace, 0n);

    res.json({ address, ada: Number(lovelace) / 1_000_000 });
  } catch (err) {
    res.status(502).json({ error: "Failed to fetch wallet balance", details: err.message });
  }
}
