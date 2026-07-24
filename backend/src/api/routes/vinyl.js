import { Router } from "express";
import { createVinyl, listVinyl, updateVinyl, deleteVinyl } from "../controllers/vinylController.js";

const router = Router();

router.get("/", listVinyl);
router.post("/", createVinyl);
router.put("/:hash", updateVinyl);
router.delete("/:hash", deleteVinyl);

export default router;
