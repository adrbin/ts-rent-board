import mongoose, { Document, Schema } from 'mongoose';
import { UserRepository, ApartmentRepository } from '../../interfaces';
import { User, ApartmentListing } from '@rent-board/shared';

// MongoDB User Schema
const UserMongoSchema = new Schema<User & Document>({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String }
  },
  preferences: {
    notifications: { type: Boolean, default: true },
    favoriteLocations: [{ type: String }]
  }
}, {
  timestamps: true
});

// MongoDB Apartment Schema
const ApartmentMongoSchema = new Schema<ApartmentListing & Document>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  location: {
    address: { type: String, required: true },
    city: { type: String, required: true },
    coordinates: [{ type: Number }]
  },
  details: {
    bedrooms: { type: Number, required: true },
    bathrooms: { type: Number, required: true },
    area: { type: Number, required: true },
    floor: { type: Number, required: true },
    totalFloors: { type: Number, required: true },
    furnished: { type: Boolean, default: false },
    parking: { type: Boolean, default: false },
    balcony: { type: Boolean, default: false }
  },
  images: [{ type: String }],
  ownerId: { type: String, required: true },
  status: { type: String, enum: ['active', 'rented', 'inactive'], default: 'active' }
}, {
  timestamps: true
});

// Create indexes
UserMongoSchema.index({ email: 1 });
UserMongoSchema.index({ role: 1 });

ApartmentMongoSchema.index({ ownerId: 1 });
ApartmentMongoSchema.index({ status: 1 });
ApartmentMongoSchema.index({ 'location.city': 1 });
ApartmentMongoSchema.index({ price: 1 });
ApartmentMongoSchema.index({ createdAt: -1 });
ApartmentMongoSchema.index({ 
  title: 'text',
  description: 'text',
  'location.address': 'text',
  'location.city': 'text'
});

const UserModel = mongoose.model<User & Document>('User', UserMongoSchema);
const ApartmentModel = mongoose.model<ApartmentListing & Document>('Apartment', ApartmentMongoSchema);

export class MongoDBUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    const user = await UserModel.findById(id).lean();
    return user ? this.mapToUser(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await UserModel.findOne({ email }).lean();
    return user ? this.mapToUser(user) : null;
  }

  async findMany(filter?: Partial<User>): Promise<User[]> {
    const users = await UserModel.find(filter || {}).lean();
    return users.map((user: any) => this.mapToUser(user));
  }

  async create(data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const user = new UserModel(data);
    const savedUser = await user.save();
    return this.mapToUser(savedUser.toObject());
  }

  async update(id: string, data: Partial<User>): Promise<User | null> {
    const user = await UserModel.findByIdAndUpdate(id, data, { new: true }).lean();
    return user ? this.mapToUser(user) : null;
  }

  async updatePassword(id: string, hashedPassword: string): Promise<boolean> {
    const result = await UserModel.findByIdAndUpdate(id, { password: hashedPassword });
    return !!result;
  }

  async delete(id: string): Promise<boolean> {
    const result = await UserModel.findByIdAndDelete(id);
    return !!result;
  }

  async count(filter?: Partial<User>): Promise<number> {
    return await UserModel.countDocuments(filter || {});
  }

  private mapToUser(doc: any): User {
    return {
      id: doc._id.toString(),
      email: doc.email,
      password: doc.password,
      role: doc.role,
      profile: doc.profile,
      preferences: doc.preferences,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt
    };
  }
}

export class MongoDBApartmentRepository implements ApartmentRepository {
  async findById(id: string): Promise<ApartmentListing | null> {
    const apartment = await ApartmentModel.findById(id).populate('ownerId').lean();
    return apartment ? this.mapToApartment(apartment) : null;
  }

  async findMany(filter?: Partial<ApartmentListing>): Promise<ApartmentListing[]> {
    const apartments = await ApartmentModel.find(filter || {}).populate('ownerId').lean();
    return apartments.map((apartment: any) => this.mapToApartment(apartment));
  }

  async create(data: Omit<ApartmentListing, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApartmentListing> {
    const apartment = new ApartmentModel(data);
    const savedApartment = await apartment.save();
    return this.mapToApartment(savedApartment.toObject());
  }

  async update(id: string, data: Partial<ApartmentListing>): Promise<ApartmentListing | null> {
    const apartment = await ApartmentModel.findByIdAndUpdate(id, data, { new: true }).populate('ownerId').lean();
    return apartment ? this.mapToApartment(apartment) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await ApartmentModel.findByIdAndDelete(id);
    return !!result;
  }

  async count(filter?: Partial<ApartmentListing>): Promise<number> {
    return await ApartmentModel.countDocuments(filter || {});
  }

  async findByOwner(ownerId: string): Promise<ApartmentListing[]> {
    const apartments = await ApartmentModel.find({ ownerId }).populate('ownerId').lean();
    return apartments.map((apartment: any) => this.mapToApartment(apartment));
  }

  async search(params: any): Promise<{ listings: ApartmentListing[]; total: number }> {
    const { query, filters, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = params;
    
    let searchFilter: any = {};
    
    // Text search
    if (query) {
      searchFilter.$text = { $search: query };
    }
    
    // Apply filters
    if (filters) {
      if (filters.city) searchFilter['location.city'] = new RegExp(filters.city, 'i');
      if (filters.minPrice || filters.maxPrice) {
        searchFilter.price = {};
        if (filters.minPrice) searchFilter.price.$gte = filters.minPrice;
        if (filters.maxPrice) searchFilter.price.$lte = filters.maxPrice;
      }
      if (filters.bedrooms) searchFilter['details.bedrooms'] = filters.bedrooms;
      if (filters.bathrooms) searchFilter['details.bathrooms'] = filters.bathrooms;
      if (filters.furnished !== undefined) searchFilter['details.furnished'] = filters.furnished;
      if (filters.parking !== undefined) searchFilter['details.parking'] = filters.parking;
      if (filters.balcony !== undefined) searchFilter['details.balcony'] = filters.balcony;
      if (filters.status) searchFilter.status = filters.status;
    }
    
    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    
    const skip = (page - 1) * limit;
    
    const [listings, total] = await Promise.all([
      ApartmentModel.find(searchFilter)
        .populate('ownerId')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      ApartmentModel.countDocuments(searchFilter)
    ]);
    
    return {
      listings: listings.map(apartment => this.mapToApartment(apartment)),
      total
    };
  }

  async findByStatus(status: string): Promise<ApartmentListing[]> {
    const apartments = await ApartmentModel.find({ status }).populate('ownerId').lean();
    return apartments.map((apartment: any) => this.mapToApartment(apartment));
  }

  async findByLocation(city: string): Promise<ApartmentListing[]> {
    const apartments = await ApartmentModel.find({ 'location.city': new RegExp(city, 'i') }).populate('ownerId').lean();
    return apartments.map((apartment: any) => this.mapToApartment(apartment));
  }

  private mapToApartment(doc: any): ApartmentListing {
    return {
      id: doc._id.toString(),
      title: doc.title,
      description: doc.description,
      price: doc.price,
      currency: doc.currency,
      location: doc.location,
      details: doc.details,
      images: doc.images,
      ownerId: doc.ownerId._id ? doc.ownerId._id.toString() : doc.ownerId.toString(),
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt
    };
  }
}
