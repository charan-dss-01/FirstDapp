"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const mongoose_1 = __importDefault(require("mongoose"));
const core_1 = require("@meshsdk/core");
const cardanoService_1 = require("../services/cardanoService");
// Load env variables
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../../.env') });
async function runTest() {
    console.log('--- Testing Cardano Blockchain Backend Integration ---');
    console.log('Blockfrost API Key configured:', !!process.env.BLOCKFROST_API_KEY);
    console.log('Provider initialized:', !!cardanoService_1.provider);
    // Connect to DB for cache testing
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/agriconnect';
        await mongoose_1.default.connect(mongoUri);
        console.log('Connected to MongoDB successfully.');
    }
    catch (err) {
        console.error('Failed to connect to MongoDB:', err);
    }
    // 1. Test Nonce generation
    console.log('\n1. Testing Cryptographic Nonce Generation...');
    const nonce = (0, core_1.generateNonce)('Login to AgriConnect: ');
    console.log('Generated Nonce:', nonce);
    // 2. Test Listing Metadata Caching
    console.log('\n2. Testing Listing Cache Registration...');
    try {
        const mockFarmerAddress = 'addr_test1qzpkh7435fuyup390x89q39nux80asudjqwpeuh109asdjhasd';
        const txHash = 'tx_listing_cache_test_' + Math.random().toString(36).substring(2, 10);
        await (0, cardanoService_1.registerListingTxCache)(txHash, mockFarmerAddress, 'test-listing-102', 'abcde0123456789abcdef0123456789abcdef0123456789abcdef0123456789', 'Sugarcane Bagasse', '10 Tons');
        console.log('Cached transaction logged successfully with Hash:', txHash);
    }
    catch (error) {
        console.error('Error caching listing details:', error);
    }
    // Clean up
    await mongoose_1.default.disconnect();
    console.log('\n--- Cardano Integration Test Complete ---');
}
runTest();
