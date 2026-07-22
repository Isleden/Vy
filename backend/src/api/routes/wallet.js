import { Router } from "express";
import { getWalletBalance } from "../controllers/walletController.js";

const router = Router();

router.get("/balance", getWalletBalance);

export default router;
