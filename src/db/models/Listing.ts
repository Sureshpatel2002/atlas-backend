import mongoose, { Schema, Document } from 'mongoose';
import { ListingStatus } from '@/common/types/business';

export interface IListing extends Document {
  agentId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  status: ListingStatus;
  categoryId: mongoose.Types.ObjectId;
  subcategoryId?: mongoose.Types.ObjectId;
  cityId: mongoose.Types.ObjectId;
  
  // Location
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  location: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  
  // Content
  description: string;
  videoUrl?: string;
  photos: Array<{
    url: string;
    alt?: string;
    sortOrder: number;
  }>;
  
  // Business details
  amenities: string[];
  website?: string;
  email?: string;
  phone?: string;
  socials: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    linkedin?: string;
  };
  
  // Pricing
  pricing: Array<{
    name: string;
    price: number;
    description?: string;
    isFeatured: boolean;
  }>;
  
  // Hours
  openingHours: Map<number, Array<{
    start: string; // HH:mm format
    end: string;   // HH:mm format
    isClosed?: boolean;
  }>>;
  
  // Features
  isFeatured: boolean;
  isVerified: boolean;
  
  // Ratings
  avgRating: number;
  reviewCount: number;
  
  // SEO
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  
  // Moderation
  rejectedReason?: string;
  moderatedBy?: mongoose.Types.ObjectId;
  moderatedAt?: Date;
  
  // Stats
  viewCount: number;
  contactCount: number;
  wishlistCount: number;
  
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

const listingSchema = new Schema<IListing>({
  agentId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['DRAFT', 'PENDING', 'PUBLISHED', 'REJECTED', 'SUSPENDED'],
    default: 'DRAFT',
    required: true,
  },
  categoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  subcategoryId: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
  },
  cityId: {
    type: Schema.Types.ObjectId,
    ref: 'City',
    required: true,
  },
  
  // Location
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
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: function(v: number[]) {
          return v && v.length === 2 && 
                 typeof v[0] === 'number' && v[0] >= -180 && v[0] <= 180 && 
                 typeof v[1] === 'number' && v[1] >= -90 && v[1] <= 90;
        },
        message: 'Coordinates must be [longitude, latitude] with valid ranges',
      },
    },
  },
  
  // Content
  description: {
    type: String,
    required: true,
    maxlength: 5000,
  },
  videoUrl: {
    type: String,
    maxlength: 500,
  },
  photos: [{
    url: {
      type: String,
      required: true,
      maxlength: 500,
    },
    alt: {
      type: String,
      maxlength: 200,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  }],
  
  // Business details
  amenities: [{
    type: Schema.Types.ObjectId,
    ref: 'Amenity',
  }],
  website: {
    type: String,
    maxlength: 500,
  },
  email: {
    type: String,
    maxlength: 255,
  },
  phone: {
    type: String,
    maxlength: 20,
  },
  socials: {
    facebook: { type: String, maxlength: 500 },
    instagram: { type: String, maxlength: 500 },
    twitter: { type: String, maxlength: 500 },
    youtube: { type: String, maxlength: 500 },
    linkedin: { type: String, maxlength: 500 },
  },
  
  // Pricing
  pricing: [{
    name: {
      type: String,
      required: true,
      maxlength: 100,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    description: {
      type: String,
      maxlength: 500,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  }],
  
  // Hours
  openingHours: {
    type: Map,
    of: [{
      start: { type: String, required: true }, // HH:mm format
      end: { type: String, required: true },   // HH:mm format
      isClosed: { type: Boolean, default: false },
    }],
  },
  
  // Features
  isFeatured: {
    type: Boolean,
    default: false,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  
  // Ratings
  avgRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  
  // SEO
  seo: {
    metaTitle: { type: String, maxlength: 60 },
    metaDescription: { type: String, maxlength: 160 },
    keywords: [{ type: String, maxlength: 50 }],
  },
  
  // Moderation
  rejectedReason: {
    type: String,
    maxlength: 1000,
  },
  moderatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  moderatedAt: {
    type: Date,
  },
  
  // Stats
  viewCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  contactCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  wishlistCount: {
    type: Number,
    default: 0,
    min: 0,
  },
  
  publishedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes
listingSchema.index({ slug: 1 }, { unique: true });
listingSchema.index({ agentId: 1 });
listingSchema.index({ categoryId: 1 });
listingSchema.index({ cityId: 1 });
listingSchema.index({ status: 1 });
listingSchema.index({ isFeatured: 1 });
listingSchema.index({ isVerified: 1 });
listingSchema.index({ publishedAt: 1 });
listingSchema.index({ createdAt: 1 });
listingSchema.index({ avgRating: 1 });
listingSchema.index({ reviewCount: 1 });
listingSchema.index({ viewCount: 1 });
listingSchema.index({ location: '2dsphere' });

// Text search index
listingSchema.index({
  title: 'text',
  description: 'text',
  'address.city': 'text',
  'address.state': 'text',
});

// Compound indexes
listingSchema.index({ categoryId: 1, cityId: 1, status: 1 });
listingSchema.index({ agentId: 1, status: 1 });
listingSchema.index({ isFeatured: 1, status: 1 });
listingSchema.index({ isVerified: 1, status: 1 });

// Pre-save middleware
listingSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'PUBLISHED' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Virtual for primary photo
listingSchema.virtual('primaryPhoto').get(function(this: any) {
  if (this.photos && this.photos.length > 0) {
    return this.photos.find((p: any) => p.sortOrder === 0) || this.photos[0];
  }
  return null;
});

// Virtual for isOpen
listingSchema.virtual('isOpen').get(function(this: any) {
  if (!this.openingHours) return null;
  
  const now = new Date();
  const dayOfWeek = now.getDay();
  const currentTime = now.toTimeString().slice(0, 5); // HH:mm format
  
  const todayHours = this.openingHours.get(dayOfWeek);
  if (!todayHours || todayHours.length === 0) return null;
  
  return todayHours.some((hour: any) => {
    if (hour.isClosed) return false;
    return currentTime >= hour.start && currentTime <= hour.end;
  });
});

// Ensure virtuals are serialized
listingSchema.set('toJSON', { virtuals: true });

export const Listing = mongoose.model<IListing>('Listing', listingSchema);
