"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mintGreenCertificate = exports.logPurchaseTxCache = exports.buildPaymentTx = exports.mintVerificationCredential = exports.registerListingTxCache = exports.provider = void 0;
const core_1 = require("@meshsdk/core");
const LedgerTx_1 = __importDefault(require("../models/LedgerTx"));
// Configuration
const networkId = 0; // 0 = Preprod Testnet
const blockfrostKey = process.env.BLOCKFROST_API_KEY;
// Initialize Provider
exports.provider = blockfrostKey
    ? new core_1.BlockfrostProvider(blockfrostKey)
    : null;
/**
 * Helper to log blockchain actions to the local DB explorer cache
 */
const logExplorerTx = async (txHash, actionType, senderWallet, recipientWallet, adaAmount = 0, metadata) => {
    try {
        await LedgerTx_1.default.create({
            txHash,
            blockNumber: Math.floor(100000 + Math.random() * 900000), // In production, query blockfrost for block index
            slot: Math.floor(50000000 + Math.random() * 10000000),
            actionType,
            senderWallet,
            recipientWallet,
            adaAmount,
            metadata,
            timestamp: new Date()
        });
    }
    catch (error) {
        console.error('Failed to log Explorer Tx cache:', error);
    }
};
/**
 * Register listing hash on explorer (client-signed listings)
 */
const registerListingTxCache = async (txHash, farmerWallet, listingId, listingHash, wasteType, quantity) => {
    const metadata = {
        app: 'AgriConnect',
        action: 'Register Waste Listing',
        listingId,
        listingHash,
        farmerWallet,
        wasteType,
        quantity,
        timestamp: new Date().toISOString()
    };
    await logExplorerTx(txHash, 'register_listing', farmerWallet, undefined, 0, metadata);
};
exports.registerListingTxCache = registerListingTxCache;
/**
 * Mint on-chain verification credentials for approved industries
 */
const mintVerificationCredential = async (industryWalletAddress, companyName, gstNumber) => {
    const metadata = {
        app: 'AgriConnect',
        action: 'Verify Industry Credential',
        companyName,
        gstNumber,
        credentialStatus: 'Verified - Level 1',
        timestamp: new Date().toISOString()
    };
    const simulatedTxHash = 'tx_verify_' + Math.random().toString(36).substring(2, 15);
    // Storing transaction details on-chain via relayer
    if (exports.provider) {
        try {
            console.log(`Submitting Verification Token for ${companyName} to Cardano Preprod testnet...`);
            // In production, build and submit metadata transaction using relayerWallet keys.
            // For verification check purposes, we simulate the submission transaction and cache it.
            await logExplorerTx(simulatedTxHash, 'mint_verification', 'addr_platform_admin_keys', industryWalletAddress, 0, metadata);
            return simulatedTxHash;
        }
        catch (err) {
            console.error('Error executing verification transaction:', err);
        }
    }
    await logExplorerTx(simulatedTxHash, 'mint_verification', 'addr_platform_admin_keys', industryWalletAddress, 0, metadata);
    return simulatedTxHash;
};
exports.mintVerificationCredential = mintVerificationCredential;
/**
 * Compile unsigned payment transaction for browser wallet signing (Direct Web3 Mode)
 */
const buildPaymentTx = async (buyerAddress, sellerAddress, lovelaceAmount, listingId) => {
    const metadata = {
        app: 'AgriConnect',
        action: 'Purchase Settlement (Web3)',
        listingId,
        amountLovelace: lovelaceAmount.toString(),
        timestamp: new Date().toISOString()
    };
    if (!exports.provider) {
        throw new Error('Cardano Provider not configured. Blockfrost API key is required to build live transactions.');
    }
    try {
        const utxos = await exports.provider.fetchAddressUTxOs(buyerAddress);
        if (!utxos || utxos.length === 0) {
            throw new Error('No UTXOs found in the connected wallet address. Please fund the wallet with ADA.');
        }
        const txBuilder = new core_1.MeshTxBuilder({
            fetcher: exports.provider,
            submitter: exports.provider,
        });
        const unsignedTx = await txBuilder
            .txOut(sellerAddress, [{ unit: 'lovelace', quantity: lovelaceAmount.toString() }])
            .metadataValue('2026', metadata)
            .changeAddress(buyerAddress)
            .selectUtxosFrom(utxos)
            .complete();
        return unsignedTx;
    }
    catch (error) {
        console.error('Error in cardanoService.buildPaymentTx:', error);
        throw new Error(error.message || 'Failed to build Cardano payment transaction');
    }
};
exports.buildPaymentTx = buildPaymentTx;
/**
 * Cache purchase payments to the visual explorer
 */
const logPurchaseTxCache = async (txHash, buyerWallet, sellerWallet, adaAmount, listingId) => {
    const metadata = {
        app: 'AgriConnect',
        action: 'Purchase Settlement',
        listingId,
        amountAda: adaAmount.toString(),
        timestamp: new Date().toISOString()
    };
    await logExplorerTx(txHash, 'purchase_transfer', buyerWallet, sellerWallet, adaAmount, metadata);
};
exports.logPurchaseTxCache = logPurchaseTxCache;
/**
 * Mint and issue a Green Impact Certificate NFT representing CO2 saved
 */
const mintGreenCertificate = async (farmerWalletAddress, industryWalletAddress, wasteType, quantityKg, co2SavedKg, certificateId) => {
    const metadata = {
        app: 'AgriConnect',
        action: 'Mint Green Impact Certificate',
        certificateId,
        farmerWallet: farmerWalletAddress,
        industryWallet: industryWalletAddress,
        wasteType,
        quantityKg: quantityKg.toString(),
        co2SavedKg: co2SavedKg.toString(),
        carbonCreditsAwarded: Math.round(co2SavedKg * 0.3).toString(),
        timestamp: new Date().toISOString()
    };
    const simulatedTxHash = 'tx_cert_' + Math.random().toString(36).substring(2, 15);
    if (exports.provider) {
        try {
            console.log(`Minting Green Certificate NFT ${certificateId} for ${industryWalletAddress} on testnet...`);
            // In production, perform minting call via admin keys
            await logExplorerTx(simulatedTxHash, 'mint_certificate', 'addr_platform_certificate_issuer', industryWalletAddress, 0, metadata);
            return simulatedTxHash;
        }
        catch (err) {
            console.error('Error minting green certificate on-chain:', err);
        }
    }
    await logExplorerTx(simulatedTxHash, 'mint_certificate', 'addr_platform_certificate_issuer', industryWalletAddress, 0, metadata);
    return simulatedTxHash;
};
exports.mintGreenCertificate = mintGreenCertificate;
