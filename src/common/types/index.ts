export interface BaseDocument {
  _id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page?: number;
    limit?: number;
    total: number;
    pages?: number;
    hasNext: boolean;
    hasPrev: boolean;
    nextCursor?: string;
  };
}

export interface CursorPaginationParams {
  cursor?: string;
  limit?: number;
}

export interface CursorPaginatedResponse<T> {
  data: T[];
  pagination: {
    nextCursor?: string;
    hasNext: boolean;
    limit: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface OpeningHours {
  [key: number]: Array<{
    start: string; // HH:mm format
    end: string;   // HH:mm format
  }>;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  linkedin?: string;
  website?: string;
}

export interface Photo {
  url: string;
  alt?: string;
  sortOrder: number;
}

export interface Pricing {
  name: string;
  price: number;
  description?: string;
  isFeatured: boolean;
}

export interface SeoData {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface AuditLog {
  action: string;
  userId: string;
  resourceType: string;
  resourceId: string;
  changes?: Record<string, any>;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface QueueJob {
  id: string;
  name: string;
  data: any;
  attempts: number;
  maxAttempts: number;
  delay?: number;
  priority?: number;
}

export interface WebhookPayload {
  event: string;
  data: any;
  timestamp: Date;
  signature?: string;
}

export interface SearchFilters {
  query?: string;
  category?: string;
  subcategory?: string;
  city?: string;
  amenities?: string[];
  priceMin?: number;
  priceMax?: number;
  openNow?: boolean;
  ratingMin?: number;
  verified?: boolean;
  featured?: boolean;
  hasVideo?: boolean;
  lng?: number;
  lat?: number;
  radiusKm?: number;
}

export interface SearchSort {
  field: 'relevance' | 'newest' | 'topRated' | 'mostReviewed' | 'distance';
  order: 'asc' | 'desc';
}

export interface FormField {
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
}

export interface FormSchema {
  fields: FormField[];
  submitButtonText?: string;
  successMessage?: string;
}

export interface FormSubmission {
  formId: string;
  listingId?: string;
  userId?: string;
  data: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export interface Notification {
  userId: string;
  type: 'email' | 'push' | 'in_app';
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  readAt?: Date;
  createdAt: Date;
}

export interface FileUpload {
  originalName: string;
  filename: string;
  mimetype: string;
  size: number;
  url: string;
  key: string;
  bucket: string;
  uploadedBy: string;
  uploadedAt: Date;
}

export interface Metrics {
  totalUsers: number;
  totalListings: number;
  totalReviews: number;
  totalBookings: number;
  activeSubscriptions: number;
  revenue: {
    daily: number;
    weekly: number;
    monthly: number;
    yearly: number;
  };
  growth: {
    users: number;
    listings: number;
    revenue: number;
  };
}
