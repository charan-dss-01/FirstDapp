"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const ListingSchema = new mongoose_1.Schema({
    wasteName: { type: String },
    wasteType: { type: String, required: true },
    quantity: { type: Number, required: true },
    quantityUnit: { type: String, enum: ['KG', 'Tons'], default: 'KG' },
    location: { type: String, required: true },
    expectedPrice: { type: Number, required: true },
    description: { type: String, required: true },
    imageUrl: { type: String, required: true },
    farmer: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    farmerWallet: { type: String, required: true },
    status: { type: String, enum: ['available', 'pending', 'sold'], default: 'available' },
    aiAnalysis: {
        wasteType: { type: String },
        quality: { type: String, enum: ['Premium', 'Standard', 'Low'] },
        moisture: { type: String },
        suggestedPricePerTon: { type: Number },
        industrialUses: [{ type: String }],
        co2SavedPerKg: { type: Number },
        confidence: { type: Number },
        description: { type: String }
    },
    cardanoTxHash: { type: String },
    cardanoAssetId: { type: String },
    createdAt: { type: Date, default: Date.now }
});
exports.default = (0, mongoose_1.model)('Listing', ListingSchema);
