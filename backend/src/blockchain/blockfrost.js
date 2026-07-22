import { Blockfrost } from "@lucid-evolution/lucid";
import { env } from "../config/env.js";

const NETWORK_URLS = {
  Preview: "https://cardano-preview.blockfrost.io/api/v0",
  Preprod: "https://cardano-preprod.blockfrost.io/api/v0",
  Mainnet: "https://cardano-mainnet.blockfrost.io/api/v0",
};

export function createBlockfrostProvider() {
  const url = NETWORK_URLS[env.blockfrostNetwork];
  if (!url) {
    throw new Error(
      `Unsupported BLOCKFROST_NETWORK "${env.blockfrostNetwork}". Use one of: ${Object.keys(NETWORK_URLS).join(", ")}`
    );
  }
  return new Blockfrost(url, env.blockfrostApiKey);
}
