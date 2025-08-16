import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from '@/config';
import { User } from '@/db/models/User';
import { Category } from '@/db/models/Category';
import { City } from '@/db/models/City';
import { Amenity } from '@/db/models/Amenity';
import { AgentProfile } from '@/db/models/AgentProfile';
import { Listing } from '@/db/models/Listing';
import { Review } from '@/db/models/Review';
import { logger } from '@/common/utils/logger';

const seedData = async () => {
  try {
    // Connect to MongoDB
    const connection = await mongoose.connect(config.mongodb.uri);
    logger.info('Connected to MongoDB');
    logger.info(`Database: ${connection.connection.db?.databaseName || 'Unknown'}`);
    logger.info(`Host: ${connection.connection.host}`);

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      City.deleteMany({}),
      Amenity.deleteMany({}),
      AgentProfile.deleteMany({}),
      Listing.deleteMany({}),
      Review.deleteMany({}),
    ]);
    logger.info('Cleared existing data');

    // Create categories
    const categories = await Category.create([
      { name: 'Restaurants', slug: 'restaurants', description: 'Food and dining establishments', icon: '🍽️' },
      { name: 'Hotels', slug: 'hotels', description: 'Accommodation and lodging', icon: '🏨' },
      { name: 'Shopping', slug: 'shopping', description: 'Retail stores and malls', icon: '🛍️' },
      { name: 'Healthcare', slug: 'healthcare', description: 'Medical services and clinics', icon: '🏥' },
      { name: 'Entertainment', slug: 'entertainment', description: 'Movies, games, and fun activities', icon: '🎬' },
      { name: 'Automotive', slug: 'automotive', description: 'Car services and dealerships', icon: '🚗' },
      { name: 'Beauty & Spa', slug: 'beauty-spa', description: 'Salons and wellness centers', icon: '💅' },
      { name: 'Fitness', slug: 'fitness', description: 'Gyms and sports facilities', icon: '💪' },
    ]) as any[];
    logger.info(`Created ${categories.length} categories`);

    // Create cities
    const cities = await City.create([
      { 
        name: 'New York', 
        slug: 'new-york', 
        state: 'NY', 
        country: 'USA', 
        center: { type: 'Point', coordinates: [-74.006, 40.7128] },
        timezone: 'America/New_York'
      },
      { 
        name: 'Los Angeles', 
        slug: 'los-angeles', 
        state: 'CA', 
        country: 'USA', 
        center: { type: 'Point', coordinates: [-118.2437, 34.0522] },
        timezone: 'America/Los_Angeles'
      },
      { 
        name: 'Chicago', 
        slug: 'chicago', 
        state: 'IL', 
        country: 'USA', 
        center: { type: 'Point', coordinates: [-87.6298, 41.8781] },
        timezone: 'America/Chicago'
      },
      { 
        name: 'Miami', 
        slug: 'miami', 
        state: 'FL', 
        country: 'USA', 
        center: { type: 'Point', coordinates: [-80.1918, 25.7617] },
        timezone: 'America/New_York'
      },
      { 
        name: 'Seattle', 
        slug: 'seattle', 
        state: 'WA', 
        country: 'USA', 
        center: { type: 'Point', coordinates: [-122.3321, 47.6062] },
        timezone: 'America/Los_Angeles'
      },
    ]) as any[];
    logger.info(`Created ${cities.length} cities`);

    // Create amenities
    const amenities = await Amenity.create([
      { name: 'Free WiFi', icon: '📶' },
      { name: 'Parking', icon: '🅿️' },
      { name: 'Wheelchair Accessible', icon: '♿' },
      { name: 'Pet Friendly', icon: '🐕' },
      { name: 'Outdoor Seating', icon: '🌳' },
      { name: 'Live Music', icon: '🎵' },
      { name: 'Delivery', icon: '🚚' },
      { name: 'Takeout', icon: '📦' },
      { name: 'Reservations', icon: '📅' },
      { name: 'Credit Cards Accepted', icon: '💳' },
    ]) as any[];
    logger.info(`Created ${amenities.length} amenities`);

    // Create users
    const passwordHash = await bcrypt.hash('password123', 12);
    
    const users = await User.create([
      {
        name: 'John Admin',
        email: 'admin@atlas.com',
        passwordHash,
        role: 'ADMIN',
        phone: '+1-555-0101',
        isActive: true,
        emailVerifiedAt: new Date(),
      },
      {
        name: 'Sarah Agent',
        email: 'agent@atlas.com',
        passwordHash,
        role: 'AGENT',
        phone: '+1-555-0102',
        isActive: true,
        emailVerifiedAt: new Date(),
      },
      {
        name: 'Mike Customer',
        email: 'customer@atlas.com',
        passwordHash,
        role: 'CUSTOMER',
        phone: '+1-555-0103',
        isActive: true,
        emailVerifiedAt: new Date(),
      },
      {
        name: 'Lisa Business',
        email: 'business@atlas.com',
        passwordHash,
        role: 'AGENT',
        phone: '+1-555-0104',
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    ]) as any[];
    logger.info(`Created ${users.length} users`);

    // Create agent profiles
    const agentProfiles = await AgentProfile.create([
      {
        userId: users[1]._id,
        companyName: "Sarah's Restaurant Group",
        bio: 'Premium dining experiences across the city',
        website: 'https://sarahsrestaurants.com',
        phone: '+1-555-0102',
        email: 'contact@sarahsrestaurants.com',
        address: {
          street: '123 Main Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA',
        },
        isVerified: true,
      },
      {
        userId: users[3]._id,
        companyName: 'Lisa Beauty & Spa',
        bio: 'Luxury beauty treatments and wellness services',
        website: 'https://lisabeauty.com',
        phone: '+1-555-0104',
        email: 'info@lisabeauty.com',
        address: {
          street: '456 Oak Avenue',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90210',
          country: 'USA',
        },
        isVerified: true,
      },
    ]);
    logger.info(`Created ${agentProfiles.length} agent profiles`);

    // Create listings
    const listings = await Listing.create([
      {
        title: "Sarah's Fine Dining",
        description: 'Elegant restaurant serving contemporary American cuisine with a focus on locally sourced ingredients.',
        slug: 'sarahs-fine-dining',
        agentId: users[1]._id,
        categoryId: categories[0]._id,
        cityId: cities[0]._id,
        address: {
          street: '123 Main Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA',
        },
        location: { type: 'Point', coordinates: [-74.006, 40.7128] },
        phone: '+1-555-0102',
        email: 'reservations@sarahsrestaurants.com',
        website: 'https://sarahsrestaurants.com',
        avgRating: 4.8,
        reviewCount: 156,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        photos: [
          { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800', alt: 'Restaurant Interior', sortOrder: 0 },
          { url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', alt: 'Food Presentation', sortOrder: 1 },
        ],
        amenities: [amenities[0]._id, amenities[1]._id, amenities[4]._id, amenities[8]._id],
        pricing: [
          {
            name: 'Main Course',
            price: 25,
            description: 'Signature dishes',
            isFeatured: true,
          },
          {
            name: 'Appetizer',
            price: 12,
            description: 'Starters and small plates',
            isFeatured: false,
          },
        ],
        openingHours: {
          0: [{ start: '11:00', end: '22:00' }],
          1: [{ start: '11:00', end: '22:00' }],
          2: [{ start: '11:00', end: '22:00' }],
          3: [{ start: '11:00', end: '22:00' }],
          4: [{ start: '11:00', end: '23:00' }],
          5: [{ start: '11:00', end: '23:00' }],
          6: [{ start: '12:00', end: '21:00' }],
        },
        isFeatured: false,
        isVerified: true,
      },
      {
        title: 'Lisa Beauty & Spa',
        description: 'Premium beauty salon and spa offering facial treatments, massages, and beauty services.',
        slug: 'lisa-beauty-spa',
        agentId: users[3]._id,
        categoryId: categories[6]._id,
        cityId: cities[1]._id,
        address: {
          street: '456 Oak Avenue',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90210',
          country: 'USA',
        },
        location: { type: 'Point', coordinates: [-118.2437, 34.0522] },
        phone: '+1-555-0104',
        email: 'appointments@lisabeauty.com',
        website: 'https://lisabeauty.com',
        avgRating: 4.9,
        reviewCount: 89,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        photos: [
          { url: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800', alt: 'Spa Interior', sortOrder: 0 },
          { url: 'https://images.unsplash.com/photo-1570172619642-daa19a5f3b1f?w=800', alt: 'Beauty Services', sortOrder: 1 },
        ],
        amenities: [amenities[0]._id, amenities[1]._id, amenities[2]._id],
        pricing: [
          {
            name: 'Facial Treatment',
            price: 80,
            description: '60-minute luxury facial',
            isFeatured: true,
          },
          {
            name: 'Massage',
            price: 120,
            description: '90-minute therapeutic massage',
            isFeatured: false,
          },
        ],
        openingHours: {
          0: [{ start: '09:00', end: '18:00' }],
          1: [{ start: '09:00', end: '18:00' }],
          2: [{ start: '09:00', end: '18:00' }],
          3: [{ start: '09:00', end: '18:00' }],
          4: [{ start: '09:00', end: '19:00' }],
          5: [{ start: '10:00', end: '17:00' }],
          6: [{ start: '10:00', end: '16:00' }],
        },
        isFeatured: false,
        isVerified: true,
      },
      {
        title: 'Downtown Coffee Shop',
        description: 'Cozy coffee shop serving specialty coffee, pastries, and light meals in a relaxed atmosphere.',
        slug: 'downtown-coffee-shop',
        agentId: users[1]._id,
        categoryId: categories[0]._id,
        cityId: cities[2]._id,
        address: {
          street: '789 Coffee Lane',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60601',
          country: 'USA',
        },
        location: { type: 'Point', coordinates: [-87.6298, 41.8781] },
        phone: '+1-555-0105',
        email: 'hello@downtowncoffee.com',
        website: 'https://downtowncoffee.com',
        avgRating: 4.6,
        reviewCount: 234,
        status: 'PUBLISHED',
        publishedAt: new Date(),
        photos: [
          { url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800', alt: 'Coffee Shop', sortOrder: 0 },
        ],
        amenities: [amenities[0]._id, amenities[4]._id, amenities[6]._id, amenities[7]._id],
        pricing: [
          {
            name: 'Coffee',
            price: 4,
            description: 'Specialty coffee drinks',
            isFeatured: true,
          },
          {
            name: 'Pastry',
            price: 3,
            description: 'Fresh baked goods',
            isFeatured: false,
          },
        ],
        openingHours: {
          0: [{ start: '07:00', end: '19:00' }],
          1: [{ start: '07:00', end: '19:00' }],
          2: [{ start: '07:00', end: '19:00' }],
          3: [{ start: '07:00', end: '19:00' }],
          4: [{ start: '07:00', end: '20:00' }],
          5: [{ start: '08:00', end: '20:00' }],
          6: [{ start: '08:00', end: '18:00' }],
        },
        isFeatured: false,
        isVerified: true,
      },
    ]);
    logger.info(`Created ${listings.length} listings`);

    // Create reviews
    const reviews = await Review.create([
      {
        listingId: listings[0]?._id,
        userId: users[2]._id,
        rating: 5,
        content: 'Exceptional dining experience! The food was absolutely amazing! Great atmosphere and excellent service. Highly recommend!',
        isVerified: true,
        helpfulCount: 12,
      },
      {
        listingId: listings[0]?._id,
        userId: users[3]?._id,
        rating: 4,
        content: 'Great food, nice ambiance. Delicious food and beautiful restaurant. Service was a bit slow but overall great experience.',
        isVerified: true,
        helpfulCount: 8,
      },
      {
        listingId: listings[1]?._id,
        userId: users[2]._id,
        rating: 5,
        content: 'Amazing spa experience! The facial treatment was incredible. Staff was professional and the facility was clean and relaxing.',
        isVerified: true,
        helpfulCount: 15,
      },
      {
        listingId: listings[2]?._id,
        userId: users[3]?._id,
        rating: 4,
        content: 'Perfect coffee spot. Great coffee and pastries. Cozy atmosphere perfect for working or catching up with friends.',
        isVerified: true,
        helpfulCount: 6,
      },
    ]);
    logger.info(`Created ${reviews.length} reviews`);

    // Update listing ratings and review counts
    for (const listing of listings) {
      // Ensure listing._id is a string for comparison
      const listingIdStr = listing._id?.toString?.() ?? '';
      const listingReviews = reviews.filter(r => r.listingId?.toString?.() === listingIdStr);
      if (listingReviews.length > 0) {
        const avgRating = listingReviews.reduce((sum, r) => sum + r.rating, 0) / listingReviews.length;
        await Listing.findByIdAndUpdate(listing._id, {
          avgRating: Math.round(avgRating * 10) / 10,
          reviewCount: listingReviews.length,
        });
      }
    }

    logger.info('✅ Seed data created successfully!');
    logger.info('📊 Summary:');
    logger.info(`   Users: ${users.length}`);
    logger.info(`   Categories: ${categories.length}`);
    logger.info(`   Cities: ${cities.length}`);
    logger.info(`   Amenities: ${amenities.length}`);
    logger.info(`   Agent Profiles: ${agentProfiles.length}`);
    logger.info(`   Listings: ${listings.length}`);
    logger.info(`   Reviews: ${reviews.length}`);

    // Verify collections were created
    const collections = await mongoose.connection.db?.listCollections().toArray();
    logger.info('📁 Collections in database:');
    collections?.forEach(collection => {
      logger.info(`   - ${collection.name}`);
    });

    // Test credentials
    logger.info('🔑 Test Credentials:');
    logger.info('   Admin: admin@atlas.com / password123');
    logger.info('   Agent: agent@atlas.com / password123');
    logger.info('   Customer: customer@atlas.com / password123');
    logger.info('   Business: business@atlas.com / password123');

  } catch (error) {
    logger.error('❌ Seed failed:', error);
    throw error;
  } finally {
    await mongoose.disconnect();
    logger.info('Disconnected from MongoDB');
  }
};

// Run seed if called directly
if (require.main === module) {
  seedData()
    .then(() => {
      logger.info('Seed completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Seed failed:', error);
      process.exit(1);
    });
}

export { seedData };
