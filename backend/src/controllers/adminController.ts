import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import User from '../models/User';
import Listing from '../models/Listing';
import Purchase from '../models/Purchase';
import { mintVerificationCredential } from '../services/cardanoService';

/**
 * Retrieve industries awaiting registration approval (Requires Admin check)
 */
export const getPendingIndustries = async (req: AuthRequest, res: Response) => {
  const adminWallet = req.user?.walletAddress;

  if (!adminWallet) {
    return res.status(401).json({ error: 'Unauthorized: Admin session missing' });
  }

  try {
    const admin = await User.findOne({ walletAddress: adminWallet, role: 'admin' });
    if (!admin) {
      return res.status(403).json({ error: 'Access denied: Admin role required' });
    }

    const pending = await User.find({ role: 'industry', isVerified: false }).sort({ createdAt: -1 });
    res.status(200).json(pending);
  } catch (error) {
    console.error('Get pending industries error:', error);
    res.status(500).json({ error: 'Server error retrieving pending industries' });
  }
};

/**
 * Approve industry credentials and mint Cardano verification NFT (Requires Admin check)
 */
export const verifyIndustry = async (req: AuthRequest, res: Response) => {
  const adminWallet = req.user?.walletAddress;
  const { industryId } = req.body;

  if (!adminWallet) {
    return res.status(401).json({ error: 'Unauthorized: Admin session missing' });
  }

  if (!industryId) {
    return res.status(400).json({ error: 'Industry ID is required' });
  }

  try {
    const admin = await User.findOne({ walletAddress: adminWallet, role: 'admin' });
    if (!admin) {
      return res.status(403).json({ error: 'Access denied: Admin role required' });
    }

    const industry = await User.findById(industryId);
    if (!industry || industry.role !== 'industry') {
      return res.status(404).json({ error: 'Industry profile not found' });
    }

    if (industry.isVerified) {
      return res.status(400).json({ error: 'Industry has already been verified' });
    }

    console.log(`Verifying industry ${industry.name} on-chain...`);
    // Mint industry credential NFT on Cardano Preprod Testnet
    const txHash = await mintVerificationCredential(
      industry.walletAddress,
      industry.name || 'Company',
      industry.gstNumber || 'N/A'
    );

    industry.isVerified = true;
    industry.trustLevel = 'Level 1'; // Sets trust level to verified
    await industry.save();

    res.status(200).json({
      message: 'Industry verified successfully on-chain',
      industry,
      cardanoTxHash: txHash
    });
  } catch (error) {
    console.error('Verify industry error:', error);
    res.status(500).json({ error: 'Server error during industry verification' });
  }
};

/**
 * Retrieve system-wide statistics for analytics dashboards (Requires Admin check)
 */
export const getGlobalStats = async (req: AuthRequest, res: Response) => {
  const adminWallet = req.user?.walletAddress;

  if (!adminWallet) {
    return res.status(401).json({ error: 'Unauthorized: Admin session missing' });
  }

  try {
    const admin = await User.findOne({ walletAddress: adminWallet, role: 'admin' });
    if (!admin) {
      return res.status(403).json({ error: 'Access denied: Admin role required' });
    }

    const totalFarmers = await User.countDocuments({ role: 'farmer' });
    const totalIndustries = await User.countDocuments({ role: 'industry' });
    const totalListings = await Listing.countDocuments();
    const totalTransactions = await Purchase.countDocuments();

    // Aggregations
    const carbonCreditsSum = await User.aggregate([
      { $group: { _id: null, total: { $sum: '$carbonCredits' } } }
    ]);
    const totalCarbonCredits = carbonCreditsSum[0]?.total || 0;

    const co2ReductionSum = await Purchase.aggregate([
      { $group: { _id: null, total: { $sum: '$co2Saved' } } }
    ]);
    const totalCo2Saved = co2ReductionSum[0]?.total || 0;

    const topFarmers = await User.find({ role: 'farmer' })
      .select('name carbonCredits co2Reduction walletAddress')
      .sort({ carbonCredits: -1 })
      .limit(5);

    const topIndustries = await User.find({ role: 'industry' })
      .select('name carbonCredits co2Reduction trustLevel')
      .sort({ carbonCredits: -1 })
      .limit(5);

    const mostTradedWaste = await Listing.aggregate([
      { $match: { status: 'sold' } },
      { $group: { _id: '$wasteType', count: { $sum: 1 }, totalQuantity: { $sum: '$quantity' } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Monthly growth calculation (last 6 months)
    const monthlySales = await Purchase.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' }
          },
          totalSpend: { $sum: '$amountPaid' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 6 }
    ]);

    res.status(200).json({
      summary: {
        totalFarmers,
        totalIndustries,
        totalListings,
        totalTransactions,
        totalCarbonCredits,
        totalCo2Saved
      },
      topFarmers,
      topIndustries,
      mostTradedWaste,
      monthlySales
    });
  } catch (error) {
    console.error('Get global stats error:', error);
    res.status(500).json({ error: 'Server error compiling system dashboard metrics' });
  }
};
