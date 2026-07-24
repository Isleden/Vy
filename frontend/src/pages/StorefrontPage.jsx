import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { listVinyl } from "../api/client.js";
import VinylCard from "../components/VinylCard.jsx";
import BuyModal from "../components/BuyModal.jsx";
import WalletBalance from "../components/WalletBalance.jsx";

export default function StorefrontPage() {
  const [records, setRecords] = useState([]);
  const [catalogError, setCatalogError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVinyl, setSelectedVinyl] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    listVinyl()
      .then((data) => {
        if (cancelled) return;
        setRecords(data);
        setCatalogError(null);
      })
      .catch((err) => {
        if (!cancelled) setCatalogError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return records;
    return records.filter(
      (v) => v.title.toLowerCase().includes(query) || v.artist.toLowerCase().includes(query)
    );
  }, [records, search]);

  return (
    <div className="app">
      <WalletBalance refreshKey={refreshKey} />
      <Link to="/admin" className="corner-link">
        Admin
      </Link>

      <header className="app-header">
        <img src="/VyLOGO.png" alt="Vy Vinyl Store" className="app-logo" />
        <p>Vinyl store, anchored on Cardano</p>
      </header>

      <div className="search-bar">
        <input
          type="search"
          placeholder="Search by title or artist…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search vinyl records"
        />
      </div>

      {catalogError && <div className="result error">Could not load catalog: {catalogError}</div>}

      {loading && (
        <div className="vinyl-grid">
          {[0, 1, 2].map((i) => (
            <div className="vinyl-card skeleton" key={i}>
              <div className="vinyl-card-image" />
              <div className="vinyl-card-body">
                <div className="skeleton-line" style={{ width: "70%" }} />
                <div className="skeleton-line" style={{ width: "50%" }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !catalogError && records.length === 0 && (
        <p className="empty-state">No records in stock yet.</p>
      )}

      {!loading && !catalogError && records.length > 0 && filteredRecords.length === 0 && (
        <p className="empty-state">No records match &ldquo;{search}&rdquo;.</p>
      )}

      {!loading && filteredRecords.length > 0 && (
        <>
          <p className="results-count">
            {filteredRecords.length} record{filteredRecords.length === 1 ? "" : "s"}
            {search.trim() ? ` matching "${search.trim()}"` : " in stock"}
          </p>
          <div className="vinyl-grid">
            {filteredRecords.map((vinyl) => (
              <VinylCard key={vinyl.blockchain_hash} vinyl={vinyl} onBuyClick={setSelectedVinyl} />
            ))}
          </div>
        </>
      )}

      {selectedVinyl && (
        <BuyModal
          vinyl={selectedVinyl}
          onClose={() => setSelectedVinyl(null)}
          onOrdered={() => setRefreshKey((v) => v + 1)}
        />
      )}
    </div>
  );
}
