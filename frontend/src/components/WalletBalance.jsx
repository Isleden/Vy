import { useState, useEffect } from "react";
import { getWalletBalance } from "../api/client.js";

export default function WalletBalance({ refreshKey }) {
  const [balance, setBalance] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getWalletBalance()
      .then((data) => {
        if (!cancelled) {
          setBalance(data.ada);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  return (
    <div className="wallet-balance" title={error || "Testnet wallet balance"}>
      {error ? "Balance unavailable" : balance === null ? "Loading balance…" : `${balance.toLocaleString()} tADA`}
    </div>
  );
}
