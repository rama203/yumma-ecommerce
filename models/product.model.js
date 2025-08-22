//model/product.model.js

import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du produit est requis'],
    minlength: [3, 'Le nom doit contenir au moins 3 caractères']
  },
  price: {
    type: Number,
    required: [true, 'Le prix est requis'],
    min: [0, 'Le prix doit être un nombre positif']
  },
  stock: {
    type: Number,
    required: [true, 'Le stock est requis'],
    default: 0,
    min: [0, 'Le stock ne peut pas être négatif']
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'La catégorie est requise'],
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    minlength: [10, 'La description doit contenir au moins 10 caractères']
  },

  // Supprimé : image et métadonnées upload

  expirationDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  stockThreshold: {
    required: [true, 'Le seuil est requis'],
    type: Number,
    default: 5,
    min: [10, 'Le seuil de stock ne peut pas être inferieur à 10']
  }
})

const Product = mongoose.model('Product', productSchema)

export default Product