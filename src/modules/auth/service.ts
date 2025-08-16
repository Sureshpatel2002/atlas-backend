import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '@/db/models/User';
import { AgentProfile } from '@/db/models/AgentProfile';
import { config } from '@/config';
import { logger } from '@/common/utils/logger';
import { emailService } from '@/common/services/email';
import { 
  RegisterRequest, 
  LoginRequest, 
  AuthTokens, 
  JwtPayload,
  UserRole,
  UpdateProfileRequest 
} from '@/common/types/auth';
import { ConflictError, AuthenticationError, NotFoundError } from '@/common/middleware/errors';

export class AuthService {
  async register(data: RegisterRequest): Promise<{ user: any; tokens: AuthTokens }> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: data.email.toLowerCase() });
      if (existingUser) {
        throw new ConflictError('User with this email already exists');
      }

      // Hash password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(data.password, saltRounds);

      // Create user
      const user = new User({
        name: data.name,
        email: data.email.toLowerCase(),
        passwordHash,
        role: data.role || 'CUSTOMER',
        phone: data.phone,
        provider: 'local',
        isActive: true,
      });

      await user.save();

      // Create agent profile if role is AGENT
      if (data.role === 'AGENT') {
        const agentProfile = new AgentProfile({
          userId: user._id,
          companyName: `${data.name}'s Business`,
          isVerified: false,
          address: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: '',
          },
        });
        await agentProfile.save();
      }

      // Generate tokens
      const tokens = await this.generateTokens(user);

      // Send verification email
      if (user.email) {
        try {
          await this.sendVerificationEmail(user);
        } catch (emailError) {
          logger.warn('Failed to send verification email:', emailError);
          // Don't fail registration if email fails
        }
      }

      // Return user without sensitive data
      const userResponse = user.toJSON();
      delete (userResponse as Partial<typeof userResponse>).passwordHash;

      return { user: userResponse, tokens };
    } catch (error) {
      logger.error('Registration failed:', error);
      throw error;
    }
  }

  async login(data: LoginRequest): Promise<{ user: any; tokens: AuthTokens }> {
    try {
      // Find user by email
      const user = await User.findOne({ email: data.email.toLowerCase() });
      if (!user) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new AuthenticationError('Account is deactivated');
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(data.password);
      if (!isPasswordValid) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Update last login
      user.lastLoginAt = new Date();
      await user.save();

      // Generate tokens
      const tokens = await this.generateTokens(user);

      // Return user without sensitive data
      const userResponse = user.toJSON();
      delete (userResponse as Partial<typeof userResponse>).passwordHash;

      return { user: userResponse, tokens };
    } catch (error) {
      logger.error('Login failed:', error);
      throw error;
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret) as JwtPayload;
      
      // Check if user exists and is active
      const user = await User.findById(decoded.userId).select('_id role email isActive');
      if (!user || !user.isActive) {
        throw new AuthenticationError('Invalid refresh token');
      }

      // Generate new tokens
      return await this.generateTokens(user);
    } catch (error) {
      logger.error('Token refresh failed:', error);
      throw new AuthenticationError('Invalid refresh token');
    }
  }

  async verifyEmail(token: string): Promise<void> {
    try {
      const user = await User.findOne({ emailVerifyToken: token });
      if (!user) {
        throw new NotFoundError('Invalid verification token');
      }

      if (user.emailVerifiedAt) {
        throw new ConflictError('Email already verified');
      }

      // Verify token
      const isValid = await bcrypt.compare(token, user.emailVerifyToken || '');
      if (!isValid) {
        throw new NotFoundError('Invalid verification token');
      }

      // Mark email as verified
      user.emailVerifiedAt = new Date();
      user.clearEmailVerifyToken();
      await user.save();

      logger.info('Email verified successfully:', { userId: user._id });
    } catch (error) {
      logger.error('Email verification failed:', error);
      throw error;
    }
  }

  async forgotPassword(email: string): Promise<void> {
    try {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        // Don't reveal if user exists
        return;
      }

      // Generate reset token
      const resetToken = user.generatePasswordResetToken();
      await user.save();

      // Send reset email
      await this.sendPasswordResetEmail(user, resetToken);

      logger.info('Password reset email sent:', { userId: user._id });
    } catch (error) {
      logger.error('Password reset request failed:', error);
      throw error;
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      const user = await User.findOne({ passwordResetToken: { $exists: true } });
      if (!user) {
        throw new NotFoundError('Invalid reset token');
      }

      // Verify token
      const isValid = await bcrypt.compare(token, user.passwordResetToken || '');
      if (!isValid) {
        throw new NotFoundError('Invalid reset token');
      }

      // Check if token is expired
      if (user.passwordResetExpires && user.passwordResetExpires < new Date()) {
        throw new AuthenticationError('Reset token expired');
      }

      // Hash new password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(newPassword, saltRounds);

      // Update password and clear reset token
      user.passwordHash = passwordHash;
      user.clearPasswordResetToken();
      await user.save();

      logger.info('Password reset successfully:', { userId: user._id });
    } catch (error) {
      logger.error('Password reset failed:', error);
      throw error;
    }
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new NotFoundError('User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await user.comparePassword(currentPassword);
      if (!isCurrentPasswordValid) {
        throw new AuthenticationError('Current password is incorrect');
      }

      // Hash new password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      user.passwordHash = passwordHash;
      await user.save();

      logger.info('Password changed successfully:', { userId: user._id });
    } catch (error) {
      logger.error('Password change failed:', error);
      throw error;
    }
  }

  async updateProfile(userId: string, data: UpdateProfileRequest): Promise<any> {
    try {
      const user = await User.findById(userId);
      if (!user) {
        throw new NotFoundError('User not found');
      }

      // Update fields
      if (data.name) user.name = data.name;
      if (data.phone) user.phone = data.phone;
      if (data.avatarUrl) user.avatarUrl = data.avatarUrl;

      await user.save();

      // Return updated user without sensitive data
      const { passwordHash, ...userResponse } = user.toJSON();

      return userResponse;
    } catch (error) {
      logger.error('Profile update failed:', error);
      throw error;
    }
  }

  async getProfile(userId: string): Promise<any> {
    try {
      const user = await User.findById(userId).select('-passwordHash');
      if (!user) {
        throw new NotFoundError('User not found');
      }

      // Get agent profile if user is an agent
      let agentProfile = null;
      if (user.role === 'AGENT') {
        agentProfile = await AgentProfile.findOne({ userId: user._id });
      }

      return {
        ...user.toJSON(),
        agentProfile,
      };
    } catch (error) {
      logger.error('Get profile failed:', error);
      throw error;
    }
  }

  private async generateTokens(user: any): Promise<AuthTokens> {
    const payload: JwtPayload = {
      userId: user._id.toString(),
      role: user.role as UserRole,
      email: user.email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (15 * 60), // 15 minutes
    };

    const accessToken = jwt.sign(
      payload,
      config.jwt.accessSecret as jwt.Secret,
      { expiresIn: config.jwt.accessTokenTtl } as any
    );

    const refreshToken = jwt.sign(
        { userId: user._id.toString() },
        config.jwt.refreshSecret as jwt.Secret,
        { expiresIn: config.jwt.refreshTokenTtl } as any
      );

    return {
      accessToken,
      refreshToken,
      expiresIn: 15 * 60, // 15 minutes in seconds
    };
  }

  private async sendVerificationEmail(user: any): Promise<void> {
    try {
      const verificationToken = user.generateEmailVerifyToken();
      await user.save();

      const verificationUrl = `${config.clientUrl}/verify-email?token=${verificationToken}`;
      
      await emailService.sendEmail({
        to: user.email,
        subject: 'Verify Your Email',
        template: 'email-verification',
        data: {
          name: user.name,
          verificationUrl,
        },
      });
    } catch (error) {
      logger.error('Failed to send verification email:', error);
      throw error;
    }
  }

  private async sendPasswordResetEmail(user: any, resetToken: string): Promise<void> {
    try {
      const resetUrl = `${config.clientUrl}/reset-password?token=${resetToken}`;
      
      await emailService.sendEmail({
        to: user.email,
        subject: 'Reset Your Password',
        template: 'password-reset',
        data: {
          name: user.name,
          resetUrl,
        },
      });
    } catch (error) {
      logger.error('Failed to send password reset email:', error);
      throw error;
    }
  }
}

export const authService = new AuthService();
