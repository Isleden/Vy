import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import vinylRoutes from "./api/routes/vinyl.js";
import ordersRoutes from "./api/routes/orders.js";
import walletRoutes from "./api/routes/wallet.js";

const app = express();

app.use(cors());
app.use(bodyParser.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/vinyl", vinylRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/wallet", walletRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
