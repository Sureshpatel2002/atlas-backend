import mongoose, { Document, Schema, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { UserRole, AuthProvider } from '@/common/types/auth';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  avatarUrl?: string;
  isActive: boolean;
  emailVerifiedAt?: Date;
  emailVerifyToken?: string;
  emailVerifyExpires?: Date;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  oauthProvider?: AuthProvider;
  oauthId?: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Methods
  comparePassword(candidatePassword: string): Promise<boolean>;
  generatePasswordResetToken(): string;
  generateEmailVerifyToken(): string;
  clearPasswordResetToken(): void;
  clearEmailVerifyToken(): void;
}

export interface IUserModel extends Model<IUser> {
  findByEmail(email: string): Promise<IUser | null>;
  findByOAuthId(provider: AuthProvider, oauthId: string): Promise<IUser | null>;
}

const userSchema = new Schema<IUser, IUserModel>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
  },
  passwordHash: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  role: {
    type: String,
    enum: {
      values: ['ADMIN', 'AGENT', 'CUSTOMER'],
      message: 'Role must be ADMIN, AGENT, or CUSTOMER',
    },
    default: 'CUSTOMER',
  },
  phone: {
    type: String,
    trim: true,
    match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number'],
  },
  avatarUrl: {
    type: String,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  emailVerifiedAt: {
    type: Date,
  },
  emailVerifyToken: {
    type: String,
  },
  emailVerifyExpires: {
    type: Date,
  },
  passwordResetToken: {
    type: String,
  },
  passwordResetExpires: {
    type: Date,
  },
  oauthProvider: {
    type: String,
    enum: ['GOOGLE', 'FACEBOOK', 'GITHUB'],
  },
  oauthId: {
    type: String,
  },
  lastLoginAt: {
    type: Date,
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(_doc, ret: any) {
      delete ret.passwordHash;
      delete ret.emailVerifyToken;
      delete ret.emailVerifyExpires;
      delete ret.passwordResetToken;
      delete ret.passwordResetExpires;
      delete ret.oauthId;
      return ret;
    },
  },
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ oauthProvider: 1, oauthId: 1 }, { sparse: true });

// Virtual for email verification status
userSchema.virtual('isEmailVerified').get(function(this: IUser) {
  return !!this.emailVerifiedAt;
});

// Virtual for password reset status
userSchema.virtual('canResetPassword').get(function(this: IUser) {
  return !!(this.passwordResetToken && this.passwordResetExpires && this.passwordResetExpires > new Date());
});

// Methods
userSchema.methods['comparePassword'] = async function(candidatePassword: string): Promise<boolean> {
  if (!this['passwordHash']) return false;
  return bcrypt.compare(candidatePassword, this['passwordHash']);
};

userSchema.methods['generatePasswordResetToken'] = function(): string {
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  this['passwordResetToken'] = bcrypt.hashSync(token, 10);
  this['passwordResetExpires'] = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  return token;
};

userSchema.methods['generateEmailVerifyToken'] = function(): string {
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  this['emailVerifyToken'] = bcrypt.hashSync(token, 10);
  this['emailVerifyExpires'] = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  return token;
};

userSchema.methods['clearPasswordResetToken'] = function(): void {
  this['passwordResetToken'] = undefined;
  this['passwordResetExpires'] = undefined;
};

userSchema.methods['clearEmailVerifyToken'] = function(): void {
  this['emailVerifyToken'] = undefined;
  this['emailVerifyExpires'] = undefined;
};

// Statics
userSchema.statics['findByEmail'] = function(email: string) {
  return this.findOne({ email: email.toLowerCase() });
};

userSchema.statics['findByOAuthId'] = function(provider: AuthProvider, oauthId: string) {
  return this.findOne({ oauthProvider: provider, oauthId });
};

// Pre-save middleware
userSchema.pre('save', async function(next) {
  if (this.isModified('passwordHash') && this['passwordHash']) {
    // Hash password if it's been modified and not empty
    this['passwordHash'] = await bcrypt.hash(this['passwordHash'], 12);
  }
  next();
});

export const User = mongoose.model<IUser, IUserModel>('User', userSchema);

