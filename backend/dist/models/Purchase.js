"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const PurchaseSchema = new mongoose_1.Schema({
    listing: { type: mongoose_1.Schema.Types.ObjectId, ref: 'Listing', required: true },
    buyer: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    buyerWallet: { type: String, required: true },
    seller: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    sellerWallet: { type: String, required: true },
    paymentMethod: { type: String, enum: ['fiat_upi', 'ada_crypto'], required: true },
    amountPaid: { type: Number, required: true },
    adaAmount: { type: Number },
    cardanoTxHash: { type: String, required: true },
    carbonCreditsAwarded: { type: Number, required: true },
    co2Saved: { type: Number, required: true },
    greenCertificateHash: { type: String },
    greenCertificateAssetId: { type: String },
    certificateId: { type: String, required: true, unique: true },
    timestamp: { type: Date, default: Date.now }
});
exports.default = (0, mongoose_1.model)('Purchase', PurchaseSchema);
