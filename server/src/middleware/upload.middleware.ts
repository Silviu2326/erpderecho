import multer from 'multer';
import { Request } from 'express';
import {
  ALLOWED_MIME_TYPES,
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE,
  isAllowedFileType,
  sanitizeFilename,
} from '../utils/file.util';

/**
 * Custom error class for upload errors
 */
export class UploadError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = 'UploadError';
  }
}

/**
 * File filter function for Multer
 */
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  callback: multer.FileFilterCallback
) => {
  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return callback(
      new UploadError(
        `Tipo de archivo no permitido: ${file.mimetype}. Tipos permitidos: PDF, DOCX, XLSX, JPG, PNG`,
        'INVALID_FILE_TYPE',
        400
      )
    );
  }

  // Check file extension
  if (!isAllowedFileType(file.originalname, ALLOWED_EXTENSIONS)) {
    return callback(
      new UploadError(
        `Extensión de archivo no permitida. Extensiones permitidas: ${ALLOWED_EXTENSIONS.join(', ')}`,
        'INVALID_FILE_EXTENSION',
        400
      )
    );
  }

  // Sanitize filename
  file.originalname = sanitizeFilename(file.originalname);

  callback(null, true);
};

/**
 * Multer configuration with memory storage
 * Files are stored in memory as Buffer for processing before upload to S3/MinIO
 */
const storage = multer.memoryStorage();

/**
 * Base multer configuration
 */
const uploadConfig = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1, // Single file upload by default
  },
});

/**
 * Middleware for single file upload
 */
export const uploadSingle = uploadConfig.single('file');

/**
 * Middleware for multiple file upload (max 10 files)
 */
export const uploadMultiple = uploadConfig.array('files', 10);

/**
 * Error handler for Multer errors
 */
export function handleUploadError(error: any, req: Request, res: any, next: any) {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: `El archivo excede el tamaño máximo permitido de ${MAX_FILE_SIZE / 1024 / 1024}MB`,
        code: 'FILE_TOO_LARGE',
      });
    }

    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Se excedió el número máximo de archivos permitidos',
        code: 'TOO_MANY_FILES',
      });
    }

    return res.status(400).json({
      success: false,
      message: `Error de upload: ${error.message}`,
      code: error.code,
    });
  }

  if (error instanceof UploadError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      code: error.code,
    });
  }

  next(error);
}

/**
 * Validate file presence in request
 */
export function requireFile(req: Request, res: any, next: any) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No se proporcionó ningún archivo',
      code: 'FILE_REQUIRED',
    });
  }
  next();
}
