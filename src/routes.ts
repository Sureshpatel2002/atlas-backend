import { Router } from 'express';
import authRoutes from '@/modules/auth/routes';
import userRoutes from '@/modules/users/routes';
import listingRoutes from '@/modules/listings/routes';
import categoryRoutes from '@/modules/categories/routes';
import amenityRoutes from '@/modules/amenities/routes';
import cityRoutes from '@/modules/cities/routes';
import reviewRoutes from '@/modules/reviews/routes';
import wishlistRoutes from '@/modules/wishlist/routes';
import claimRoutes from '@/modules/claims/routes';
import reportRoutes from '@/modules/reports/routes';
import bookingRoutes from '@/modules/bookings/routes';
import formRoutes from '@/modules/forms/routes';
import messageRoutes from '@/modules/messaging/routes';
import blogRoutes from '@/modules/blog/routes';
import subscriptionRoutes from '@/modules/subscriptions/routes';
import paymentRoutes from '@/modules/payments/routes';
import uploadRoutes from '@/modules/uploads/routes';
import adminRoutes from '@/modules/admin/routes';
import { metricsEndpoint } from '@/common/middleware/health';

const router = Router();

// Health and metrics
router.get('/metrics', metricsEndpoint);

// API routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/listings', listingRoutes);
router.use('/categories', categoryRoutes);
router.use('/amenities', amenityRoutes);
router.use('/cities', cityRoutes);
router.use('/reviews', reviewRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/claims', claimRoutes);
router.use('/reports', reportRoutes);
router.use('/bookings', bookingRoutes);
router.use('/forms', formRoutes);
router.use('/messages', messageRoutes);
router.use('/blog', blogRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/uploads', uploadRoutes);
router.use('/admin', adminRoutes);

export default router;
