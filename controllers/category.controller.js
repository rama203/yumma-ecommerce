// controllers/category.controller.js

import Category from '../models/category.model.js'

// ✅ Créer une catégorie
export const createCategory = async (req, res) => {
  try {
    const { name } = req.body
    const category = new Category({ name })
    await category.save()
    res.status(201).json(category)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// ✅ Obtenir toutes les catégories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 })
    res.json(categories)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// ✅ Obtenir les produits par catégorie
import Product from '../models/product.model.js'
export const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params
    const products = await Product.find({ category: categoryId }).populate('category')
    res.json({products})
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}