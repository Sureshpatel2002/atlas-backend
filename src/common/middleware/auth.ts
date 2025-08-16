import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '@/config';
import { User } from '@/db/models/User';
import { AgentProfile } from '@/db/models/AgentProfile';
import { logger } from '@/common/utils/logger';
import { AuthSession, JwtPayload } from '@/common/types/auth';

declare global {
  namespace Express {
    interface Request {
      user?: AuthSession;
    }
  }
}

export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Access token required',
        },
      });
      return;
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, config.jwt.accessSecret) as JwtPayload;
      
      // Check if user exists and is active
      const user = await User.findById(decoded.userId).select('role email isActive');
      
      if (!user || !user.isActive) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not found or inactive',
          },
        });
        return;
      }

      // Get agent profile if user is an agent
      let agentProfileId: string | undefined;
      if (user.role === 'AGENT') {
        const agentProfile = await AgentProfile.findOne({ userId: user._id });
        agentProfileId = agentProfile?._id.toString();
      }

      // Build permissions based on role
      const permissions = buildPermissions(user.role);

      req.user = {
        userId: user._id.toString(),
        role: user.role,
        email: user.email,
        agentProfileId,
        permissions,
      };

      next();
    } catch (jwtError) {
      logger.warn('Invalid JWT token:', { token: token.substring(0, 10) + '...', error: jwtError });
      
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid or expired access token',
        },
      });
    }
  } catch (error) {
    logger.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Authentication service error',
      },
    });
  }
};

export const requireRole = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
        },
      });
      return;
    }

    next();
  };
};

export const requirePermission = (resource: string, action: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    const hasPermission = req.user.permissions.some(
      permission => permission.resource === resource && permission.action === action
    );

    if (!hasPermission) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
        },
      });
      return;
    }

    next();
  };
};

export const requireOwnership = (resourceType: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
        },
      });
      return;
    }

    // Admins can access everything
    if (req.user.role === 'ADMIN') {
      return next();
    }

    const resourceId = req.params.id || req.params.listingId || req.params.reviewId;
    
    if (!resourceId) {
      res.status(400).json({
        success: false,
        error: {
          code: 'BAD_REQUEST',
          message: 'Resource ID required',
        },
      });
      return;
    }

    try {
      let isOwner = false;

      switch (resourceType) {
        case 'listing':
          const Listing = require('@/db/models/Listing').default;
          const listing = await Listing.findById(resourceId);
          isOwner = listing && listing.agentId.toString() === req.user.userId;
          break;
        
        case 'review':
          const Review = require('@/db/models/Review').default;
          const review = await Review.findById(resourceId);
          isOwner = review && review.userId.toString() === req.user.userId;
          break;
        
        case 'agentProfile':
          isOwner = req.user.agentProfileId === resourceId;
          break;
        
        default:
          res.status(400).json({
            success: false,
            error: {
              code: 'BAD_REQUEST',
              message: 'Invalid resource type',
            },
          });
          return;
      }

      if (!isOwner) {
        res.status(403).json({
          success: false,
          error: {
            code: 'FORBIDDEN',
            message: 'Access denied to this resource',
          },
        });
        return;
      }

      next();
    } catch (error) {
      logger.error('Ownership check error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Error checking resource ownership',
        },
      });
    }
  };
};

// Build permissions based on user role
function buildPermissions(role: string): string[] {
  const permissions: string[] = [];

  switch (role) {
    case 'ADMIN':
      permissions.push(
        'users:read', 'users:write', 'users:delete',
        'listings:read', 'listings:write', 'listings:delete', 'listings:moderate',
        'categories:read', 'categories:write', 'categories:delete',
        'amenities:read', 'amenities:write', 'amenities:delete',
        'cities:read', 'cities:write', 'cities:delete',
        'reviews:read', 'reviews:write', 'reviews:delete', 'reviews:moderate',
        'claims:read', 'claims:write', 'claims:moderate',
        'reports:read', 'reports:write', 'reports:moderate',
        'subscriptions:read', 'subscriptions:write',
        'payments:read', 'payments:write',
        'analytics:read'
      );
      break;
    
    case 'AGENT':
      permissions.push(
        'profile:read', 'profile:write',
        'listings:read', 'listings:write', 'listings:delete',
        'reviews:read', 'reviews:reply',
        'bookings:read', 'bookings:write',
        'messages:read', 'messages:write',
        'forms:read', 'forms:write',
        'analytics:read'
      );
      break;
    
    case 'CUSTOMER':
      permissions.push(
        'profile:read', 'profile:write',
        'listings:read',
        'reviews:read', 'reviews:write',
        'bookings:read', 'bookings:write',
        'wishlist:read', 'wishlist:write',
        'messages:read', 'messages:write',
        'forms:read', 'forms:submit'
      );
      break;
  }

  return permissions;
}

// Optional auth middleware - doesn't fail if no token
export const optionalAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, config.jwt.accessSecret) as JwtPayload;
      const user = await User.findById(decoded.userId).select('role email isActive');
      
      if (user && user.isActive) {
        let agentProfileId: string | undefined;
        if (user.role === 'AGENT') {
          const agentProfile = await AgentProfile.findOne({ userId: user._id });
          agentProfileId = agentProfile?._id.toString();
        }

        const permissions = buildPermissions(user.role);
        
        req.user = {
          userId: user._id.toString(),
          role: user.role,
          email: user.email,
          agentProfileId,
          permissions,
        };
      }
    } catch (jwtError) {
      // Silently ignore invalid tokens for optional auth
      logger.debug('Invalid JWT token in optional auth:', jwtError);
    }
    
    next();
  } catch (error) {
    logger.error('Optional auth middleware error:', error);
    next();
  }
};
