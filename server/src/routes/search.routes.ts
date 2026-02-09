import { Router } from 'express';
import { searchController } from '../controllers/search.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { UserRole } from '../models/User';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Search across all indices
router.get('/', searchController.searchAll.bind(searchController));

// Search expedientes
router.get('/expedientes', searchController.searchExpedientes.bind(searchController));

// Search documentos
router.get('/documentos', searchController.searchDocumentos.bind(searchController));

// Reindex all data (admin only)
router.post('/reindex', requireRole(UserRole.ADMIN), searchController.reindex.bind(searchController));

export default router;
