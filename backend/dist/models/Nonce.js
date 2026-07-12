"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const NonceSchema = new mongoose_1.Schema({
    walletAddress: { type: String, required: true, unique: true },
    nonce: { type: String, required: true },
    expiresAt: { type: Date, required: true, default: () => new Date(Date.now() + 5 * 60 * 1000) } // 5 mins
});
// Set up TTL index so nonces automatically delete after 5 minutes
NonceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
exports.default = (0, mongoose_1.model)('Nonce', NonceSchema);
