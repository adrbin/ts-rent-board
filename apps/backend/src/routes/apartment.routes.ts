import { Router } from 'express';
import { ApartmentController } from '../controllers/apartment.controller';
import { AuthMiddleware } from '../middleware/auth';

export function createApartmentRoutes(controller: ApartmentController, authMiddleware: AuthMiddleware) {
    const router = Router();

    // Public
    router.get('/search', controller.search);
    router.get('/:id', controller.get);

    // Protected
    router.post('/', authMiddleware.authenticate, controller.create);
    router.put('/:id', authMiddleware.authenticate, controller.update);
    router.delete('/:id', authMiddleware.authenticate, controller.delete);

    return router;
}
