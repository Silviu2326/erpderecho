import crypto from 'crypto';
import path from 'path';

/**
 * Sanitize filename to prevent path traversal and remove special characters
 */
export function sanitizeFilename(filename: string): string {
  // Remove path components
  const basename = path.basename(filename);

  // Remove or replace special characters, keep alphanumeric, dots, hyphens, underscores
  const sanitized = basename
    .replace(/[^a-zA-Z0-9.-_]/g, '_')
    .replace(/\.{2,}/g, '.')
    .replace(/_{2,}/g, '_')
    .substring(0, 255); // Limit length

  return sanitized || 'file';
}

/**
 * Generate unique storage key for S3/MinIO
 * Format: expedientes/{expedienteId}/{uuid}-{sanitizedFilename}
 */
export function generateStorageKey(expedienteId: string, filename: string): string {
  const sanitized = sanitizeFilename(filename);
  const uuid = crypto.randomUUID();
  return `expedientes/${expedienteId}/${uuid}-${sanitized}`;
}

/**
 * Detect MIME type from buffer using magic numbers
 */
export function detectMimeType(buffer: Buffer): string | null {
  if (buffer.length < 4) return null;

  // PDF
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return 'application/pdf';
  }

  // JPEG
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return 'image/jpeg';
  }

  // PNG
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
    return 'image/png';
  }

  // ZIP (includes DOCX, XLSX)
  if (buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04) {
    // Check for Office Open XML
    if (buffer.length > 30) {
      const str = buffer.toString('utf8', 0, 100);
      if (str.includes('word/')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      if (str.includes('xl/')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    }
    return 'application/zip';
  }

  return null;
}

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Get file extension from filename
 */
export function getFileExtension(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return ext.startsWith('.') ? ext.substring(1) : ext;
}

/**
 * Validate file extension against whitelist
 */
export function isAllowedFileType(filename: string, allowedExtensions: string[]): boolean {
  const ext = getFileExtension(filename);
  return allowedExtensions.includes(ext);
}

/**
 * MIME type whitelist for legal documents
 */
export const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // docx
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // xlsx
  'image/jpeg',
  'image/png',
  'image/jpg',
];

/**
 * File extension whitelist
 */
export const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'xlsx', 'jpg', 'jpeg', 'png'];

/**
 * Maximum file size in bytes (50 MB by default)
 */
export const MAX_FILE_SIZE = 50 * 1024 * 1024;
