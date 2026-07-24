import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { listVinyl, deleteVinyl } from "../api/client.js";
import VinylForm from "../components/VinylForm.jsx";
import WalletBalance from "../components/WalletBalance.jsx";

export default function AdminPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [records, setRecords] = useState([]);
  const [listError, setListError] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deletingHash, setDeletingHash] = useState(null);

  useEffect(() => {
    let cancelled = false;

    listVinyl({ all: true })
      .then((data) => {
        if (cancelled) return;
        setRecords(data);
        setListError(null);
      })
      .catch((err) => {
        if (!cancelled) setListError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function bumpRefresh() {
    setRefreshKey((v) => v + 1);
  }

  async function handleDelete(record) {
    setDeleteError(null);
    setDeletingHash(record.blockchain_hash);

    try {
      await deleteVinyl(record.blockchain_hash);
      if (editing?.blockchain_hash === record.blockchain_hash) setEditing(null);
      bumpRefresh();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeletingHash(null);
    }
  }

  return (
    <div className="app">
      <WalletBalance refreshKey={refreshKey} />
      <Link to="/" className="corner-link">
        Back to Store
      </Link>

      <header className="app-header">
        <img src="/VyLOGO.png" alt="Vy Vinyl Store" className="app-logo app-logo-small" />
        <p>Admin — Manage stock</p>
      </header>

      <div className="cards single-card">
        <VinylForm
          editing={editing}
          onSaved={() => {
            setEditing(null);
            bumpRefresh();
          }}
          onCancelEdit={() => setEditing(null)}
        />
      </div>

      <h2 className="admin-list-heading">All Records</h2>

      {listError && <div className="result error">Could not load records: {listError}</div>}
      {deleteError && <div className="result error">{deleteError}</div>}

      <div className="admin-list">
        {records.map((record) => (
          <div className="admin-row" key={record.blockchain_hash || record.created_at}>
            <div className="admin-row-info">
              <strong>{record.title}</strong>
              <span> — {record.artist}</span>
              <span className={`status-pill status-${record.status}`}>{record.status}</span>
            </div>
            <div className="admin-row-price">${record.price}</div>
            <div className="admin-row-actions">
              <button
                className="modal-close"
                type="button"
                onClick={() => setEditing(record)}
                disabled={record.status !== "verified"}
              >
                Edit
              </button>
              <button
                className="modal-close danger"
                type="button"
                onClick={() => handleDelete(record)}
                disabled={(deletingHash !== null && deletingHash === record.blockchain_hash) || record.status !== "verified"}
              >
                {deletingHash !== null && deletingHash === record.blockchain_hash ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        ))}
        {records.length === 0 && !listError && <p className="empty-state">No records yet.</p>}
      </div>
    </div>
  );
}
