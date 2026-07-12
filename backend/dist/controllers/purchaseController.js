"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFarmerSales = exports.getIndustryPurchases = exports.completePurchase = exports.compilePurchaseTransaction = void 0;
const crypto_1 = __importDefault(require("crypto"));
const Listing_1 = __importDefault(require("../models/Listing"));
const User_1 = __importDefault(require("../models/User"));
const Purchase_1 = __importDefault(require("../models/Purchase"));
const cardanoService_1 = require("../services/cardanoService");
const INR_TO_ADA_RATE = 35; // 1 ADA = 35 INR
/**
 * Builds the unsigned transaction hex for purchasing a listing via connected browser wallet
 */
const compilePurchaseTransaction = async (req, res) => {
    const walletAddress = req.user?.walletAddress;
    const { listingId } = req.body;
    if (!walletAddress) {
        return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
    }
    if (!listingId) {
        return res.status(400).json({ error: 'Listing ID is required' });
    }
    try {
        const listing = await Listing_1.default.findById(listingId);
        if (!listing) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        if (listing.status !== 'available') {
            return res.status(400).json({ error: 'Listing is no longer available' });
        }
        const seller = await User_1.default.findById(listing.farmer);
        if (!seller) {
            return res.status(404).json({ error: 'Farmer profile not found' });
        }
        const priceADA = Number((listing.expectedPrice / INR_TO_ADA_RATE).toFixed(2));
        const lovelaceAmount = Math.round(priceADA * 1000000);
        // Build the unsigned raw transaction CBOR
        const unsignedTx = await (0, cardanoService_1.buildPaymentTx)(walletAddress, seller.walletAddress, lovelaceAmount, listing._id.toString());
        res.status(200).json({
            unsignedTx,
            priceADA
        });
    }
    catch (error) {
        console.error('Error compiling payment transaction:', error);
        res.status(500).json({ error: error.message || 'Failed to build Cardano payment transaction' });
    }
};
exports.compilePurchaseTransaction = compilePurchaseTransaction;
/**
 * Executes/Finalizes purchase details in MongoDB and mints Green Certificate on Cardano Preprod Testnet
 */
