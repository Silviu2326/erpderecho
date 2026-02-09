import {
  esClient,
  EXPEDIENTE_INDEX,
  CLIENTE_INDEX,
  DOCUMENTO_INDEX,
  isElasticsearchAvailable,
} from '../config/elasticsearch.config';
import { IExpediente } from '../models/Expediente';
import { ICliente } from '../models/Cliente';
import { IDocumento } from '../models/Documento';
import logger from '../utils/logger.util';

export interface SearchResult {
  index: string;
  id: string;
  score: number;
  highlights?: Record<string, string[]>;
  source: any;
}

export interface SearchFilters {
  estado?: string;
  tipo?: string;
  fechaDesde?: Date;
  fechaHasta?: Date;
  expediente?: string;
}

class SearchService {
  private available: boolean = true;

  /**
   * Index expediente in Elasticsearch
   */
  async indexExpediente(expediente: any): Promise<void> {
    if (!this.available) return;

    try {
      await esClient.index({
        index: EXPEDIENTE_INDEX,
        id: expediente._id.toString(),
        document: {
          numero: expediente.numero,
          titulo: expediente.titulo,
          descripcion: expediente.descripcion,
          tipo: expediente.tipo,
          estado: expediente.estado,
          abogadoResponsable: expediente.abogadoResponsable?.toString(),
          colaboradores: expediente.colaboradores?.map((c: any) => c.toString()),
          cliente: expediente.cliente?.toString(),
          fechaApertura: expediente.fechaApertura,
          fechaCierre: expediente.fechaCierre,
          juzgado: expediente.juzgado,
          numProcedimiento: expediente.numProcedimiento,
          materiaEspecifica: expediente.materiaEspecifica,
          cuantia: expediente.cuantia,
          observaciones: expediente.observaciones,
        },
      });

      logger.debug(`Expediente indexed: ${expediente._id}`);
    } catch (error) {
      logger.error('Failed to index expediente:', error);
    }
  }

  /**
   * Index cliente in Elasticsearch
   */
  async indexCliente(cliente: any): Promise<void> {
    if (!this.available) return;

    try {
      await esClient.index({
        index: CLIENTE_INDEX,
        id: cliente._id.toString(),
        document: {
          tipo: cliente.tipo,
          nombre: cliente.nombre,
          apellidos: cliente.apellidos,
          nombreComercial: cliente.nombreComercial,
          nif: cliente.nif,
          email: cliente.email,
          telefono: cliente.telefono,
          direccion: cliente.direccion,
          activo: cliente.activo,
          observaciones: cliente.observaciones,
        },
      });

      logger.debug(`Cliente indexed: ${cliente._id}`);
    } catch (error) {
      logger.error('Failed to index cliente:', error);
    }
  }

  /**
   * Index documento in Elasticsearch (only if not encrypted)
   */
  async indexDocumento(documento: any, contenidoExtraido?: string): Promise<void> {
    if (!this.available) return;

    try {
      // Don't index encrypted documents
      if (documento.encriptado) {
        logger.debug(`Skipping encrypted documento: ${documento._id}`);
        return;
      }

      await esClient.index({
        index: DOCUMENTO_INDEX,
        id: documento._id.toString(),
        document: {
          nombre: documento.nombre,
          tipo: documento.tipo,
          tipoDocumento: documento.tipoDocumento,
          descripcion: documento.descripcion,
          expediente: documento.expediente?.toString(),
          autor: documento.autor?.toString(),
          etiquetas: documento.etiquetas,
          contenidoExtraido: contenidoExtraido || documento.contenidoExtraido,
          fechaSubida: documento.fechaSubida,
          encriptado: documento.encriptado,
          firmado: documento.firmado,
        },
      });

      logger.debug(`Documento indexed: ${documento._id}`);
    } catch (error) {
      logger.error('Failed to index documento:', error);
    }
  }

  /**
   * Delete document from index
   */
  async deleteFromIndex(id: string, index: string): Promise<void> {
    if (!this.available) return;

    try {
      await esClient.delete({
        index,
        id,
      });

      logger.debug(`Document deleted from ${index}: ${id}`);
    } catch (error: any) {
      if (error.meta?.statusCode !== 404) {
        logger.error('Failed to delete from index:', error);
      }
    }
  }

