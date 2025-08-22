import mongoose from 'mongoose'
import dotenv from 'dotenv'
import Product from '../models/product.model.js'
import Category from '../models/category.model.js'

dotenv.config()

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    console.log("✅ Connecté à MongoDB")

    const category = await Category.findOne({ name: 'vêtements' })
    if (!category) {
      console.log("❌ Catégorie 'vêtements' introuvable")
      process.exit(1)
    }

    const updated = await Product.updateMany(
      { category: 'vêtements' },
      { category: category._id }
    )

    console.log(`✅ ${updated.modifiedCount} produit(s) mis à jour.`)
    process.exit(0)
  } catch (err) {
    console.error("❌ Erreur :", err.message)
    process.exit(1)
  }
}

run()