const completePurchase = async (req, res) => {
    const walletAddress = req.user?.walletAddress;
    const { listingId, cardanoTxHash } = req.body;
    if (!walletAddress) {
        return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
    }
    if (!listingId || !cardanoTxHash) {
        return res.status(400).json({ error: 'Listing ID and transaction hash are required' });
    }
    try {
        // 1. Fetch listing
        const listing = await Listing_1.default.findById(listingId);
        if (!listing) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        if (listing.status !== 'available') {
            return res.status(400).json({ error: 'Listing has already been sold' });
        }
        // 2. Fetch Buyer (Industry) & Seller (Farmer)
        const buyer = await User_1.default.findOne({ walletAddress });
        if (!buyer || buyer.role !== 'industry') {
            return res.status(404).json({ error: 'Only registered industries can purchase waste' });
        }
        if (!buyer.isVerified) {
            return res.status(400).json({ error: 'Industry registration documents are pending verification' });
        }
        const seller = await User_1.default.findById(listing.farmer);
        if (!seller) {
            return res.status(404).json({ error: 'Seller profile not found' });
        }
        // 3. Environmental calculations
        let quantityKg = listing.quantity;
        if (listing.quantityUnit === 'Tons') {
            quantityKg = listing.quantity * 1000;
        }
        const co2SavedFactor = listing.aiAnalysis?.co2SavedPerKg || 0.8;
        const co2Saved = quantityKg * co2SavedFactor;
        const carbonCredits = Math.round(co2Saved * 0.3);
        // 4. Generate & Mint Cardano Green Impact Certificate
        const certificateId = `CERT-${crypto_1.default.randomBytes(4).toString('hex').toUpperCase()}`;
        const certTxHash = await (0, cardanoService_1.mintGreenCertificate)(seller.walletAddress, buyer.walletAddress, listing.wasteType, quantityKg, co2Saved, certificateId);
        const priceADA = Number((listing.expectedPrice / INR_TO_ADA_RATE).toFixed(2));
        // 5. Create Purchase record
        const purchase = await Purchase_1.default.create({
            listing: listing._id,
            buyer: buyer._id,
            buyerWallet: walletAddress,
            seller: seller._id,
            sellerWallet: seller.walletAddress,
            paymentMethod: 'ada_crypto',
            amountPaid: listing.expectedPrice,
            adaAmount: priceADA,
            cardanoTxHash,
            carbonCreditsAwarded: carbonCredits,
            co2Saved,
            greenCertificateHash: certTxHash,
            certificateId
        });
        // 6. Update cached transactions in visual explorer
        await (0, cardanoService_1.logPurchaseTxCache)(cardanoTxHash, walletAddress, seller.walletAddress, priceADA, listing._id.toString());
        // 7. Update Listing Status
        listing.status = 'sold';
        await listing.save();
        // 8. Update Industry profile metrics
        buyer.totalSpend += listing.expectedPrice;
        buyer.co2Reduction += co2Saved;
        buyer.carbonCredits += carbonCredits;
        buyer.totalTransactions += 1;
        buyer.sustainabilityScore += Math.round(carbonCredits * 1.5);
        // Dynamic trust badge adjustments
        if (buyer.totalTransactions >= 50) {
            buyer.trustLevel = 'Level 3'; // Green Partner
        }
        else if (buyer.totalTransactions >= 10) {
            buyer.trustLevel = 'Level 2'; // Trusted
        }
        await buyer.save();
        // 9. Update Farmer profile metrics
        seller.totalEarnings += listing.expectedPrice;
        seller.co2Reduction += co2Saved;
        seller.carbonCredits += carbonCredits;
        seller.totalTransactions += 1;
        seller.sustainabilityScore += Math.round(carbonCredits * 1.2);
        await seller.save();
        res.status(201).json(purchase);
    }
    catch (error) {
        console.error('Finalize purchase error:', error);
        res.status(500).json({ error: 'Server error during purchase finalization' });
    }
};
exports.completePurchase = completePurchase;
/**
 * Get purchases made by a specific industry
 */
const getIndustryPurchases = async (req, res) => {
    const walletAddress = req.user?.walletAddress;
    if (!walletAddress) {
        return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
    }
    try {
        const buyer = await User_1.default.findOne({ walletAddress });
        if (!buyer)
            return res.status(404).json({ error: 'User profile not found' });
        const purchases = await Purchase_1.default.find({ buyer: buyer._id })
            .populate('listing', 'wasteType quantity quantityUnit imageUrl expectedPrice')
            .populate('seller', 'name walletAddress')
            .sort({ timestamp: -1 });
        res.status(200).json(purchases);
    }
    catch (error) {
        console.error('Get industry purchases error:', error);
        res.status(500).json({ error: 'Server error retrieving industry purchase history' });
    }
};
exports.getIndustryPurchases = getIndustryPurchases;
/**
 * Get sales transaction history for a farmer
 */
const getFarmerSales = async (req, res) => {
    const walletAddress = req.user?.walletAddress;
    if (!walletAddress) {
        return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
    }
    try {
        const farmer = await User_1.default.findOne({ walletAddress });
        if (!farmer)
            return res.status(404).json({ error: 'User profile not found' });
        const sales = await Purchase_1.default.find({ seller: farmer._id })
            .populate('listing', 'wasteType quantity quantityUnit expectedPrice')
            .populate('buyer', 'name gstNumber factoryAddress walletAddress')
            .sort({ timestamp: -1 });
        res.status(200).json(sales);
    }
    catch (error) {
        console.error('Get farmer sales error:', error);
        res.status(500).json({ error: 'Server error retrieving sales history' });
    }
};
exports.getFarmerSales = getFarmerSales;