  /**
   * Search across all indices
   */
  async searchAll(
    query: string,
    filters: SearchFilters = {},
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ results: SearchResult[]; total: number }> {
    if (!this.available) {
      return { results: [], total: 0 };
    }

    try {
      const from = (page - 1) * limit;

      const searchQuery: any = {
        bool: {
          must: [
            {
              multi_match: {
                query,
                fields: [
                  'titulo^3',
                  'nombre^3',
                  'descripcion^2',
                  'contenidoExtraido^2',
                  'observaciones',
                  'nif',
                  'email',
                  'numero',
                ],
                type: 'best_fields',
                fuzziness: 'AUTO',
              },
            },
          ],
          filter: [],
        },
      };

      // Apply filters
      if (filters.estado) {
        searchQuery.bool.filter.push({ term: { estado: filters.estado } });
      }
      if (filters.tipo) {
        searchQuery.bool.filter.push({ term: { tipo: filters.tipo } });
      }
      if (filters.expediente) {
        searchQuery.bool.filter.push({ term: { expediente: filters.expediente } });
      }

      const response = await esClient.search({
        index: `${EXPEDIENTE_INDEX},${CLIENTE_INDEX},${DOCUMENTO_INDEX}`,
        from,
        size: limit,
        query: searchQuery,
        highlight: {
          fields: {
            titulo: {},
            nombre: {},
            descripcion: {},
            contenidoExtraido: { fragment_size: 150 },
          },
        },
      });

      const results: SearchResult[] = response.hits.hits.map((hit: any) => ({
        index: hit._index,
        id: hit._id,
        score: hit._score || 0,
        highlights: hit.highlight,
        source: hit._source,
      }));

      return {
        results,
        total: (response.hits.total as any).value || 0,
      };
    } catch (error) {
      logger.error('Search failed:', error);
      return { results: [], total: 0 };
    }
  }

  /**
   * Search expedientes
   */
  async searchExpedientes(
    query: string,
    filters: SearchFilters = {},
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ results: SearchResult[]; total: number }> {
    if (!this.available) {
      return { results: [], total: 0 };
    }

    try {
      const from = (page - 1) * limit;

      const searchQuery: any = {
        bool: {
          must: [
            {
              multi_match: {
                query,
                fields: ['titulo^3', 'descripcion^2', 'numero^2', 'materiaEspecifica', 'observaciones'],
                type: 'best_fields',
                fuzziness: 'AUTO',
              },
            },
          ],
          filter: [],
        },
      };

      if (filters.estado) {
        searchQuery.bool.filter.push({ term: { estado: filters.estado } });
      }
      if (filters.tipo) {
        searchQuery.bool.filter.push({ term: { tipo: filters.tipo } });
      }

      const response = await esClient.search({
        index: EXPEDIENTE_INDEX,
        from,
        size: limit,
        query: searchQuery,
        highlight: {
          fields: {
            titulo: {},
            descripcion: {},
          },
        },
      });

      const results: SearchResult[] = response.hits.hits.map((hit: any) => ({
        index: hit._index,
        id: hit._id,
        score: hit._score || 0,
        highlights: hit.highlight,
        source: hit._source,
      }));

      return {
        results,
        total: (response.hits.total as any).value || 0,
      };
    } catch (error) {
      logger.error('Expediente search failed:', error);
      return { results: [], total: 0 };
    }
  }

  /**
   * Search documentos
   */
  async searchDocumentos(
    query: string,
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ results: SearchResult[]; total: number }> {
    if (!this.available) {
      return { results: [], total: 0 };
    }

    try {
      const from = (page - 1) * limit;

      const response = await esClient.search({
        index: DOCUMENTO_INDEX,
        from,
        size: limit,
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query,
                  fields: ['nombre^3', 'descripcion^2', 'contenidoExtraido'],
                  type: 'best_fields',
                  fuzziness: 'AUTO',
                },
              },
            ],
            filter: [{ term: { encriptado: false } }],
          },
        },
        highlight: {
          fields: {
            nombre: {},
            contenidoExtraido: { fragment_size: 150 },
          },
        },
      });

      const results: SearchResult[] = response.hits.hits.map((hit: any) => ({
        index: hit._index,
        id: hit._id,
        score: hit._score || 0,
        highlights: hit.highlight,
        source: hit._source,
      }));

      return {
        results,
        total: (response.hits.total as any).value || 0,
      };
    } catch (error) {
      logger.error('Documento search failed:', error);
      return { results: [], total: 0 };
    }
  }

  /**
   * Reindex all data from MongoDB to Elasticsearch
   */
  async reindexAll(): Promise<void> {
    logger.info('Starting full reindex...');

    try {
      const { Expediente } = await import('../models/Expediente');
      const { Cliente } = await import('../models/Cliente');
      const { Documento } = await import('../models/Documento');

      // Reindex expedientes
      const expedientes = await Expediente.find({});
      for (const exp of expedientes) {
        await this.indexExpediente(exp.toObject());
      }
      logger.info(`Reindexed ${expedientes.length} expedientes`);

      // Reindex clientes
      const clientes = await Cliente.find({});
      for (const cliente of clientes) {
        await this.indexCliente(cliente.toObject());
      }
      logger.info(`Reindexed ${clientes.length} clientes`);

      // Reindex documentos (only non-encrypted)
      const documentos = await Documento.find({ encriptado: false });
      for (const doc of documentos) {
        await this.indexDocumento(doc.toObject(), doc.contenidoExtraido);
      }
      logger.info(`Reindexed ${documentos.length} documentos`);

      logger.info('Reindex completed successfully');
    } catch (error) {
      logger.error('Reindex failed:', error);
      throw error;
    }
  }

  /**
   * Set availability status
   */
  setAvailable(available: boolean): void {
    this.available = available;
  }
}

export const searchService = new SearchService();
