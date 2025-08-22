
import Order from '../models/order.model.js';
import Product from '../models/product.model.js';
import User from '../models/user.model.js';
import { Parser } from 'json2csv';

// Statistiques
export const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    const revenueAgg = await Order.aggregate([{ $group: { _id: null, total: { $sum: "$totalAmount" } } }]);
    const revenue = revenueAgg[0]?.total || 0;

    const bestSellers = await Order.aggregate([
      { $unwind: "$items" },
      { $group: { _id: "$items.product", totalSold: { $sum: "$items.quantity" } } },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
      { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "product" } },
      { $unwind: "$product" },
      { $project: { name: "$product.nom", totalSold: 1 } }
    ]);

    res.json({ totalUsers, totalProducts, totalOrders, revenue, bestSellers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Alertes produits
export const getProductAlerts = async (req, res) => {
  try {
    const now = new Date();
    const soon = new Date();
    soon.setDate(now.getDate() + 30);

    const lowStock = await Product.find({ stock: { $lt: 5 } });
    const expiring = await Product.find({ datePeremption: { $gte: now, $lte: soon } });
    const expired = await Product.find({ datePeremption: { $lt: now } });

    res.json({ lowStock, expiring, expired });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Export CSV
export const exportOrdersCSV = async (req, res) => {
  try {
    const orders = await Order.find().populate('user').populate('items.product');

    const data = orders.map(order => ({
      id: order._id,
      user: order.user?.email,
      total: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
    }));

    const parser = new Parser();
    const csv = parser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment('orders.csv');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};