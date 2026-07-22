import dotenv from "dotenv";

dotenv.config();

const REQUIRED_KEYS = [
  "SUPABASE_URL",
  "SUPABASE_KEY",
  "BLOCKFROST_API_KEY",
  "BLOCKFROST_NETWORK",
  "WALLET_SEED_PHRASE",
];

const missing = REQUIRED_KEYS.filter((key) => !process.env[key]);
if (missing.length > 0 && process.env.NODE_ENV !== "test") {
  console.warn(`[env] Missing environment variables: ${missing.join(", ")}`);
}

export const env = {
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_KEY,
  blockfrostApiKey: process.env.BLOCKFROST_API_KEY,
  blockfrostNetwork: process.env.BLOCKFROST_NETWORK || "Preprod",
  walletSeedPhrase: process.env.WALLET_SEED_PHRASE,
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 3000,
};
