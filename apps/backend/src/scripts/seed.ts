import 'dotenv/config';
import { createDatabaseManager } from '@rent-board/database';
import { User, ApartmentListing } from '@rent-board/shared';

async function seed() {
    const dbManager = createDatabaseManager();

    try {
        console.log('Connecting to database...');
        await dbManager.connect();

        const userRepo = dbManager.getUserRepository();
        const aptRepo = dbManager.getApartmentRepository();

        // Create sample users
        const usersToCreate = [
            {
                email: 'alice@example.com',
                password: 'Password123!',
                role: 'user',
                profile: { firstName: 'Alice', lastName: 'Anderson', phone: '+10000000001' },
                preferences: { notifications: true, favoriteLocations: ['New York'] },
            },
            {
                email: 'bob@example.com',
                password: 'Password123!',
                role: 'user',
                profile: { firstName: 'Bob', lastName: 'Baker', phone: '+10000000002' },
                preferences: { notifications: true, favoriteLocations: ['San Francisco'] },
            },
        ];

        const createdUsers: User[] = [];

        for (const u of usersToCreate) {
            const existing = await userRepo.findByEmail(u.email);
            if (existing) {
                console.log(`User already exists: ${u.email}`);
                createdUsers.push(existing);
                continue;
            }

            // Use repository create (password should be hashed in real flow; this is seed data)
            const created = await userRepo.create({
                email: u.email,
                password: u.password,
                role: u.role as any,
                profile: u.profile as any,
                preferences: u.preferences as any,
            } as any);

            console.log(`Created user: ${created.email} (${created.id})`);
            createdUsers.push(created);
        }

        // Create sample apartments
        const sampleApartments: Array<Omit<ApartmentListing, 'id' | 'createdAt' | 'updatedAt'>> = [
            {
                title: 'Sunny 1BR in Downtown',
                description: 'Bright and cozy one-bedroom apartment close to public transit.',
                price: 1500,
                currency: 'USD',
                location: { address: '123 Main St', city: 'New York', coordinates: [40.7128, -74.0060] },
                details: { bedrooms: 1, bathrooms: 1, area: 45, floor: 3, totalFloors: 10, furnished: false, parking: false, balcony: true },
                images: [],
                ownerId: createdUsers[0].id,
                status: 'active',
            },
            {
                title: 'Spacious 2BR near Park',
                description: 'Two-bedroom apartment with a great view and lots of light.',
                price: 2500,
                currency: 'USD',
                location: { address: '456 Park Ave', city: 'San Francisco', coordinates: [37.7749, -122.4194] },
                details: { bedrooms: 2, bathrooms: 2, area: 80, floor: 5, totalFloors: 12, furnished: true, parking: true, balcony: false },
                images: [],
                ownerId: createdUsers[1].id,
                status: 'active',
            },
        ];

        for (const apt of sampleApartments) {
            // naive dedupe by title+owner
            const exists = await aptRepo.findMany({ title: apt.title } as any);
            if (exists && exists.some(e => e.ownerId === apt.ownerId)) {
                console.log(`Apartment already exists: ${apt.title}`);
                continue;
            }

            const created = await aptRepo.create(apt as any);
            console.log(`Created apartment: ${created.title} (${created.id})`);
        }

        console.log('Seeding complete');
    } catch (error) {
        console.error('Seeding error:', error);
    } finally {
        try {
            await dbManager.disconnect();
        } catch (e) { }
        process.exit(0);
    }
}

seed();
