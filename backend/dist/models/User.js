"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const UserSchema = new mongoose_1.Schema({
    name: { type: String },
    email: { type: String },
    role: { type: String, enum: ['farmer', 'industry', 'admin', null], default: null },
    walletAddress: { type: String, required: true, unique: true },
    isVerified: { type: Boolean, default: false },
    gstNumber: { type: String },
    businessRegNumber: { type: String },
    website: { type: String },
    factoryAddress: { type: String },
    contactPerson: { type: String },
    trustLevel: { type: String, enum: ['Level 1', 'Level 2', 'Level 3'], default: 'Level 1' },
    co2Reduction: { type: Number, default: 0 },
    sustainabilityScore: { type: Number, default: 0 },
    totalTransactions: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    totalSpend: { type: Number, default: 0 },
    carbonCredits: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});
exports.default = (0, mongoose_1.model)('User', UserSchema);
