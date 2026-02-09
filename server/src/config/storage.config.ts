import { S3Client, HeadBucketCommand, CreateBucketCommand } from '@aws-sdk/client-s3';
import env from './env';
import logger from '../utils/logger.util';

export const BUCKET_NAME = env.MINIO_BUCKET_NAME;

/**
 * S3 Client configured for MinIO
 */
export const s3Client = new S3Client({
  endpoint: `${env.MINIO_USE_SSL ? 'https' : 'http'}://${env.MINIO_ENDPOINT}:${env.MINIO_PORT}`,
  region: 'us-east-1', // MinIO requires a region but it's not used
  credentials: {
    accessKeyId: env.MINIO_ACCESS_KEY,
    secretAccessKey: env.MINIO_SECRET_KEY,
  },
  forcePathStyle: true, // Required for MinIO
});

/**
 * Initialize storage: verify connection and create bucket if needed
 */
export async function initStorage(): Promise<void> {
  try {
    // Check if bucket exists
    await s3Client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
    logger.info(`Storage connected: bucket "${BUCKET_NAME}" exists`);
  } catch (error: any) {
    if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
      // Bucket doesn't exist, create it
      try {
        await s3Client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME }));
        logger.info(`Storage bucket "${BUCKET_NAME}" created successfully`);
      } catch (createError) {
        logger.error('Failed to create storage bucket:', createError);
        throw createError;
      }
    } else {
      logger.error('Storage connection failed:', error);
      throw error;
    }
  }
}

/**
 * Graceful error handling for storage operations
 */
export class StorageError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'StorageError';
  }
}
