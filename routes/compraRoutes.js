import express from "express";
import { registrarCompra, listarRanking } from "../controllers/compraController.js";

const router = express.Router();

router.post("/comprar", registrarCompra);
router.get("/ranking", listarRanking);

export default router;
