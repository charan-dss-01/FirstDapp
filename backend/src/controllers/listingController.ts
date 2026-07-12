import { Request, Response } from 'express';
import crypto from 'crypto';
import { AuthRequest } from '../middlewares/authMiddleware';
import Listing from '../models/Listing';
import User from '../models/User';
import { analyzeWasteImage } from '../services/geminiService';
import { registerListingTxCache } from '../services/cardanoService';

/**
 * Creates agricultural waste listing
 * Triggers Gemini AI analysis and saves data. Triggers explorer transaction caching.
 */
export const createListing = async (req: AuthRequest, res: Response) => {
  const walletAddress = req.user?.walletAddress;
  const {
    wasteName,
    quantity,
    quantityUnit,
    location,
    expectedPrice,
    description,
    cardanoTxHash // Provided by client when they anchor/sign transaction on frontend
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
    const farmer = await User.findOne({ walletAddress });
    if (!farmer || farmer.role !== 'farmer') {
      return res.status(404).json({ error: 'Farmer profile not found' });
    }

    const fileBuffer = req.file.buffer;
    const mimeType = req.file.mimetype;
    const base64Image = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;

    console.log(`Performing Gemini AI Waste classification for ${farmer.name || farmer.walletAddress}...`);
    const aiResult = await analyzeWasteImage(fileBuffer, mimeType, wasteName);

    // Calculate listing hash for Cardano metadata validation
    const listingContentString = `${Date.now()}-${walletAddress}-${aiResult.wasteType}-${quantity}`;
    const listingHash = crypto.createHash('sha256').update(listingContentString).digest('hex');

    const newListing = new Listing({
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
      await registerListingTxCache(
        cardanoTxHash,
        walletAddress,
        newListing._id.toString(),
        listingHash,
        newListing.wasteType,
        `${quantity} ${quantityUnit}`
      );
    }

    // Increment transaction metrics
    farmer.totalTransactions += 1;
    await farmer.save();

    res.status(201).json(newListing);
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ error: 'Server error during listing creation' });
  }
};

/**
 * Get all available listings
 */
export const getAvailableListings = async (req: Request, res: Response) => {
  try {
    const listings = await Listing.find({ status: 'available' })
      .populate('farmer', 'name trustLevel walletAddress')
      .sort({ createdAt: -1 });
    
    res.status(200).json(listings);
  } catch (error) {
    console.error('Get available listings error:', error);
    res.status(500).json({ error: 'Server error retrieving listings' });
  }
};

/**
 * Get listings created by a specific farmer
 */
export const getFarmerListings = async (req: AuthRequest, res: Response) => {
  const walletAddress = req.user?.walletAddress;

  if (!walletAddress) {
    return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
  }

  try {
    const listings = await Listing.find({ farmerWallet: walletAddress }).sort({ createdAt: -1 });
    res.status(200).json(listings);
  } catch (error) {
    console.error('Get farmer listings error:', error);
    res.status(500).json({ error: 'Server error retrieving farmer listings' });
  }
};

/**
 * Get listing details by ID
 */
export const getListingById = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const listing = await Listing.findById(id).populate('farmer', 'name trustLevel walletAddress');
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }
    res.status(200).json(listing);
  } catch (error) {
    console.error('Get listing details error:', error);
    res.status(500).json({ error: 'Server error retrieving listing details' });
  }
};
