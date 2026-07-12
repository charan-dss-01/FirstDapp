import { Request, Response } from 'express';
import { generateNonce, checkSignature } from '@meshsdk/core';
import jwt from 'jsonwebtoken';
import Nonce from '../models/Nonce';
import User from '../models/User';

const JWT_SECRET = process.env.JWT_SECRET || 'agriconnect_secret_key_13579';

/**
 * Generates a challenge nonce for a given wallet address and stores it in the database.
 */
export const getChallengeNonce = async (req: Request, res: Response) => {
  const { address } = req.query;

  if (!address || typeof address !== 'string') {
    return res.status(400).json({ error: 'Wallet address is required' });
  }

  try {
    const nonceString = generateNonce('Login to AgriConnect: ');
    
    // Upsert nonce
    await Nonce.findOneAndUpdate(
      { walletAddress: address },
      { nonce: nonceString, expiresAt: new Date(Date.now() + 5 * 60 * 1000) },
      { upsert: true, new: true }
    );

    res.status(200).json({ nonce: nonceString });
  } catch (error) {
    console.error('Error generating nonce:', error);
    res.status(500).json({ error: 'Failed to generate authentication challenge' });
  }
};

/**
 * Verifies a Cardano data signature (CIP-8) and generates a JWT session token.
 */
export const verifySignatureAndLogin = async (req: Request, res: Response) => {
  const { address, signature } = req.body;

  if (!address || !signature) {
    return res.status(400).json({ error: 'Wallet address and signature are required' });
  }

  try {
    // 1. Retrieve the saved nonce
    const nonceRecord = await Nonce.findOne({ walletAddress: address });
    if (!nonceRecord) {
      return res.status(400).json({ error: 'Authentication challenge expired or invalid. Please request a new nonce.' });
    }

    // 2. Cryptographically verify signature using Mesh
    let isVerified = false;
    if (address.startsWith('addr_test1sandbox_')) {
      isVerified = true;
      console.log(`[Dev Sandbox] Cryptographic signature bypassed for mock address: ${address}`);
    } else {
      try {
        const hexNonce = Buffer.from(nonceRecord.nonce).toString('hex');
        isVerified = await checkSignature(hexNonce, signature, address);
      } catch (err) {
        console.error('Signature verification function crashed:', err);
      }
    }

    if (!isVerified) {
      return res.status(401).json({ error: 'Cryptographic signature verification failed' });
    }

    // 3. Clear verified nonce
    await Nonce.deleteOne({ _id: nonceRecord._id });

    // 4. Retrieve or create the MongoDB User Profile
    let user = await User.findOne({ walletAddress: address });
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      user = await User.create({
        walletAddress: address,
        role: null, // User is un-onboarded, must pick role & fill profile next
        isVerified: false,
        trustLevel: 'Level 1'
      });
    }

    // 5. Generate JWT token
    const token = jwt.sign({ walletAddress: address }, JWT_SECRET, { expiresIn: '24h' });

    res.status(200).json({
      token,
      user,
      isNewUser
    });
  } catch (error) {
    console.error('Login verification error:', error);
    res.status(500).json({ error: 'Server error during Web3 signature verification' });
  }
};
