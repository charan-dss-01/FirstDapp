import { Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import User from '../models/User';

/**
 * Gets user profile stats by wallet address (JWT validated)
 */
export const getUserProfile = async (req: AuthRequest, res: Response) => {
  const walletAddress = req.user?.walletAddress;

  if (!walletAddress) {
    return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
  }

  try {
    const user = await User.findOne({ walletAddress });
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ error: 'Server error retrieving user profile' });
  }
};

/**
 * Onboards user / updates role (JWT validated)
 */
export const onboardUser = async (req: AuthRequest, res: Response) => {
  const walletAddress = req.user?.walletAddress;
  const { name, role } = req.body;

  if (!walletAddress) {
    return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
  }

  if (!name || !role || !['farmer', 'industry'].includes(role)) {
    return res.status(400).json({ error: 'Name and valid role (farmer or industry) are required' });
  }

  try {
    const user = await User.findOne({ walletAddress });
    if (!user) {
      return res.status(404).json({ error: 'User profile not found' });
    }

    user.name = name;
    user.role = role;
    
    // Farmers are auto-verified in our SaaS flow, industries require business doc approval
    if (role === 'farmer') {
      user.isVerified = true;
    } else {
      user.isVerified = false;
    }
    
    await user.save();

    res.status(200).json({
      message: 'Onboarding completed successfully',
      user
    });
  } catch (error) {
    console.error('Onboard user error:', error);
    res.status(500).json({ error: 'Server error during onboarding' });
  }
};

/**
 * Updates industry profile with business documents (JWT validated)
 */
export const registerIndustryBusiness = async (req: AuthRequest, res: Response) => {
  const walletAddress = req.user?.walletAddress;
  const {
    gstNumber,
    businessRegNumber,
    factoryAddress,
    website,
    contactPerson,
    email
  } = req.body;

  if (!walletAddress) {
    return res.status(401).json({ error: 'Unauthorized: Wallet session missing' });
  }

  if (!gstNumber || !businessRegNumber || !factoryAddress || !email || !contactPerson) {
    return res.status(400).json({ error: 'Required business details are missing' });
  }

  try {
    const user = await User.findOne({ walletAddress });
    if (!user || user.role !== 'industry') {
      return res.status(404).json({ error: 'Industry user profile not found' });
    }

    user.gstNumber = gstNumber;
    user.businessRegNumber = businessRegNumber;
    user.factoryAddress = factoryAddress;
    user.website = website;
    user.contactPerson = contactPerson;
    user.email = email;
    user.isVerified = false; // Reset verification status to require admin re-approval

    await user.save();

    res.status(200).json({
      message: 'Business documents submitted for verification',
      user
    });
  } catch (error) {
    console.error('Register industry business error:', error);
    res.status(500).json({ error: 'Server error during business profile updates' });
  }
};
