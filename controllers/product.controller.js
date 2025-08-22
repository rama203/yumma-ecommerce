//controllers/product.controller.js

import Product from '../models/product.model.js'
import cloudinary from '../config/cloudinary.js'
import fs from 'fs'
import  path from 'path'


// ➤ Créer un nouveau produit avec image uploadée
export const createProduct = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image du produit obligatoire' })
    }

    // ➤ Upload de l’image sur Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'products'
    })

    // ➤ Supprimer le fichier temporaire
    fs.unlinkSync(req.file.path)

    // ➤ Créer le produit avec l'URL Cloudinary
    const product = new Product({
      ...req.body,
      imageUrl: result.secure_url
    })

    const savedProduct = await product.save()

    res.status(201).json(savedProduct)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}

// ➤ Obtenir tous les produits avec filtres
export const getAllProducts = async (req, res) => {
  try {
    const {
      name,
      category,
      minPrice,
      maxPrice,
      sortBy,
      page = 1,
      limit = 10,
    } = req.query

    const query = {}

    if (name) {
      query.name = { $regex: name, $options: 'i' }
    }

    if (category) {
      query.category = category
    }

    if (minPrice || maxPrice) {
      query.price = {}
      if (minPrice) query.price.$gte = parseFloat(minPrice)
      if (maxPrice) query.price.$lte = parseFloat(maxPrice)
    }

    let sort = {}
    if (sortBy === 'priceAsc') sort.price = 1
    if (sortBy === 'priceDesc') sort.price = -1
    if (sortBy === 'newest') sort.createdAt = -1

    const skip = (parseInt(page) - 1) * parseInt(limit)

    const products = await Product.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))

    const total = await Product.countDocuments(query)

    res.status(200).json({
      products,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    })
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message })
  }
}

// ➤ Obtenir un produit par ID
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Produit non trouvé' })
    }
    res.status(200).json(product)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// ➤ Mettre à jour un produit
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
    if (!product) {
      return res.status(404).json({ message: 'Produit non trouvé' })
    }

    // Mettre à jour les champs envoyés
    if (req.body.name) product.name = req.body.name
    if (req.body.description) product.description = req.body.description
    if (req.body.price) product.price = req.body.price
    if (req.body.category) product.category = req.body.category

    // ➤ S'il y a une nouvelle image
  if (req.file) {
  const result = await cloudinary.uploader.upload(req.file.path, {
    folder: 'products'
  })

  fs.unlinkSync(req.file.path)

  product.imageUrl = result.secure_url
}

    const updatedProduct = await product.save()
    res.status(200).json(updatedProduct)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
}
// ➤ Supprimer un produit
export const deleteProduct = async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id)
    if (!deletedProduct) {
      return res.status(404).json({ message: 'Produit non trouvé' })
    }
    res.status(200).json({ message: 'Produit supprimé avec succès' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}



// ➤ Obtenir les 6 derniers produits ajoutés (pour la page d’accueil)
export const getLatestProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).limit(6)
    if (!products.length) {
      return res.status(404).json({ message: "Aucun produit trouvé" })
    }
    res.status(200).json(products)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Erreur serveur" })
  }
}

// ➤ Obtenir les alertes (stock bas, produits périmés, produits proches de péremption)
export const getProductAlerts = async (req, res) => {
  try {
    const now = new Date();
    const soon = new Date();
    soon.setDate(now.getDate() + 30); // configurable (ici 30 jours avant expiration)

    const lowStock = await Product.find({ stock: { $lt: 5 } }); // stock bas
    const expiring = await Product.find({ datePeremption: { $gte: now, $lte: soon } }); // expire bientôt
    const expired = await Product.find({ datePeremption: { $lt: now } }); // déjà expiré

    res.json({ lowStock, expiring, expired });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};