import mongoose, { Schema, Document } from 'mongoose';

export interface IAgentProfile extends Document {
  userId: mongoose.Types.ObjectId;
  companyName: string;
  bio?: string;
  website?: string;
  socials: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    linkedin?: string;
  };
  phone?: string;
  isVerified: boolean;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  businessHours?: {
    [key: number]: Array<{
      start: string;
      end: string;
      isClosed: boolean;
    }>;
  };
  specialties?: string[];
  certifications?: string[];
  yearsInBusiness?: number;
  createdAt: Date;
  updatedAt: Date;
}

const agentProfileSchema = new Schema<IAgentProfile>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  bio: {
    type: String,
    maxlength: 2000,
  },
  website: {
    type: String,
    maxlength: 500,
  },
  socials: {
    facebook: { type: String, maxlength: 500 },
    instagram: { type: String, maxlength: 500 },
    twitter: { type: String, maxlength: 500 },
    youtube: { type: String, maxlength: 500 },
    linkedin: { type: String, maxlength: 500 },
  },
  phone: {
    type: String,
    maxlength: 20,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  address: {
    street: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    state: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    zipCode: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
  },
  businessHours: {
    type: Map,
    of: [{
      start: { type: String, required: true }, // HH:mm format
      end: { type: String, required: true },   // HH:mm format
      isClosed: { type: Boolean, default: false },
    }],
  },
  specialties: [{
    type: String,
    trim: true,
    maxlength: 100,
  }],
  certifications: [{
    type: String,
    trim: true,
    maxlength: 200,
  }],
  yearsInBusiness: {
    type: Number,
    min: 0,
    max: 100,
  },
}, {
  timestamps: true,
});

// Indexes
agentProfileSchema.index({ userId: 1 }, { unique: true });
agentProfileSchema.index({ companyName: 1 });
agentProfileSchema.index({ isVerified: 1 });
agentProfileSchema.index({ 'address.city': 1 });
agentProfileSchema.index({ 'address.state': 1 });
agentProfileSchema.index({ 'address.country': 1 });
agentProfileSchema.index({ specialties: 1 });

// Virtual for full address
agentProfileSchema.virtual('fullAddress').get(function(this: any) {
  const addr = this.address;
  return `${addr.street}, ${addr.city}, ${addr.state} ${addr.zipCode}, ${addr.country}`;
});

// Ensure virtuals are serialized
agentProfileSchema.set('toJSON', { virtuals: true });

export const AgentProfile = mongoose.model<IAgentProfile>('AgentProfile', agentProfileSchema);
