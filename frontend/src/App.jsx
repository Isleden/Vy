import { Routes, Route } from "react-router-dom";
import StorefrontPage from "./pages/StorefrontPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import "./css/App.css";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<StorefrontPage />} />
      <Route path="/admin" element={<AdminPage />} />
    </Routes>
  );
}
