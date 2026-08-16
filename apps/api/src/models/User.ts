import { Schema, model, type Document } from 'mongoose';

export interface UserDocument extends Document {
  name: string;
  email: string;
  role: 'admin' | 'manager';
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    role: { type: String, enum: ['admin', 'manager'], default: 'manager' }
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });

export const User = model<UserDocument>('User', userSchema);
