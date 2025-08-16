export type SubscriptionInterval = 'month' | 'year';

export type SubscriptionStatus = 'active' | 'canceled' | 'past_due' | 'unpaid' | 'trialing';

export type PaymentStatus = 'pending' | 'succeeded' | 'failed' | 'canceled';

export interface SubscriptionPlan {
  _id: string;
  name: string;
  description: string;
  price: number;
  interval: SubscriptionInterval;
  currency: string;
  limits: {
    maxListings: number;
    featuredSlots: number;
    maxPhotos: number;
    maxAmenities: number;
    prioritySupport: boolean;
    analytics: boolean;
    customDomain: boolean;
  };
  features: string[];
  isActive: boolean;
  isPopular?: boolean;
  stripePriceId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subscription {
  _id: string;
  userId: string;
  planId: string;
  status: SubscriptionStatus;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  canceledAt?: Date;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  stripePriceId: string;
  quantity: number;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  _id: string;
  userId: string;
  subscriptionId?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripePaymentIntentId: string;
  stripeInvoiceId?: string;
  description?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface StripeWebhook {
  id: string;
  event: string;
  data: any;
  signature: string;
  receivedAt: Date;
  processed: boolean;
  processedAt?: Date;
  error?: string;
}

export interface CheckoutSession {
  _id: string;
  userId: string;
  planId: string;
  stripeSessionId: string;
  status: 'pending' | 'completed' | 'expired';
  amount: number;
  currency: string;
  expiresAt: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Invoice {
  _id: string;
  userId: string;
  subscriptionId: string;
  stripeInvoiceId: string;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  dueDate?: Date;
  paidAt?: Date;
  lines: Array<{
    description: string;
    amount: number;
    quantity: number;
  }>;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface UsageRecord {
  _id: string;
  userId: string;
  subscriptionId: string;
  date: Date;
  metrics: {
    listings: number;
    photos: number;
    messages: number;
    bookings: number;
  };
  createdAt: Date;
}

export interface BillingPortal {
  _id: string;
  userId: string;
  stripeCustomerId: string;
  returnUrl: string;
  createdAt: Date;
}

export interface Coupon {
  _id: string;
  code: string;
  name: string;
  description?: string;
  discountType: 'percentage' | 'fixed_amount';
  discountValue: number;
  currency?: string;
  maxUses?: number;
  usedCount: number;
  validFrom: Date;
  validUntil: Date;
  isActive: boolean;
  applicablePlans?: string[];
  stripeCouponId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CouponUsage {
  _id: string;
  couponId: string;
  userId: string;
  subscriptionId?: string;
  discountAmount: number;
  usedAt: Date;
}

export interface Refund {
  _id: string;
  paymentId: string;
  userId: string;
  amount: number;
  currency: string;
  reason: string;
  stripeRefundId: string;
  status: 'succeeded' | 'failed' | 'pending';
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface TaxRate {
  _id: string;
  country: string;
  state?: string;
  postalCode?: string;
  rate: number;
  isCompound: boolean;
  description: string;
  stripeTaxRateId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BillingAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentMethod {
  _id: string;
  userId: string;
  stripePaymentMethodId: string;
  type: 'card' | 'bank_account' | 'sepa_debit';
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  bankAccount?: {
    bankName: string;
    last4: string;
    routingNumber: string;
  };
  isDefault: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
