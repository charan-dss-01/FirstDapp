import { Schema, model, Document } from 'mongoose';

export interface IListing extends Document {
  wasteName?: string;
  wasteType: string;
  quantity: number;
  quantityUnit: 'KG' | 'Tons';
  location: string;
  expectedPrice: number; // in INR
  description: string;
  imageUrl: string;
  farmer: Schema.Types.ObjectId;
  farmerWallet: string;
  status: 'available' | 'pending' | 'sold';
  aiAnalysis?: {
    wasteType: string;
    quality: 'Premium' | 'Standard' | 'Low';
    moisture: string;
    suggestedPricePerTon: number; // in INR
    industrialUses: string[];
    co2SavedPerKg: number; // KG CO2 saved per KG waste
    confidence: number;
    description: string;
  };
  cardanoTxHash?: string;
  cardanoAssetId?: string;
  createdAt: Date;
}

const ListingSchema = new Schema<IListing>({
  wasteName: { type: String },
  wasteType: { type: String, required: true },
  quantity: { type: Number, required: true },
  quantityUnit: { type: String, enum: ['KG', 'Tons'], default: 'KG' },
  location: { type: String, required: true },
  expectedPrice: { type: Number, required: true },
  description: { type: String, required: true },
  imageUrl: { type: String, required: true },
  farmer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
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

export default model<IListing>('Listing', ListingSchema);
