import express from 'express'
const router = express.Router()


import * as productController from '../controllers/product.controller.js'
import auth from '../middlewares/auth.js'
import isAdmin from '../middlewares/isAdmin.js'
import { validateProduct } from '../middlewares/productValidator.js'
import { validationResult } from 'express-validator'
import upload from '../middlewares/upload.js'
// ➤ Gestion des erreurs de validation
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }
  next()
}

// ➤ Route publique : les derniers produits (pour page d’accueil)
router.get('/latest', productController.getLatestProducts)

// ➤ Route publique : obtenir un produit par ID
router.get('/:id', productController.getProductById)

// ➤ Route publique : consultation de tous les produits
router.get('/', productController.getAllProducts)


// ➤ Création de produit (admin uniquement, sans image)
router.post(
  '/',
  auth,
  isAdmin,
  upload.single('image'),
  validateProduct,
  handleValidationErrors,
  productController.createProduct
)

// ➤ Mise à jour d’un produit (admin uniquement)
router.put(
  '/:id',
  auth,
  isAdmin,
  upload.single('image'),
  validateProduct,
  handleValidationErrors,
  productController.updateProduct
)

// ➤ Suppression d’un produit (admin uniquement)
router.delete('/:id', auth, isAdmin, productController.deleteProduct)
router.get('/alerts', productController.getProductAlerts)

export default router