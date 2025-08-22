import express from 'express'
const router = express.Router()

import * as userController from '../controllers/user.controller.js'
import auth from '../middlewares/auth.js'
import isAdmin from '../middlewares/isAdmin.js'

// ➤ Inscription
router.post('/register', userController.register)

// ➤ Connexion
router.post('/login', userController.login)

// ➤ Infos personnelles (profil)
router.get('/me', auth, userController.getMyProfile)

// ➤ Modifier ses infos (profil)
router.put('/me', auth, userController.updateMyProfile)

// ➤ Liste des utilisateurs (admin uniquement)
router.get('/', auth, isAdmin, userController.getAllUsers)

// ➤ Supprimer un utilisateur (admin uniquement)
router.delete('/:id', auth, isAdmin, userController.deleteUser)

export default router