import { Pool, PoolClient } from 'pg';
import { UserRepository, ApartmentRepository } from '../../interfaces';
import { User, ApartmentListing } from '@rent-board/shared';

export class PostgreSQLUserRepository implements UserRepository {
  constructor(private pool: Pool) {}

  async findById(id: string): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM users WHERE id = $1',
        [id]
      );
      return result.rows.length > 0 ? this.mapToUser(result.rows[0]) : null;
    } finally {
      client.release();
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      return result.rows.length > 0 ? this.mapToUser(result.rows[0]) : null;
    } finally {
      client.release();
    }
  }

  async findMany(filter?: Partial<User>): Promise<User[]> {
    const client = await this.pool.connect();
    try {
      let query = 'SELECT * FROM users';
      const params: any[] = [];
      let paramCount = 0;

      if (filter) {
        const conditions: string[] = [];
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined) {
            paramCount++;
            conditions.push(`${key} = $${paramCount}`);
            params.push(value);
          }
        });
        if (conditions.length > 0) {
          query += ` WHERE ${conditions.join(' AND ')}`;
        }
      }

      const result = await client.query(query, params);
      return result.rows.map(row => this.mapToUser(row));
    } finally {
      client.release();
    }
  }

  async create(data: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `INSERT INTO users (email, password, role, profile, preferences)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
          data.email,
          data.password,
          data.role,
          JSON.stringify(data.profile),
          JSON.stringify(data.preferences)
        ]
      );
      return this.mapToUser(result.rows[0]);
    } finally {
      client.release();
    }
  }

  async update(id: string, data: Partial<User>): Promise<User | null> {
    const client = await this.pool.connect();
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramCount = 0;

      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && key !== 'id') {
          paramCount++;
          fields.push(`${key} = $${paramCount}`);
          if (key === 'profile' || key === 'preferences') {
            values.push(JSON.stringify(value));
          } else {
            values.push(value);
          }
        }
      });

      if (fields.length === 0) {
        return this.findById(id);
      }

      paramCount++;
      fields.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await client.query(
        `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
        values
      );

      return result.rows.length > 0 ? this.mapToUser(result.rows[0]) : null;
    } finally {
      client.release();
    }
  }

  async updatePassword(id: string, hashedPassword: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'UPDATE users SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [hashedPassword, id]
      );
      return (result.rowCount ?? 0) > 0;
    } finally {
      client.release();
    }
  }

  async delete(id: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('DELETE FROM users WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    } finally {
      client.release();
    }
  }

  async count(filter?: Partial<User>): Promise<number> {
    const client = await this.pool.connect();
    try {
      let query = 'SELECT COUNT(*) FROM users';
      const params: any[] = [];
      let paramCount = 0;

      if (filter) {
        const conditions: string[] = [];
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined) {
            paramCount++;
            conditions.push(`${key} = $${paramCount}`);
            params.push(value);
          }
        });
        if (conditions.length > 0) {
          query += ` WHERE ${conditions.join(' AND ')}`;
        }
      }

      const result = await client.query(query, params);
      return parseInt(result.rows[0].count);
    } finally {
      client.release();
    }
  }

  private mapToUser(row: any): User {
    return {
      id: row.id,
      email: row.email,
      password: row.password,
      role: row.role,
      profile: typeof row.profile === 'string' ? JSON.parse(row.profile) : row.profile,
      preferences: typeof row.preferences === 'string' ? JSON.parse(row.preferences) : row.preferences,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

export class PostgreSQLApartmentRepository implements ApartmentRepository {
  constructor(private pool: Pool) {}

  async findById(id: string): Promise<ApartmentListing | null> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM apartments WHERE id = $1',
        [id]
      );
      return result.rows.length > 0 ? this.mapToApartment(result.rows[0]) : null;
    } finally {
      client.release();
    }
  }

  async findMany(filter?: Partial<ApartmentListing>): Promise<ApartmentListing[]> {
    const client = await this.pool.connect();
    try {
      let query = 'SELECT * FROM apartments';
      const params: any[] = [];
      let paramCount = 0;

      if (filter) {
        const conditions: string[] = [];
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined) {
            paramCount++;
            if (key === 'ownerId') {
              conditions.push(`owner_id = $${paramCount}`);
            } else {
              conditions.push(`${key} = $${paramCount}`);
            }
            params.push(value);
          }
        });
        if (conditions.length > 0) {
          query += ` WHERE ${conditions.join(' AND ')}`;
        }
      }

      const result = await client.query(query, params);
      return result.rows.map(row => this.mapToApartment(row));
    } finally {
      client.release();
    }
  }

  async create(data: Omit<ApartmentListing, 'id' | 'createdAt' | 'updatedAt'>): Promise<ApartmentListing> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        `INSERT INTO apartments (title, description, price, currency, location, details, images, owner_id, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          data.title,
          data.description,
          data.price,
          data.currency,
          JSON.stringify(data.location),
          JSON.stringify(data.details),
          data.images,
          data.ownerId,
          data.status
        ]
      );
      return this.mapToApartment(result.rows[0]);
    } finally {
      client.release();
    }
  }

  async update(id: string, data: Partial<ApartmentListing>): Promise<ApartmentListing | null> {
    const client = await this.pool.connect();
    try {
      const fields: string[] = [];
      const values: any[] = [];
      let paramCount = 0;

      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && key !== 'id') {
          paramCount++;
          if (key === 'ownerId') {
            fields.push(`owner_id = $${paramCount}`);
          } else {
            fields.push(`${key} = $${paramCount}`);
          }
          
          if (key === 'location' || key === 'details') {
            values.push(JSON.stringify(value));
          } else {
            values.push(value);
          }
        }
      });

      if (fields.length === 0) {
        return this.findById(id);
      }

      paramCount++;
      fields.push(`updated_at = CURRENT_TIMESTAMP`);
      values.push(id);

      const result = await client.query(
        `UPDATE apartments SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
        values
      );

      return result.rows.length > 0 ? this.mapToApartment(result.rows[0]) : null;
    } finally {
      client.release();
    }
  }

  async delete(id: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const result = await client.query('DELETE FROM apartments WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    } finally {
      client.release();
    }
  }

  async count(filter?: Partial<ApartmentListing>): Promise<number> {
    const client = await this.pool.connect();
    try {
      let query = 'SELECT COUNT(*) FROM apartments';
      const params: any[] = [];
      let paramCount = 0;

      if (filter) {
        const conditions: string[] = [];
        Object.entries(filter).forEach(([key, value]) => {
          if (value !== undefined) {
            paramCount++;
            if (key === 'ownerId') {
              conditions.push(`owner_id = $${paramCount}`);
            } else {
              conditions.push(`${key} = $${paramCount}`);
            }
            params.push(value);
          }
        });
        if (conditions.length > 0) {
          query += ` WHERE ${conditions.join(' AND ')}`;
        }
      }

      const result = await client.query(query, params);
      return parseInt(result.rows[0].count);
    } finally {
      client.release();
    }
  }

  async findByOwner(ownerId: string): Promise<ApartmentListing[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM apartments WHERE owner_id = $1 ORDER BY created_at DESC',
        [ownerId]
      );
      return result.rows.map(row => this.mapToApartment(row));
    } finally {
      client.release();
    }
  }

  async search(params: any): Promise<{ listings: ApartmentListing[]; total: number }> {
    const { query, filters, page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'desc' } = params;
    
    const client = await this.pool.connect();
    try {
      let whereConditions: string[] = [];
      const queryParams: any[] = [];
      let paramCount = 0;

      // Text search
      if (query) {
        paramCount++;
        whereConditions.push(`to_tsvector('english', title || ' ' || description || ' ' || (location->>'address') || ' ' || (location->>'city')) @@ plainto_tsquery('english', $${paramCount})`);
        queryParams.push(query);
      }

      // Apply filters
      if (filters) {
        if (filters.city) {
          paramCount++;
          whereConditions.push(`(location->>'city') ILIKE $${paramCount}`);
          queryParams.push(`%${filters.city}%`);
        }
        if (filters.minPrice || filters.maxPrice) {
          if (filters.minPrice) {
            paramCount++;
            whereConditions.push(`price >= $${paramCount}`);
            queryParams.push(filters.minPrice);
          }
          if (filters.maxPrice) {
            paramCount++;
            whereConditions.push(`price <= $${paramCount}`);
            queryParams.push(filters.maxPrice);
          }
        }
        if (filters.bedrooms) {
          paramCount++;
          whereConditions.push(`(details->>'bedrooms')::int = $${paramCount}`);
          queryParams.push(filters.bedrooms);
        }
        if (filters.bathrooms) {
          paramCount++;
          whereConditions.push(`(details->>'bathrooms')::int = $${paramCount}`);
          queryParams.push(filters.bathrooms);
        }
        if (filters.furnished !== undefined) {
          paramCount++;
          whereConditions.push(`(details->>'furnished')::boolean = $${paramCount}`);
          queryParams.push(filters.furnished);
        }
        if (filters.parking !== undefined) {
          paramCount++;
          whereConditions.push(`(details->>'parking')::boolean = $${paramCount}`);
          queryParams.push(filters.parking);
        }
        if (filters.balcony !== undefined) {
          paramCount++;
          whereConditions.push(`(details->>'balcony')::boolean = $${paramCount}`);
          queryParams.push(filters.balcony);
        }
        if (filters.status) {
          paramCount++;
          whereConditions.push(`status = $${paramCount}`);
          queryParams.push(filters.status);
        }
      }

      const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
      const sortColumn = sortBy === 'createdAt' ? 'created_at' : sortBy;
      const order = sortOrder.toUpperCase();

      // Get total count
      const countQuery = `SELECT COUNT(*) FROM apartments ${whereClause}`;
      const countResult = await client.query(countQuery, queryParams);
      const total = parseInt(countResult.rows[0].count);

      // Get paginated results
      const offset = (page - 1) * limit;
      const dataQuery = `
        SELECT * FROM apartments 
        ${whereClause} 
        ORDER BY ${sortColumn} ${order} 
        LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
      `;
      
      const dataParams = [...queryParams, limit, offset];
      const dataResult = await client.query(dataQuery, dataParams);

      return {
        listings: dataResult.rows.map(row => this.mapToApartment(row)),
        total
      };
    } finally {
      client.release();
    }
  }

  async findByStatus(status: string): Promise<ApartmentListing[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        'SELECT * FROM apartments WHERE status = $1 ORDER BY created_at DESC',
        [status]
      );
      return result.rows.map(row => this.mapToApartment(row));
    } finally {
      client.release();
    }
  }

  async findByLocation(city: string): Promise<ApartmentListing[]> {
    const client = await this.pool.connect();
    try {
      const result = await client.query(
        "SELECT * FROM apartments WHERE (location->>'city') ILIKE $1 ORDER BY created_at DESC",
        [`%${city}%`]
      );
      return result.rows.map(row => this.mapToApartment(row));
    } finally {
      client.release();
    }
  }

  private mapToApartment(row: any): ApartmentListing {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      price: parseFloat(row.price),
      currency: row.currency,
      location: typeof row.location === 'string' ? JSON.parse(row.location) : row.location,
      details: typeof row.details === 'string' ? JSON.parse(row.details) : row.details,
      images: row.images || [],
      ownerId: row.owner_id,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}
