// routes/category.routes.js

import express from 'express'
import {
  createCategory,
  getAllCategories,
  getProductsByCategory
} from '../controllers/category.controller.js'

const router = express.Router()

router.post('/', createCategory) // Créer une catégorie
router.get('/', getAllCategories) // Liste des catégories
router.get('/:categoryId/products', getProductsByCategory) // Produits d'une catégorie

export default router