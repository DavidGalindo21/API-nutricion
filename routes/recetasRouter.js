import express from "express";
import { verifyToken } from "../middleware/auth.js";
import { getRecetas } from "../controllers/recetasController.js";

const router = express.Router();

// 🔹 Obtener recetas filtradas por tipo
router.get("/", verifyToken, getRecetas);

export default router;