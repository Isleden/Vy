import { useState } from "react";
import VinylForm from "./components/VinylForm.jsx";
import OrderForm from "./components/OrderForm.jsx";
import WalletBalance from "./components/WalletBalance.jsx";
import "./css/App.css";

export default function App() {
  const [activityVersion, setActivityVersion] = useState(0);
  const bumpActivity = () => setActivityVersion((v) => v + 1);

  return (
    <div className="app">
      <WalletBalance refreshKey={activityVersion} />

      <header className="app-header">
        <h1>Vy</h1>
        
      </header>

      <div className="cards">
        <VinylForm onCreated={bumpActivity} />
        <OrderForm catalogVersion={activityVersion} onCreated={bumpActivity} />
      </div>
    </div>
  );
}
