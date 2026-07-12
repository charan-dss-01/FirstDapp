import { Schema, model, Document } from 'mongoose';

export interface IPurchase extends Document {
  listing: Schema.Types.ObjectId;
  buyer: Schema.Types.ObjectId;
  buyerWallet: string;
  seller: Schema.Types.ObjectId;
  sellerWallet: string;
  paymentMethod: 'fiat_upi' | 'ada_crypto';
  amountPaid: number; // in INR
  adaAmount?: number; // in ADA
  cardanoTxHash: string; // payment tx hash
  carbonCreditsAwarded: number;
  co2Saved: number; // in KG
  greenCertificateHash?: string; // certificate minting tx hash
  greenCertificateAssetId?: string; // asset ID of certificate NFT
  certificateId: string;
  timestamp: Date;
}

const PurchaseSchema = new Schema<IPurchase>({
  listing: { type: Schema.Types.ObjectId, ref: 'Listing', required: true },
  buyer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  buyerWallet: { type: String, required: true },
  seller: { type: Schema.Types.ObjectId, ref: 'User', required: true },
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

export default model<IPurchase>('Purchase', PurchaseSchema);
