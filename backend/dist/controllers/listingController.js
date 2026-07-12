"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getListingById = exports.getFarmerListings = exports.getAvailableListings = exports.createListing = void 0;
const crypto_1 = __importDefault(require("crypto"));
const Listing_1 = __importDefault(require("../models/Listing"));
const User_1 = __importDefault(require("../models/User"));
const geminiService_1 = require("../services/geminiService");
const cardanoService_1 = require("../services/cardanoService");
/**
 * Creates agricultural waste listing
 * Triggers Gemini AI analysis and saves data. Triggers explorer transaction caching.
 */
const createListing = async (req, res) => {
    const walletAddress = req.user?.walletAddress;
    const { wasteName, quantity, quantityUnit, location, expectedPrice, description, cardanoTxHash // Provided by client when they anchor/sign transaction on frontend
     } = req.body;
    if (!walletAddress) {
        return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
    }
    if (!quantity || !location || !expectedPrice || !description) {
        return res.status(400).json({ error: 'Required listing fields are missing' });
    }
    if (!req.file) {
        return res.status(400).json({ error: 'Waste image is required' });
    }
    try {
        const farmer = await User_1.default.findOne({ walletAddress });
        if (!farmer || farmer.role !== 'farmer') {
            return res.status(404).json({ error: 'Farmer profile not found' });
        }
        const fileBuffer = req.file.buffer;
        const mimeType = req.file.mimetype;
        const base64Image = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
        console.log(`Performing Gemini AI Waste classification for ${farmer.name || farmer.walletAddress}...`);
        const aiResult = await (0, geminiService_1.analyzeWasteImage)(fileBuffer, mimeType, wasteName);
        // Calculate listing hash for Cardano metadata validation
        const listingContentString = `${Date.now()}-${walletAddress}-${aiResult.wasteType}-${quantity}`;
        const listingHash = crypto_1.default.createHash('sha256').update(listingContentString).digest('hex');
        const newListing = new Listing_1.default({
            wasteName: wasteName || aiResult.wasteType,
            wasteType: aiResult.wasteType,
            quantity: Number(quantity),
            quantityUnit: quantityUnit || 'KG',
            location,
            expectedPrice: Number(expectedPrice),
            description,
            imageUrl: base64Image,
            farmer: farmer._id,
            farmerWallet: walletAddress,
            status: 'available',
            aiAnalysis: aiResult,
            listingHash,
            cardanoTxHash // Real or client-generated transaction hash from browser signing
        });
        await newListing.save();
        // Cache the listing transaction inside our visual ledger explorer
        if (cardanoTxHash) {
            await (0, cardanoService_1.registerListingTxCache)(cardanoTxHash, walletAddress, newListing._id.toString(), listingHash, newListing.wasteType, `${quantity} ${quantityUnit}`);
        }
        // Increment transaction metrics
        farmer.totalTransactions += 1;
        await farmer.save();
        res.status(201).json(newListing);
    }
    catch (error) {
        console.error('Create listing error:', error);
        res.status(500).json({ error: 'Server error during listing creation' });
    }
};
exports.createListing = createListing;
/**
 * Get all available listings
 */
const getAvailableListings = async (req, res) => {
    try {
        const listings = await Listing_1.default.find({ status: 'available' })
            .populate('farmer', 'name trustLevel walletAddress')
            .sort({ createdAt: -1 });
        res.status(200).json(listings);
    }
    catch (error) {
        console.error('Get available listings error:', error);
        res.status(500).json({ error: 'Server error retrieving listings' });
    }
};
exports.getAvailableListings = getAvailableListings;
/**
 * Get listings created by a specific farmer
 */
const getFarmerListings = async (req, res) => {
    const walletAddress = req.user?.walletAddress;
    if (!walletAddress) {
        return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
    }
    try {
        const listings = await Listing_1.default.find({ farmerWallet: walletAddress }).sort({ createdAt: -1 });
        res.status(200).json(listings);
    }
    catch (error) {
        console.error('Get farmer listings error:', error);
        res.status(500).json({ error: 'Server error retrieving farmer listings' });
    }
};
exports.getFarmerListings = getFarmerListings;
/**
 * Get listing details by ID
 */
const getListingById = async (req, res) => {
    const { id } = req.params;
    try {
        const listing = await Listing_1.default.findById(id).populate('farmer', 'name trustLevel walletAddress');
        if (!listing) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        res.status(200).json(listing);
    }
    catch (error) {
        console.error('Get listing details error:', error);
        res.status(500).json({ error: 'Server error retrieving listing details' });
    }
};
exports.getListingById = getListingById;
