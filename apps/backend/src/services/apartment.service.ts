import { ApartmentRepository, CacheService } from '@rent-board/database';
import { ApartmentListing, SearchParams } from '@rent-board/shared';
import logger from '../utils/logger';

export class ApartmentService {
    constructor(private repo: ApartmentRepository, private cache: CacheService) { }

    async createListing(data: Omit<ApartmentListing, 'id' | 'createdAt' | 'updatedAt'>) {
        const listing = await this.repo.create(data as any);
        // Invalidate list cache
        await this.cache.delete((await Promise.resolve(require('@rent-board/database'))).RedisCacheService.getApartmentListKey());
        logger.info(`Apartment created: ${listing.id}`);
        return listing;
    }

    async getListing(id: string) {
        const key = (await Promise.resolve(require('@rent-board/database'))).RedisCacheService.getApartmentKey(id);
        const cached = await this.cache.get<ApartmentListing>(key);
        if (cached) return cached;

        const listing = await this.repo.findById(id);
        if (listing) await this.cache.set(key, listing);
        return listing;
    }

    async search(params: SearchParams) {
        const key = (await Promise.resolve(require('@rent-board/database'))).RedisCacheService.getSearchKey(params.query || '', params.filters || {});
        const cached = await this.cache.get<{ listings: ApartmentListing[]; total: number }>(key);
        if (cached) return cached;

        const result = await this.repo.search(params as any);
        await this.cache.set(key, result, 600);
        return result;
    }

    async updateListing(id: string, data: Partial<ApartmentListing>) {
        const updated = await this.repo.update(id, data as any);
        if (updated) {
            await this.cache.delete((await Promise.resolve(require('@rent-board/database'))).RedisCacheService.getApartmentKey(id));
            await this.cache.delete((await Promise.resolve(require('@rent-board/database'))).RedisCacheService.getApartmentListKey());
        }
        return updated;
    }

    async deleteListing(id: string) {
        const deleted = await this.repo.delete(id);
        if (deleted) {
            await this.cache.delete((await Promise.resolve(require('@rent-board/database'))).RedisCacheService.getApartmentKey(id));
            await this.cache.delete((await Promise.resolve(require('@rent-board/database'))).RedisCacheService.getApartmentListKey());
        }
        return deleted;
    }
}
