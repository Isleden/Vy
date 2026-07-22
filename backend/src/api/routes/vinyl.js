import { Router } from "express";
import { createVinyl, listVinyl } from "../controllers/vinylController.js";

const router = Router();

router.get("/", listVinyl);
router.post("/", createVinyl);

export default router;
