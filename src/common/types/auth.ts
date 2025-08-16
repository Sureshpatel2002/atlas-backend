export type UserRole = 'ADMIN' | 'AGENT' | 'CUSTOMER';

export type AuthProvider = 'local' | 'google' | 'facebook' | 'github';

export interface User {
  _id: string;
  role: UserRole;
  name: string;
  email: string;
  passwordHash?: string;
  avatarUrl?: string;
  phone?: string;
  emailVerifiedAt?: Date;
  provider: AuthProvider;
  oauthId?: string;
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AgentProfile {
  _id: string;
  userId: string;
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

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JwtPayload {
  userId: string;
  role: UserRole;
  email: string;
  iat: number;
  exp: number;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface PasswordResetConfirm {
  token: string;
  password: string;
}

export interface EmailVerificationRequest {
  token: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface UpdateAgentProfileRequest {
  companyName?: string;
  bio?: string;
  website?: string;
  socials?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    linkedin?: string;
  };
  phone?: string;
  address?: {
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
}

export interface AuthSession {
  userId: string;
  role: UserRole;
  email: string;
  agentProfileId?: string;
  permissions: string[];
}

export interface Permission {
  resource: string;
  action: string;
  conditions?: Record<string, any>;
}

export interface RolePermissions {
  role: UserRole;
  permissions: Permission[];
}

export interface TokenBlacklist {
  token: string;
  expiresAt: Date;
  blacklistedAt: Date;
  reason?: string;
}
