import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  listingId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  rating: number; // 1-5
  content: string;
  photos?: Array<{
    url: string;
    alt?: string;
  }>;
  ownerReply?: {
    content: string;
    repliedAt: Date;
  };
  isVerified: boolean;
  helpfulCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>({
  listingId: {
    type: Schema.Types.ObjectId,
    ref: 'Listing',
    required: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000,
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
  }],
  ownerReply: {
    content: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    repliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  helpfulCount: {
    type: Number,
    default: 0,
    min: 0,
  },
}, {
  timestamps: true,
});

// Indexes
reviewSchema.index({ listingId: 1, createdAt: -1 });
reviewSchema.index({ userId: 1, listingId: 1 }, { unique: true }); // One review per user per listing
reviewSchema.index({ rating: 1 });
reviewSchema.index({ isVerified: 1 });
reviewSchema.index({ helpfulCount: 1 });

// Pre-save middleware to update listing rating
reviewSchema.pre('save', async function(this: any, next) {
  if (this.isNew || this.isModified('rating')) {
    try {
      const Listing = mongoose.model('Listing');
      const listing = await Listing.findById(this.listingId);
      
      if (listing) {
        const reviews = await mongoose.model('Review').find({ listingId: this.listingId });
        const totalRating = reviews.reduce((sum: number, review: any) => sum + review.rating, 0);
        const avgRating = totalRating / reviews.length;
        
        await Listing.findByIdAndUpdate(this.listingId, {
          avgRating: Math.round(avgRating * 10) / 10,
          reviewCount: reviews.length,
        });
      }
    } catch (error) {
      // Log error but don't fail the save
      console.error('Error updating listing rating:', error);
    }
  }
  next();
});

// Pre-delete middleware to update listing rating (replaces deprecated 'remove')
reviewSchema.pre('deleteOne', { document: true, query: false }, async function(this: any) {
  try {
    const Listing = mongoose.model('Listing');
    const listing = await Listing.findById(this.listingId);
    
    if (listing) {
      const reviews = await mongoose.model('Review').find({ listingId: this.listingId });
      const totalRating = reviews.reduce((sum: number, review: any) => sum + review.rating, 0);
      const avgRating = reviews.length > 0 ? totalRating / reviews.length : 0;
      
      await Listing.findByIdAndUpdate(this.listingId, {
        avgRating: Math.round(avgRating * 10) / 10,
        reviewCount: reviews.length,
      });
    }
  } catch (error) {
    console.error('Error updating listing rating after review removal:', error);
  }
});

export const Review = mongoose.model<IReview>('Review', reviewSchema);
