import { Request, Response, NextFunction } from 'express';
import { body, param, query, validationResult } from 'express-validator';
import { createApiResponse } from '@rent-board/shared';

export const handleValidationErrors = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.type === 'field' ? (error as any).path : 'unknown',
      message: error.msg,
      value: error.type === 'field' ? (error as any).value : undefined,
    }));

    res.status(400).json(createApiResponse(null, false, 'Validation failed', JSON.stringify(errorMessages)));
    return;
  }

  next();
};

// User validation rules
export const validateUserRegistration = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  
  body('profile.firstName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name is required and must be less than 50 characters'),
  
  body('profile.lastName')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name is required and must be less than 50 characters'),
  
  body('profile.phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid phone number'),
  
  handleValidationErrors,
];

export const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors,
];

export const validateUserUpdate = [
  body('profile.firstName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be less than 50 characters'),
  
  body('profile.lastName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name must be less than 50 characters'),
  
  body('profile.phone')
    .optional()
    .isMobilePhone('any')
    .withMessage('Please provide a valid phone number'),
  
  body('preferences.notifications')
    .optional()
    .isBoolean()
    .withMessage('Notifications preference must be a boolean'),
  
  body('preferences.favoriteLocations')
    .optional()
    .isArray()
    .withMessage('Favorite locations must be an array'),
  
  handleValidationErrors,
];

// Apartment validation rules
export const validateApartmentCreation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title is required and must be less than 200 characters'),
  
  body('description')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description is required and must be less than 2000 characters'),
  
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('currency')
    .optional()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency must be a 3-letter code'),
  
  body('location.address')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Address is required and must be less than 200 characters'),
  
  body('location.city')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('City is required and must be less than 100 characters'),
  
  body('location.coordinates')
    .optional()
    .isArray({ min: 2, max: 2 })
    .withMessage('Coordinates must be an array of exactly 2 numbers'),
  
  body('details.bedrooms')
    .isInt({ min: 0 })
    .withMessage('Number of bedrooms must be a non-negative integer'),
  
  body('details.bathrooms')
    .isInt({ min: 0 })
    .withMessage('Number of bathrooms must be a non-negative integer'),
  
  body('details.area')
    .isFloat({ min: 1 })
    .withMessage('Area must be a positive number'),
  
  body('details.floor')
    .isInt({ min: 0 })
    .withMessage('Floor must be a non-negative integer'),
  
  body('details.totalFloors')
    .isInt({ min: 1 })
    .withMessage('Total floors must be a positive integer'),
  
  body('details.furnished')
    .optional()
    .isBoolean()
    .withMessage('Furnished must be a boolean'),
  
  body('details.parking')
    .optional()
    .isBoolean()
    .withMessage('Parking must be a boolean'),
  
  body('details.balcony')
    .optional()
    .isBoolean()
    .withMessage('Balcony must be a boolean'),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('status')
    .optional()
    .isIn(['active', 'rented', 'inactive'])
    .withMessage('Status must be one of: active, rented, inactive'),
  
  handleValidationErrors,
];

export const validateApartmentUpdate = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be less than 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Description must be less than 2000 characters'),
  
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('currency')
    .optional()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency must be a 3-letter code'),
  
  body('location.address')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Address must be less than 200 characters'),
  
  body('location.city')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('City must be less than 100 characters'),
  
  body('location.coordinates')
    .optional()
    .isArray({ min: 2, max: 2 })
    .withMessage('Coordinates must be an array of exactly 2 numbers'),
  
  body('details.bedrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Number of bedrooms must be a non-negative integer'),
  
  body('details.bathrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Number of bathrooms must be a non-negative integer'),
  
  body('details.area')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Area must be a positive number'),
  
  body('details.floor')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Floor must be a non-negative integer'),
  
  body('details.totalFloors')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Total floors must be a positive integer'),
  
  body('details.furnished')
    .optional()
    .isBoolean()
    .withMessage('Furnished must be a boolean'),
  
  body('details.parking')
    .optional()
    .isBoolean()
    .withMessage('Parking must be a boolean'),
  
  body('details.balcony')
    .optional()
    .isBoolean()
    .withMessage('Balcony must be a boolean'),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('status')
    .optional()
    .isIn(['active', 'rented', 'inactive'])
    .withMessage('Status must be one of: active, rented, inactive'),
  
  handleValidationErrors,
];

// Parameter validation
export const validateObjectId = [
  param('id')
    .isLength({ min: 1 })
    .withMessage('ID parameter is required'),
  
  handleValidationErrors,
];

// Query validation
export const validateSearchQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  query('sortBy')
    .optional()
    .isIn(['price', 'createdAt', 'area'])
    .withMessage('Sort by must be one of: price, createdAt, area'),
  
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc'),
  
  query('minPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Minimum price must be a positive number'),
  
  query('maxPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Maximum price must be a positive number'),
  
  query('bedrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Bedrooms must be a non-negative integer'),
  
  query('bathrooms')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Bathrooms must be a non-negative integer'),
  
  query('furnished')
    .optional()
    .isBoolean()
    .withMessage('Furnished must be a boolean'),
  
  query('parking')
    .optional()
    .isBoolean()
    .withMessage('Parking must be a boolean'),
  
  query('balcony')
    .optional()
    .isBoolean()
    .withMessage('Balcony must be a boolean'),
  
  query('status')
    .optional()
    .isIn(['active', 'rented', 'inactive'])
    .withMessage('Status must be one of: active, rented, inactive'),
  
  handleValidationErrors,
];
