import { Schema, model, Document } from 'mongoose';

export interface INonce extends Document {
  walletAddress: string;
  nonce: string;
  expiresAt: Date;
}

const NonceSchema = new Schema<INonce>({
  walletAddress: { type: String, required: true, unique: true },
  nonce: { type: String, required: true },
  expiresAt: { type: Date, required: true, default: () => new Date(Date.now() + 5 * 60 * 1000) } // 5 mins
});

// Set up TTL index so nonces automatically delete after 5 minutes
NonceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default model<INonce>('Nonce', NonceSchema);
