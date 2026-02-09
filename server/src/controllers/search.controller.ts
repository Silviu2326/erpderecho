import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { searchService } from '../services/search.service';
import logger from '../utils/logger.util';

export class SearchController {
  /**
   * Search across all indices
   * GET /api/search?q=query&type=all&page=1&limit=20
   */
  async searchAll(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { q, type = 'all', page = '1', limit = '20', estado, tipo, expediente } = req.query;

      if (!q || typeof q !== 'string') {
        res.status(400).json({
          success: false,
          message: 'El parámetro de búsqueda "q" es obligatorio',
        });
        return;
      }

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const filters = {
        estado: estado as string,
        tipo: tipo as string,
        expediente: expediente as string,
      };

      let result;

      if (type === 'expediente') {
        result = await searchService.searchExpedientes(
          q,
          filters,
          req.user!._id.toString(),
          pageNum,
          limitNum
        );
      } else if (type === 'documento') {
        result = await searchService.searchDocumentos(
          q,
          req.user!._id.toString(),
          pageNum,
          limitNum
        );
      } else {
        result = await searchService.searchAll(
          q,
          filters,
          req.user!._id.toString(),
          pageNum,
          limitNum
        );
      }

      res.json({
        success: true,
        data: {
          results: result.results,
          total: result.total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(result.total / limitNum),
        },
      });
    } catch (error: any) {
      logger.error('Search controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error en la búsqueda',
      });
    }
  }

  /**
   * Search expedientes
   * GET /api/search/expedientes?q=query&estado=abierto&tipo=civil
   */
  async searchExpedientes(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { q, page = '1', limit = '20', estado, tipo } = req.query;

      if (!q || typeof q !== 'string') {
        res.status(400).json({
          success: false,
          message: 'El parámetro de búsqueda "q" es obligatorio',
        });
        return;
      }

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const filters = {
        estado: estado as string,
        tipo: tipo as string,
      };

      const result = await searchService.searchExpedientes(
        q,
        filters,
        req.user!._id.toString(),
        pageNum,
        limitNum
      );

      res.json({
        success: true,
        data: {
          results: result.results,
          total: result.total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(result.total / limitNum),
        },
      });
    } catch (error: any) {
      logger.error('Search expedientes controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error en la búsqueda de expedientes',
      });
    }
  }

  /**
   * Search documentos
   * GET /api/search/documentos?q=query&expediente=...
   */
  async searchDocumentos(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { q, page = '1', limit = '20' } = req.query;

      if (!q || typeof q !== 'string') {
        res.status(400).json({
          success: false,
          message: 'El parámetro de búsqueda "q" es obligatorio',
        });
        return;
      }

      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);

      const result = await searchService.searchDocumentos(
        q,
        req.user!._id.toString(),
        pageNum,
        limitNum
      );

      res.json({
        success: true,
        data: {
          results: result.results,
          total: result.total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(result.total / limitNum),
        },
      });
    } catch (error: any) {
      logger.error('Search documentos controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error en la búsqueda de documentos',
      });
    }
  }

  /**
   * Reindex all data (admin only)
   * POST /api/search/reindex
   */
  async reindex(req: AuthRequest, res: Response): Promise<void> {
    try {
      // Start reindex in background
      searchService.reindexAll().catch((error) => {
        logger.error('Background reindex failed:', error);
      });

      res.json({
        success: true,
        message: 'Reindexación iniciada en segundo plano',
      });
    } catch (error: any) {
      logger.error('Reindex controller error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al iniciar reindexación',
      });
    }
  }
}

export const searchController = new SearchController();
