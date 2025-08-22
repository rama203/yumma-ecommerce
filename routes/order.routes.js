import express from 'express'
const router = express.Router()

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  payOrder,
  updateOrderStatus,
  getOrdersWithFilter,
  getOrdersGroupedByStatus
} from '../controllers/order.controller.js'

import auth from '../middlewares/auth.js'
import isAdmin from '../middlewares/isAdmin.js'

// ➤ Créer une commande (utilisateur connecté)
router.post('/', auth, createOrder)

// ➤ Voir ses propres commandes
router.get('/', auth, getMyOrders)

// ➤ Obtenir les commandes du client connecté
router.get('/me', auth, getMyOrders)

// ➤ Voir toutes les commandes (admin uniquement)
router.get('/all', auth, isAdmin, getAllOrders)

// ➤ Voir une commande par ID (admin ou propriétaire)
router.get('/:id', auth, getOrderById)

// ➤ Marquer une commande comme payée
router.put('/:id/pay', auth, payOrder)

// ➤ Changer le statut d'une commande (admin uniquement)
router.put('/:id/status', auth, isAdmin, updateOrderStatus)

// ➤ Filtrer les commandes côté admin
router.get('/admin/orders', auth, isAdmin, getOrdersWithFilter)

// ➤ Récupérer les commandes groupées par statut (admin uniquement)
router.get('/admin/orders-by-status', auth, isAdmin, getOrdersGroupedByStatus)

export default router