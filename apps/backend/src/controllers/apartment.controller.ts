import { Request, Response } from 'express';
import { ApartmentService } from '../services/apartment.service';
import { createApiResponse } from '@rent-board/shared';
import logger from '../utils/logger';

export class ApartmentController {
    constructor(private service: ApartmentService) { }

    create = async (req: Request, res: Response): Promise<void> => {
        try {
            const listing = await this.service.createListing(req.body);
            res.status(201).json(createApiResponse(listing, true, 'Listing created'));
        } catch (error) {
            logger.error('Create listing error:', error);
            res.status(400).json(createApiResponse(null, false, 'Failed to create listing'));
        }
    };

    get = async (req: Request, res: Response): Promise<void> => {
        try {
            const listing = await this.service.getListing(req.params.id);
            if (!listing) {
                res.status(404).json(createApiResponse(null, false, 'Listing not found'));
                return;
            }
            res.status(200).json(createApiResponse(listing, true, 'Listing retrieved'));
        } catch (error) {
            logger.error('Get listing error:', error);
            res.status(500).json(createApiResponse(null, false, 'Failed to retrieve listing'));
        }
    };

    search = async (req: Request, res: Response): Promise<void> => {
        try {
            const params = {
                query: req.query.q as string,
                filters: req.body.filters,
                page: parseInt((req.query.page as string) || '1'),
                limit: parseInt((req.query.limit as string) || '10'),
                sortBy: (req.query.sortBy as any) || 'createdAt',
                sortOrder: (req.query.sortOrder as any) || 'desc',
            };

            const result = await this.service.search(params as any);
            res.status(200).json(createApiResponse(result, true, 'Search results'));
        } catch (error) {
            logger.error('Search error:', error);
            res.status(500).json(createApiResponse(null, false, 'Search failed'));
        }
    };

    update = async (req: Request, res: Response): Promise<void> => {
        try {
            const updated = await this.service.updateListing(req.params.id, req.body);
            if (!updated) {
                res.status(404).json(createApiResponse(null, false, 'Listing not found'));
                return;
            }
            res.status(200).json(createApiResponse(updated, true, 'Listing updated'));
        } catch (error) {
            logger.error('Update listing error:', error);
            res.status(400).json(createApiResponse(null, false, 'Failed to update listing'));
        }
    };

    delete = async (req: Request, res: Response): Promise<void> => {
        try {
            const deleted = await this.service.deleteListing(req.params.id);
            if (!deleted) {
                res.status(404).json(createApiResponse(null, false, 'Listing not found'));
                return;
            }
            res.status(200).json(createApiResponse(null, true, 'Listing deleted'));
        } catch (error) {
            logger.error('Delete listing error:', error);
            res.status(500).json(createApiResponse(null, false, 'Failed to delete listing'));
        }
    };
}
