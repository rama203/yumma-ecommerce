//models/category.model.js

import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom de la catégorie est requis'],
    unique: true,
    trim: true,
    lowercase: true,
    minlength: [2, 'Le nom doit contenir au moins 2 caractères']
  }
}, {
  timestamps: true
})

const Category = mongoose.model('Category', categorySchema)
export default Category