import { z } from 'zod';

// User related types
export const UserRoleSchema = z.enum(['user', 'admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UserProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().optional(),
});

export const UserPreferencesSchema = z.object({
  notifications: z.boolean().default(true),
  favoriteLocations: z.array(z.string()).default([]),
});

export const UserSchema = z.object({
  id: z.string(),
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: UserRoleSchema,
  profile: UserProfileSchema,
  preferences: UserPreferencesSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export type UserPreferences = z.infer<typeof UserPreferencesSchema>;

// Apartment listing related types
export const ApartmentStatusSchema = z.enum(['active', 'rented', 'inactive']);
export type ApartmentStatus = z.infer<typeof ApartmentStatusSchema>;

export const LocationSchema = z.object({
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  coordinates: z.tuple([z.number(), z.number()]).optional(),
});

export const ApartmentDetailsSchema = z.object({
  bedrooms: z.number().min(0, 'Bedrooms cannot be negative'),
  bathrooms: z.number().min(0, 'Bathrooms cannot be negative'),
  area: z.number().min(1, 'Area must be at least 1 square meter'),
  floor: z.number().min(0, 'Floor cannot be negative'),
  totalFloors: z.number().min(1, 'Total floors must be at least 1'),
  furnished: z.boolean().default(false),
  parking: z.boolean().default(false),
  balcony: z.boolean().default(false),
});

export const ApartmentListingSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().min(0, 'Price cannot be negative'),
  currency: z.string().default('USD'),
  location: LocationSchema,
  details: ApartmentDetailsSchema,
  images: z.array(z.string()).default([]),
  ownerId: z.string(),
  status: ApartmentStatusSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type ApartmentListing = z.infer<typeof ApartmentListingSchema>;
export type Location = z.infer<typeof LocationSchema>;
export type ApartmentDetails = z.infer<typeof ApartmentDetailsSchema>;

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  profile: UserProfile;
}

export interface AuthResponse {
  user: Omit<User, 'password'>;
  accessToken: string;
  refreshToken: string;
}

// Search and filter types
export interface ApartmentSearchFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  furnished?: boolean;
  parking?: boolean;
  balcony?: boolean;
  status?: ApartmentStatus;
}

export interface SearchParams {
  query?: string;
  filters?: ApartmentSearchFilters;
  page?: number;
  limit?: number;
  sortBy?: 'price' | 'createdAt' | 'area';
  sortOrder?: 'asc' | 'desc';
}
