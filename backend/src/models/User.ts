import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  name?: string;
  email?: string;
  role: 'farmer' | 'industry' | 'admin' | null; // null represents newly signed-in user who hasn't selected their role/completed onboarding
  walletAddress: string; // Unique primary identifier (stake or payment address)
  isVerified: boolean;
  gstNumber?: string;
  businessRegNumber?: string;
  website?: string;
  factoryAddress?: string;
  contactPerson?: string;
  trustLevel: 'Level 1' | 'Level 2' | 'Level 3';
  co2Reduction: number; // in KG
  sustainabilityScore: number;
  totalTransactions: number;
  totalEarnings: number; // For farmers
  totalSpend: number; // For industries
  carbonCredits: number;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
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

export default model<IUser>('User', UserSchema);
