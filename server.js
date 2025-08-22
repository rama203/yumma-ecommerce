import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import productRoutes from './routes/product.routes.js';
import userRoutes from './routes/user.routes.js';
import orderRoutes from './routes/order.routes.js';
import mailRoutes from './routes/mail.routes.js';
import { adminJs, adminRouter } from './admin.js';
import categoryRoutes from './routes/category.routes.js';
import adminRoutes from "./routes/admin.routes.js";
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    console.log('✅ Connecté à MongoDB Atlas');

    app.get('/', (req, res) => {
      res.send('Bienvenue sur l’API PFE e-commerce');
    });

    // Routes frontend
    app.use('/api/products', productRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/orders', orderRoutes);
    app.use('/api/mail', mailRoutes);
    app.use('/api/categories', categoryRoutes);

    // Routes backend admin isolées
    app.use("/backend-admin", adminRoutes);

    // Interface AdminJS
    app.use(adminJs.options.rootPath, adminRouter);

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
      console.log(`🔐 AdminJS disponible sur http://localhost:${PORT}${adminJs.options.rootPath}`);
    });
  } catch (err) {
    console.error('❌ Erreur MongoDB :', err);
  }
}

startServer();