import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import authRoutes from './routes/authRoutes';
import userRoutes from './routes/userRoutes';
import listingRoutes from './routes/listingRoutes';
import purchaseRoutes from './routes/purchaseRoutes';
import adminRoutes from './routes/adminRoutes';
import LedgerTx from './models/LedgerTx';

// Load Environment Variables
dotenv.config();

// Create Express App
const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'AgriConnect Backend is active.' });
});

// Mounted Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/listings', listingRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/admin', adminRoutes);

// Cardano Ledger Explorer Cache Endpoint
app.get('/api/ledger', async (req, res) => {
  try {
    const transactions = await LedgerTx.find().sort({ timestamp: -1 });
    res.status(200).json(transactions);
  } catch (error) {
    console.error('Ledger API error:', error);
    res.status(500).json({ error: 'Server error retrieving Cardano ledger cache' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
