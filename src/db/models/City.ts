import mongoose, { Schema, Document } from 'mongoose';

export interface ICity extends Document {
  name: string;
  slug: string;
  state: string;
  country: string;
  center: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  timezone: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const citySchema = new Schema<ICity>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  state: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  country: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  center: {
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
  timezone: {
    type: String,
    required: true,
    maxlength: 50,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Indexes
citySchema.index({ slug: 1 }, { unique: true });
citySchema.index({ center: '2dsphere' });
citySchema.index({ state: 1 });
citySchema.index({ country: 1 });
citySchema.index({ isActive: 1 });

export const City = mongoose.model<ICity>('City', citySchema);
