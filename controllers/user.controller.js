//controllers/user.model.js

import  User from '../models/user.model.js'
import  jwt from 'jsonwebtoken'

// Fonction pour générer un token
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  )
}

// ➤ Inscription (register)
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'Email déjà utilisé' })
    }

    const newUser = new User({ name, email, password })
    const savedUser = await newUser.save()

    const token = generateToken(savedUser)

    res.status(201).json({
      message: 'Inscription réussie',
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role
      },
      token
    })
  } catch (error) {
    console.error("Erreur lors de l'inscription:", error)
    res.status(500).json({ message: "Erreur lors de l'inscription", error })
  }
}

// ➤ Connexion (login)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: 'Utilisateur introuvable' })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Mot de passe incorrect' })
    }

    const token = generateToken(user)

    res.status(200).json({
      message: 'Connexion réussie',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      token
    })
  } catch (error) {
    console.error("Erreur lors de la connexion:", error)
    res.status(500).json({ message: 'Erreur lors de la connexion', error })
  }
}

// ➤ Obtenir les infos de l'utilisateur connecté
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password')
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' })
    }
    res.status(200).json(user)
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération du profil', error })
  }
}

// ➤ Modifier ses propres infos (nom/email uniquement)
export const updateMyProfile = async (req, res) => {
  try {
    const userId = req.user.id
    const { name, email } = req.body

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, email },
      { new: true, runValidators: true }
    )

    res.status(200).json({
      message: 'Profil mis à jour avec succès',
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// ➤ Obtenir tous les utilisateurs (admin seulement)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password')
    res.status(200).json(users)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// ➤ Supprimer un utilisateur (admin uniquement)
export const deleteUser = async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id)
    if (!deletedUser) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' })
    }
    res.status(200).json({ message: 'Utilisateur supprimé avec succès' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}