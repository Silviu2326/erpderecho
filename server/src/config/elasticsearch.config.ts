import { Client } from '@elastic/elasticsearch';
import env from './env';
import logger from '../utils/logger.util';

export const EXPEDIENTE_INDEX = 'expedientes';
export const CLIENTE_INDEX = 'clientes';
export const DOCUMENTO_INDEX = 'documentos';

/**
 * Elasticsearch client
 */
export const esClient = new Client({
  node: env.ELASTICSEARCH_URL,
  auth: env.ELASTICSEARCH_API_KEY
    ? {
        apiKey: env.ELASTICSEARCH_API_KEY,
      }
    : undefined,
});

/**
 * Index mappings for Expedientes
 */
const expedienteMapping = {
  properties: {
    numero: { type: 'keyword' },
    titulo: { type: 'text', analyzer: 'spanish' },
    descripcion: { type: 'text', analyzer: 'spanish' },
    tipo: { type: 'keyword' },
    estado: { type: 'keyword' },
    abogadoResponsable: { type: 'keyword' },
    colaboradores: { type: 'keyword' },
    cliente: { type: 'keyword' },
    fechaApertura: { type: 'date' },
    fechaCierre: { type: 'date' },
    juzgado: { type: 'text', analyzer: 'spanish' },
    numProcedimiento: { type: 'keyword' },
    materiaEspecifica: { type: 'text', analyzer: 'spanish' },
    cuantia: { type: 'float' },
    observaciones: { type: 'text', analyzer: 'spanish' },
  },
};

/**
 * Index mappings for Clientes
 */
const clienteMapping = {
  properties: {
    tipo: { type: 'keyword' },
    nombre: { type: 'text', analyzer: 'spanish' },
    apellidos: { type: 'text', analyzer: 'spanish' },
    nombreComercial: { type: 'text', analyzer: 'spanish' },
    nif: { type: 'keyword' },
    email: { type: 'keyword' },
    telefono: { type: 'keyword' },
    direccion: {
      properties: {
        calle: { type: 'text', analyzer: 'spanish' },
        ciudad: { type: 'text', analyzer: 'spanish' },
        provincia: { type: 'keyword' },
        codigoPostal: { type: 'keyword' },
        pais: { type: 'keyword' },
      },
    },
    activo: { type: 'boolean' },
    observaciones: { type: 'text', analyzer: 'spanish' },
  },
};

/**
 * Index mappings for Documentos
 */
const documentoMapping = {
  properties: {
    nombre: { type: 'text', analyzer: 'spanish' },
    tipo: { type: 'keyword' },
    tipoDocumento: { type: 'keyword' },
    descripcion: { type: 'text', analyzer: 'spanish' },
    expediente: { type: 'keyword' },
    autor: { type: 'keyword' },
    etiquetas: { type: 'keyword' },
    contenidoExtraido: { type: 'text', analyzer: 'spanish' },
    fechaSubida: { type: 'date' },
    encriptado: { type: 'boolean' },
    firmado: { type: 'boolean' },
  },
};

/**
 * Create index if it doesn't exist
 */
async function createIndexIfNotExists(index: string, mapping: any): Promise<void> {
  try {
    const exists = await esClient.indices.exists({ index });

    if (!exists) {
      await esClient.indices.create({
        index,
        body: {
          mappings: mapping,
          settings: {
            analysis: {
              analyzer: {
                spanish: {
                  tokenizer: 'standard',
                  filter: ['lowercase', 'spanish_stop', 'spanish_stemmer'],
                },
              },
              filter: {
                spanish_stop: {
                  type: 'stop',
                  stopwords: '_spanish_',
                },
                spanish_stemmer: {
                  type: 'stemmer',
                  language: 'spanish',
                },
              },
            },
          },
        },
      });
      logger.info(`Elasticsearch index created: ${index}`);
    } else {
      logger.info(`Elasticsearch index already exists: ${index}`);
    }
  } catch (error) {
    logger.error(`Failed to create Elasticsearch index ${index}:`, error);
    throw error;
  }
}

/**
 * Initialize Elasticsearch: create indices
 */
export async function initElasticsearch(): Promise<void> {
  try {
    // Ping to check connection
    await esClient.ping();
    logger.info('Elasticsearch connection established');

    // Create indices
    await createIndexIfNotExists(EXPEDIENTE_INDEX, expedienteMapping);
    await createIndexIfNotExists(CLIENTE_INDEX, clienteMapping);
    await createIndexIfNotExists(DOCUMENTO_INDEX, documentoMapping);

    logger.info('Elasticsearch initialized successfully');
  } catch (error) {
    logger.error('Elasticsearch initialization failed:', error);
    throw error;
  }
}

/**
 * Check if Elasticsearch is available
 */
export async function isElasticsearchAvailable(): Promise<boolean> {
  try {
    await esClient.ping();
    return true;
  } catch (error) {
    return false;
  }
}
