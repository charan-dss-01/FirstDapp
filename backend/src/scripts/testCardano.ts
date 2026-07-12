import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
import { checkSignature, generateNonce } from '@meshsdk/core';
import { provider, registerListingTxCache } from '../services/cardanoService';

// Load env variables
dotenv.config({ path: path.join(__dirname, '../../../.env') });

async function runTest() {
  console.log('--- Testing Cardano Blockchain Backend Integration ---');
  console.log('Blockfrost API Key configured:', !!process.env.BLOCKFROST_API_KEY);
  console.log('Provider initialized:', !!provider);

  // Connect to DB for cache testing
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/agriconnect';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB successfully.');
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err);
  }

  // 1. Test Nonce generation
  console.log('\n1. Testing Cryptographic Nonce Generation...');
  const nonce = generateNonce('Login to AgriConnect: ');
  console.log('Generated Nonce:', nonce);

  // 2. Test Listing Metadata Caching
  console.log('\n2. Testing Listing Cache Registration...');
  try {
    const mockFarmerAddress = 'addr_test1qzpkh7435fuyup390x89q39nux80asudjqwpeuh109asdjhasd';
    const txHash = 'tx_listing_cache_test_' + Math.random().toString(36).substring(2, 10);
    
    await registerListingTxCache(
      txHash,
      mockFarmerAddress,
      'test-listing-102',
      'abcde0123456789abcdef0123456789abcdef0123456789abcdef0123456789',
      'Sugarcane Bagasse',
      '10 Tons'
    );
    console.log('Cached transaction logged successfully with Hash:', txHash);
  } catch (error) {
    console.error('Error caching listing details:', error);
  }

  // Clean up
  await mongoose.disconnect();
  console.log('\n--- Cardano Integration Test Complete ---');
}

runTest();
