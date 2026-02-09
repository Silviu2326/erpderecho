import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
} from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { s3Client, BUCKET_NAME, StorageError } from '../config/storage.config';
import logger from '../utils/logger.util';
import { Readable } from 'stream';

export interface FileMetadata {
  contentType: string;
  size: number;
  uploadedBy?: string;
  expedienteId?: string;
  [key: string]: any;
}

export interface StoredFileInfo {
  key: string;
  size: number;
  lastModified: Date;
  contentType: string;
}

class StorageService {
  /**
   * Upload file to S3/MinIO
   */
  async uploadFile(
    buffer: Buffer,
    key: string,
    metadata: FileMetadata
  ): Promise<void> {
    try {
      const upload = new Upload({
        client: s3Client,
        params: {
          Bucket: BUCKET_NAME,
          Key: key,
          Body: buffer,
          ContentType: metadata.contentType,
          Metadata: {
            uploadedBy: metadata.uploadedBy || 'system',
            expedienteId: metadata.expedienteId || '',
            originalSize: metadata.size.toString(),
          },
        },
      });

      await upload.done();
      logger.info(`File uploaded successfully: ${key}`);
    } catch (error) {
      logger.error('File upload failed:', error);
      throw new StorageError(
        'Failed to upload file to storage',
        'UPLOAD_FAILED',
        500
      );
    }
  }

  /**
   * Download file from S3/MinIO
   */
  async downloadFile(key: string): Promise<Buffer> {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      const response = await s3Client.send(command);

      if (!response.Body) {
        throw new StorageError('File body is empty', 'EMPTY_FILE', 404);
      }

      // Convert stream to buffer
      const stream = response.Body as Readable;
      const chunks: Buffer[] = [];

      return new Promise((resolve, reject) => {
        stream.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        stream.on('error', reject);
        stream.on('end', () => resolve(Buffer.concat(chunks)));
      });
    } catch (error: any) {
      if (error.name === 'NoSuchKey' || error.$metadata?.httpStatusCode === 404) {
        throw new StorageError('File not found in storage', 'FILE_NOT_FOUND', 404);
      }
      logger.error('File download failed:', error);
      throw new StorageError(
        'Failed to download file from storage',
        'DOWNLOAD_FAILED',
        500
      );
    }
  }

  /**
   * Delete file from S3/MinIO
   */
  async deleteFile(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      await s3Client.send(command);
      logger.info(`File deleted successfully: ${key}`);
    } catch (error) {
      logger.error('File deletion failed:', error);
      throw new StorageError(
        'Failed to delete file from storage',
        'DELETE_FAILED',
        500
      );
    }
  }

  /**
   * Generate presigned URL for temporary file access
   */
  async generatePresignedUrl(
    key: string,
    expiresIn: number = 900 // 15 minutes default
  ): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      const url = await getSignedUrl(s3Client, command, { expiresIn });
      return url;
    } catch (error) {
      logger.error('Failed to generate presigned URL:', error);
      throw new StorageError(
        'Failed to generate download URL',
        'PRESIGNED_URL_FAILED',
        500
      );
    }
  }

  /**
   * List files by prefix (e.g., all files in an expediente)
   */
  async listFiles(prefix: string): Promise<StoredFileInfo[]> {
    try {
      const command = new ListObjectsV2Command({
        Bucket: BUCKET_NAME,
        Prefix: prefix,
      });

      const response = await s3Client.send(command);

      if (!response.Contents) {
        return [];
      }

      return response.Contents.map((item) => ({
        key: item.Key || '',
        size: item.Size || 0,
        lastModified: item.LastModified || new Date(),
        contentType: 'application/octet-stream', // S3 doesn't return this in list
      }));
    } catch (error) {
      logger.error('Failed to list files:', error);
      throw new StorageError(
        'Failed to list files from storage',
        'LIST_FAILED',
        500
      );
    }
  }

  /**
   * Get file metadata without downloading the file
   */
  async getFileMetadata(key: string): Promise<{
    size: number;
    contentType: string;
    lastModified: Date;
    metadata: Record<string, string>;
  }> {
    try {
      const command = new HeadObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      const response = await s3Client.send(command);

      return {
        size: response.ContentLength || 0,
        contentType: response.ContentType || 'application/octet-stream',
        lastModified: response.LastModified || new Date(),
        metadata: response.Metadata || {},
      };
    } catch (error: any) {
      if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
        throw new StorageError('File not found in storage', 'FILE_NOT_FOUND', 404);
      }
      logger.error('Failed to get file metadata:', error);
      throw new StorageError(
        'Failed to get file metadata',
        'METADATA_FAILED',
        500
      );
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(key: string): Promise<boolean> {
    try {
      await this.getFileMetadata(key);
      return true;
    } catch (error: any) {
      if (error.code === 'FILE_NOT_FOUND') {
        return false;
      }
      throw error;
    }
  }
}

export const storageService = new StorageService();
