import { Lucid } from "@lucid-evolution/lucid";
import { createBlockfrostProvider } from "./blockfrost.js";
import { env } from "../config/env.js";

let lucidInstance = null;

export async function getLucid() {
  if (lucidInstance) return lucidInstance;

  const provider = createBlockfrostProvider();
  const lucid = await Lucid(provider, env.blockfrostNetwork);
  lucid.selectWallet.fromSeed(env.walletSeedPhrase);

  lucidInstance = lucid;
  return lucid;
}
