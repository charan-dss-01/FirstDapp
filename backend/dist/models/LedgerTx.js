"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const LedgerTxSchema = new mongoose_1.Schema({
    txHash: { type: String, required: true, unique: true },
    blockNumber: { type: Number, required: true },
    slot: { type: Number, required: true },
    actionType: {
        type: String,
        enum: ['mint_verification', 'register_listing', 'purchase_transfer', 'mint_certificate'],
        required: true
    },
    senderWallet: { type: String, required: true },
    recipientWallet: { type: String },
    adaAmount: { type: Number, default: 0 },
    assets: [{
            unit: { type: String },
            quantity: { type: String },
            name: { type: String }
        }],
    metadata: { type: mongoose_1.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});
exports.default = (0, mongoose_1.model)('LedgerTx', LedgerTxSchema);
