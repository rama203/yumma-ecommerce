// routes/test.route.js

import express from 'express';
const router = express.Router();

// Route GET de test
router.get('/', (req, res) => {
  res.json({ message: 'Connexion réussie au backend et au frontend! 🎉' });
});

// ✅ Export ESM
export default router;
