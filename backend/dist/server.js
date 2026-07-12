"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = require("./config/db");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const listingRoutes_1 = __importDefault(require("./routes/listingRoutes"));
const purchaseRoutes_1 = __importDefault(require("./routes/purchaseRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const LedgerTx_1 = __importDefault(require("./models/LedgerTx"));
// Load Environment Variables
dotenv_1.default.config();
// Create Express App
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Connect to MongoDB
(0, db_1.connectDB)();
// Middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Health Check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'AgriConnect Backend is active.' });
});
// Mounted Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/users', userRoutes_1.default);
app.use('/api/listings', listingRoutes_1.default);
app.use('/api/purchases', purchaseRoutes_1.default);
app.use('/api/admin', adminRoutes_1.default);
// Cardano Ledger Explorer Cache Endpoint
app.get('/api/ledger', async (req, res) => {
    try {
        const transactions = await LedgerTx_1.default.find().sort({ timestamp: -1 });
        res.status(200).json(transactions);
    }
    catch (error) {
        console.error('Ledger API error:', error);
        res.status(500).json({ error: 'Server error retrieving Cardano ledger cache' });
    }
});
// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
