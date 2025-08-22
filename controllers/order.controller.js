//controllers/order.controller.js

import * as Product from '../models/product.model.js'
import * as  Order from '../models/order.model.js'
import {Parser} from "json2csv";

// ➤ Créer une commande avec validation stock et mise à jour du stock
export const createOrder = async (req, res) => {
  try {
    const { items } = req.body

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'La commande ne peut pas être vide.' })
    }

    const orderItems = []

    for (const item of items) {
      const product = await Product.findById(item.product)
      if (!product) {
        return res.status(404).json({ message:` Produit non trouvé : ${item.product}` })
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Stock insuffisant pour ${product.name} `})
      }

      // Mise à jour du stock
      product.stock -= item.quantity
      await product.save()

      // Construction d’un item de commande
      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      })
    }

    // Création et sauvegarde de la commande
    const totalAmount = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
    const newOrder = new Order({
      user: req.user._id,
      address: req.body.address,
      items: orderItems,
      totalAmount: totalAmount,
    })
    const savedOrder = await newOrder.save()

    res.status(201).json(savedOrder)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// ➤ Obtenir les commandes de l’utilisateur connecté
export const getMyOrders = async (req, res) => {
  try {
    const myOrders = await Order.find({ user: req.user._id }).populate('items.product')
    res.status(200).json(myOrders)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// ➤ Obtenir toutes les commandes (optionnel)
export const getAllOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const sort = req.query.sort || '-createdAt'

    const orders = await Order.find()
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('items.product')

    const totalOrders = await Order.countDocuments()

    res.status(200).json({
      currentPage: page,
      totalPages: Math.ceil(totalOrders / limit),
      totalOrders,
      orders,
    })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// ➤ Dashboard admin : filtrer les commandes par statut
export const getOrdersWithFilter = async (req, res) => {
  try {
    const status = req.query.status
    const filter = status ? { status } : {}
    const orders = await Order.find(filter).populate('items.product')
    res.status(200).json(orders)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// ➤ Statistiques : groupement par statut
export const getOrdersGroupedByStatus = async (req, res) => {
  try {
    const groupedOrders = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          orders: { $push: '$$ROOT' },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ])

    res.status(200).json(groupedOrders)
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// ➤ Détails d'une commande par ID
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.product')
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée' })
    }
    res.status(200).json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// ➤ Paiement d'une commande
export const payOrder = async (req, res) => {
  try {
    const { method, transactionId } = req.body
    const order = await Order.findById(req.params.id)

    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée' })
    }

    order.paymentInfo = {
      method: method || 'carte',
      status: 'payé',
      transactionId: transactionId || `tx-${Date.now()}`,
    }

    order.status = 'confirmée'

    await order.save()

    res.status(200).json({ message: 'Paiement effectué avec succès', order })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

// ➤ Mettre à jour le statut d’une commande
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    const allowedStatuses = ['en attente', 'confirmée', 'expédiée', 'livrée']

    if (!allowedStatuses.includes(status)) {
      return res
        .status(400)
        .json({ message:` Statut invalide. Choisissez parmi : ${allowedStatuses.join(', ')}` })
    }

    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: 'Commande non trouvée' })
    }

    order.status = status
    await order.save()

    res.status(200).json({ message: 'Statut mis à jour avec succès', order })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}

export const exportOrdersCSV = async (req, res) => {
  try {
    const orders = await Order.find().populate("user").populate("items.product");
    const data = orders.map(order => ({
      id: order._id,
      user: order.user.email,
      total: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('orders.csv');
    return res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};