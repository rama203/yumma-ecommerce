// routes/admin.routes.js
import express from "express";
import { getStats, getProductAlerts, exportOrdersCSV } from "../controllers/admin.controller.js";

const router = express.Router();

// 📊 Statistiques pour le dashboard admin
router.get("/stats", getStats);

// ⚠ Alertes produits (stock faible, expiration prochaine, expirés)
router.get("/alerts", getProductAlerts);

// 📥 Export des commandes au format CSV
router.get("/export/orders", exportOrdersCSV);

export default router;