// models/order.model.js
import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  items: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      },
      price: {
        type: Number,
        required: true
      }
    }
  ],
  totalAmount: {
    type: Number,
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  address: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['en attente', 'confirmée', 'expédiée', 'livrée'],
    default: 'en attente'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  paymentInfo: {
    method: {
      type: String,
      enum: ['carte', 'orange money', 'paypal', 'à la livraison'],
      required: true
    },
    status: {
      type: String,
      enum: ['en attente', 'payé', 'échoué'],
      default: 'en attente'
    },
    transactionId: {
      type: String,
      default: null
    }
  }
});

const Order = mongoose.model('Order', orderSchema);

// ✅ Export en ESM
export default Order;