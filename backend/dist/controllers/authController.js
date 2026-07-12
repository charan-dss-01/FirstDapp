"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifySignatureAndLogin = exports.getChallengeNonce = void 0;
const core_1 = require("@meshsdk/core");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const Nonce_1 = __importDefault(require("../models/Nonce"));
const User_1 = __importDefault(require("../models/User"));
const JWT_SECRET = process.env.JWT_SECRET || 'agriconnect_secret_key_13579';
/**
 * Generates a challenge nonce for a given wallet address and stores it in the database.
 */
const getChallengeNonce = async (req, res) => {
    const { address } = req.query;
    if (!address || typeof address !== 'string') {
        return res.status(400).json({ error: 'Wallet address is required' });
    }
    try {
        const nonceString = (0, core_1.generateNonce)('Login to AgriConnect: ');
        // Upsert nonce
        await Nonce_1.default.findOneAndUpdate({ walletAddress: address }, { nonce: nonceString, expiresAt: new Date(Date.now() + 5 * 60 * 1000) }, { upsert: true, new: true });
        res.status(200).json({ nonce: nonceString });
    }
    catch (error) {
        console.error('Error generating nonce:', error);
        res.status(500).json({ error: 'Failed to generate authentication challenge' });
    }
};
exports.getChallengeNonce = getChallengeNonce;
/**
 * Verifies a Cardano data signature (CIP-8) and generates a JWT session token.
 */
const verifySignatureAndLogin = async (req, res) => {
    const { address, signature } = req.body;
    if (!address || !signature) {
        return res.status(400).json({ error: 'Wallet address and signature are required' });
    }
    try {
        // 1. Retrieve the saved nonce
        const nonceRecord = await Nonce_1.default.findOne({ walletAddress: address });
        if (!nonceRecord) {
            return res.status(400).json({ error: 'Authentication challenge expired or invalid. Please request a new nonce.' });
        }
        // 2. Cryptographically verify signature using Mesh
        let isVerified = false;
        if (address.startsWith('addr_test1sandbox_')) {
            isVerified = true;
            console.log(`[Dev Sandbox] Cryptographic signature bypassed for mock address: ${address}`);
        }
        else {
            try {
                const hexNonce = Buffer.from(nonceRecord.nonce).toString('hex');
                isVerified = await (0, core_1.checkSignature)(hexNonce, signature, address);
            }
            catch (err) {
                console.error('Signature verification function crashed:', err);
            }
        }
        if (!isVerified) {
            return res.status(401).json({ error: 'Cryptographic signature verification failed' });
        }
        // 3. Clear verified nonce
        await Nonce_1.default.deleteOne({ _id: nonceRecord._id });
        // 4. Retrieve or create the MongoDB User Profile
        let user = await User_1.default.findOne({ walletAddress: address });
        let isNewUser = false;
        if (!user) {
            isNewUser = true;
            user = await User_1.default.create({
                walletAddress: address,
                role: null, // User is un-onboarded, must pick role & fill profile next
                isVerified: false,
                trustLevel: 'Level 1'
            });
        }
        // 5. Generate JWT token
        const token = jsonwebtoken_1.default.sign({ walletAddress: address }, JWT_SECRET, { expiresIn: '24h' });
        res.status(200).json({
            token,
            user,
            isNewUser
        });
    }
    catch (error) {
        console.error('Login verification error:', error);
        res.status(500).json({ error: 'Server error during Web3 signature verification' });
    }
};
exports.verifySignatureAndLogin = verifySignatureAndLogin;
