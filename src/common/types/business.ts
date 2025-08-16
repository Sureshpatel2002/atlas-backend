export type ListingStatus = 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'REJECTED' | 'SUSPENDED';

export type ClaimStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type ReportStatus = 'PENDING' | 'RESOLVED' | 'DISMISSED';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export type MessageStatus = 'SENT' | 'DELIVERED' | 'READ';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  parentId?: string;
  sortOrder: number;
  icon?: string;
  imageUrl?: string;
  isActive: boolean;
  metaTitle?: string;
  metaDescription?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Amenity {
  _id: string;
  name: string;
  icon: string;
  description?: string;
  category?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface City {
  _id: string;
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

export interface Listing {
  _id: string;
  agentId: string;
  title: string;
  slug: string;
  status: ListingStatus;
  categoryId: string;
  subcategoryId?: string;
  cityId: string;
  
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
  openingHours: {
    [key: number]: Array<{
      start: string; // HH:mm format
      end: string;   // HH:mm format
      isClosed?: boolean;
    }>;
  };
  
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
  moderatedBy?: string;
  moderatedAt?: Date;
  
  // Stats
  viewCount: number;
  contactCount: number;
  wishlistCount: number;
  
  createdAt: Date;
  updatedAt: Date;
  publishedAt?: Date;
}

export interface Review {
  _id: string;
  listingId: string;
  userId: string;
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

export interface Wishlist {
  _id: string;
  userId: string;
  listingId: string;
  createdAt: Date;
}

export interface Claim {
  _id: string;
  listingId: string;
  userId: string;
  message: string;
  status: ClaimStatus;
  evidence?: Array<{
    type: 'document' | 'image' | 'link';
    url: string;
    description: string;
  }>;
  reviewedBy?: string;
  reviewedAt?: Date;
  reviewNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Report {
  _id: string;
  listingId: string;
  userId: string;
  reason: string;
  description?: string;
  status: ReportStatus;
  evidence?: Array<{
    type: 'document' | 'image' | 'link';
    url: string;
    description: string;
  }>;
  reviewedBy?: string;
  reviewedAt?: Date;
  reviewNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Booking {
  _id: string;
  listingId: string;
  userId: string;
  datetime: Date;
  formData: Record<string, any>;
  status: BookingStatus;
  notes?: string;
  cancelledBy?: string;
  cancelledAt?: Date;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Thread {
  _id: string;
  listingId: string;
  customerId: string;
  agentId: string;
  subject?: string;
  lastMessageAt: Date;
  unreadForAgent: number;
  unreadForCustomer: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  _id: string;
  threadId: string;
  senderId: string;
  body: string;
  attachments?: Array<{
    type: 'image' | 'document' | 'link';
    url: string;
    name: string;
    size?: number;
  }>;
  status: MessageStatus;
  readAt?: Date;
  createdAt: Date;
}

export interface Form {
  _id: string;
  name: string;
  slug: string;
  scope: 'booking' | 'contact' | 'custom';
  schema: {
    fields: Array<{
      name: string;
      label: string;
      type: 'text' | 'textarea' | 'select' | 'multiselect' | 'checkbox' | 'radio' | 'date' | 'time' | 'phone' | 'email' | 'file';
      required: boolean;
      options?: string[];
      validation?: {
        minLength?: number;
        maxLength?: number;
        pattern?: string;
        min?: number;
        max?: number;
      };
      placeholder?: string;
      helpText?: string;
    }>;
    submitButtonText?: string;
    successMessage?: string;
  };
  emailRouting?: Array<{
    email: string;
    subject: string;
    template?: string;
  }>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FormSubmission {
  _id: string;
  formId: string;
  listingId?: string;
  userId?: string;
  data: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface Post {
  _id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  coverUrl?: string;
  categoryId?: string;
  authorId: string;
  tags?: string[];
  status: 'draft' | 'published' | 'archived';
  publishedAt?: Date;
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  viewCount: number;
  createdAt: Date;
  updatedAt: Date;
}
