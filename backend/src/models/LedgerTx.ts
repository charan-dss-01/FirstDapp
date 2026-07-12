import { Schema, model, Document } from 'mongoose';

export interface ILedgerTx extends Document {
  txHash: string;
  blockNumber: number;
  slot: number;
  actionType: 'mint_verification' | 'register_listing' | 'purchase_transfer' | 'mint_certificate';
  senderWallet: string;
  recipientWallet?: string;
  adaAmount: number;
  assets?: Array<{
    unit: string;
    quantity: string;
    name: string;
  }>;
  metadata?: any;
  timestamp: Date;
}

const LedgerTxSchema = new Schema<ILedgerTx>({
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
  metadata: { type: Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now }
});

export default model<ILedgerTx>('LedgerTx', LedgerTxSchema);
