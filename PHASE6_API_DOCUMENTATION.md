# Phase 6 API Documentation - LexERP

## Base URL

```
http://localhost:5000/api
```

## Authentication

All endpoints (except webhook) require JWT Bearer token:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## Documentos API

### Upload Document

Upload a new document with optional encryption.

**Endpoint:** `POST /api/documentos/upload`

**Permissions:** `DOCUMENTO_CREATE`

**Request:**

```http
POST /api/documentos/upload
Content-Type: multipart/form-data
Authorization: Bearer TOKEN

file: [binary]
expedienteId: "507f1f77bcf86cd799439011"
nombre: "Contrato de compraventa" (optional)
tipoDocumento: "CONTRATO" (optional)
descripcion: "Contrato firmado" (optional)
etiquetas: ["urgente", "cliente-vip"] (optional, JSON array)
encriptar: true (optional, boolean)
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "nombre": "Contrato de compraventa.pdf",
    "tipo": "pdf",
    "tamano": 524288,
    "fechaSubida": "2026-02-06T10:30:00.000Z",
    "autor": {
      "id": "507f1f77bcf86cd799439013",
      "nombre": "Juan García López"
    },
    "encriptado": true,
    "etiquetas": ["urgente", "cliente-vip"],
    "expediente": "507f1f77bcf86cd799439011",
    "firmado": false,
    "ocrStatus": "pending"
  }
}
```

**Errors:**

- `400`: No file provided / Invalid expedienteId
- `401`: Unauthorized
- `403`: Insufficient permissions
- `413`: File too large (>50MB)

---

### Download Document

Download a document (automatically decrypted if encrypted).

**Endpoint:** `GET /api/documentos/:id/download`

**Permissions:** `DOCUMENTO_READ`

**Response:**

Binary file with headers:
```
Content-Disposition: attachment; filename="Contrato de compraventa.pdf"
Content-Type: application/pdf
```

---

### Get Document Metadata

Get document information without downloading.

**Endpoint:** `GET /api/documentos/:id`

**Permissions:** `DOCUMENTO_READ`

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "nombre": "Contrato de compraventa.pdf",
    "tipo": "pdf",
    "tipoDocumento": "CONTRATO",
    "descripcion": "Contrato firmado",
    "expediente": {
      "_id": "507f1f77bcf86cd799439011",
      "numero": "EXP-2026-001",
      "titulo": "Caso divorcio García"
    },
    "autor": {
      "_id": "507f1f77bcf86cd799439013",
      "nombre": "Juan",
      "apellidos": "García López"
    },
    "tamano": 524288,
    "hashArchivo": "a3b2c1...",
    "encriptado": true,
    "etiquetas": ["urgente"],
    "contenidoExtraido": "Texto extraído por OCR...",
    "ocrStatus": "completed",
    "firmado": false,
    "fechaSubida": "2026-02-06T10:30:00.000Z"
  }
}
```

---

### Update Document Metadata

Update document information (not the file itself).

**Endpoint:** `PUT /api/documentos/:id`

**Permissions:** `DOCUMENTO_UPDATE`

**Request:**

```json
{
  "nombre": "Nuevo nombre.pdf",
  "descripcion": "Nueva descripción",
  "etiquetas": ["urgente", "revision"],
  "tipoDocumento": "ESCRITO"
}
```

---

### Delete Document

Soft delete a document.

**Endpoint:** `DELETE /api/documentos/:id`

**Permissions:** `DOCUMENTO_DELETE`

**Response:**

```json
{
  "success": true,
  "message": "Documento eliminado correctamente"
}
```

---

### List Documents by Expediente

Get all documents for an expediente.

**Endpoint:** `GET /api/documentos/expediente/:expedienteId`

**Permissions:** `DOCUMENTO_READ`

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439012",
      "nombre": "Contrato.pdf",
      "tipo": "pdf",
      "tamano": 524288,
      "fechaSubida": "2026-02-06T10:30:00.000Z",
      "autor": { "id": "...", "nombre": "Juan García" },
      "encriptado": false,
      "etiquetas": [],
      "expediente": "507f1f77bcf86cd799439011",
      "firmado": false,
      "ocrStatus": "completed"
    }
  ]
}
```

---

### Encrypt Existing Document

Re-encrypt an unencrypted document (admin only).

**Endpoint:** `POST /api/documentos/:id/encrypt`

**Permissions:** `DOCUMENTO_ENCRYPT`

**Response:**

```json
{
  "success": true,
  "message": "Documento encriptado correctamente"
}
```

---

### Get Extracted Text

Get OCR-extracted text from a document.

**Endpoint:** `GET /api/documentos/:id/extracted-text`

**Permissions:** `DOCUMENTO_READ`

**Response:**

```json
{
  "success": true,
  "data": {
    "text": "Contrato de compraventa\n\nEntre las partes..."
  }
}
```

---

### Trigger OCR Manually

Manually trigger OCR processing for a document (admin only).

**Endpoint:** `POST /api/documentos/:id/ocr`

**Permissions:** `DOCUMENTO_ENCRYPT` (admin)

**Response:**

```json
{
  "success": true,
  "message": "OCR procesado correctamente"
}
```

---

## Search API

### Search All

Search across all indices (expedientes, clientes, documentos).

**Endpoint:** `GET /api/search`

**Permissions:** Authenticated

**Query Parameters:**

- `q` (required): Search query
- `type` (optional): `all` | `expediente` | `documento` (default: `all`)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 20)
- `estado` (optional): Filter by estado
- `tipo` (optional): Filter by tipo
- `expediente` (optional): Filter by expedienteId

**Example:**

```
GET /api/search?q=divorcio&type=all&page=1&limit=20&estado=abierto
```

**Response:**

```json
{
  "success": true,
  "data": {
    "results": [
      {
        "index": "expedientes",
        "id": "507f1f77bcf86cd799439011",
        "score": 2.34,
        "highlights": {
          "titulo": ["Caso de <em>divorcio</em> García"]
        },
        "source": {
          "numero": "EXP-2026-001",
          "titulo": "Caso de divorcio García",
          "tipo": "FAMILIA",
          "estado": "ABIERTO"
        }
      }
    ],
    "total": 42,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

---

### Search Expedientes

Search only expedientes with filters.

**Endpoint:** `GET /api/search/expedientes`

**Query Parameters:**

- `q` (required): Search query
- `estado` (optional): `ABIERTO` | `EN_CURSO` | `CERRADO` | etc.
- `tipo` (optional): `CIVIL` | `PENAL` | `LABORAL` | etc.
- `page`, `limit`: Pagination

**Example:**

```
GET /api/search/expedientes?q=civil&estado=ABIERTO&tipo=CIVIL
```

---

### Search Documentos

Search document names and OCR content.

**Endpoint:** `GET /api/search/documentos`

**Query Parameters:**

- `q` (required): Search query
- `page`, `limit`: Pagination

**Example:**

```
GET /api/search/documentos?q=contrato
```

---

### Reindex All Data

Manually trigger full reindex (admin only).

**Endpoint:** `POST /api/search/reindex`

**Permissions:** `ADMIN` role

**Response:**

```json
{
  "success": true,
  "message": "Reindexación iniciada en segundo plano"
}
```

---

## Signatures API

### Request Signature

Create signature request for a document.

**Endpoint:** `POST /api/signatures/request`

**Permissions:** `SIGNATURE_REQUEST`

**Request:**

```json
{
  "documentoId": "507f1f77bcf86cd799439012",
  "signers": [
    {
      "nombre": "Juan García",
      "email": "juan@example.com",
      "order": 1
    },
    {
      "nombre": "María López",
      "email": "maria@example.com",
      "order": 2
    }
  ]
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "envelopeId": "abc123-def456-ghi789",
    "documentoId": "507f1f77bcf86cd799439012",
    "expedienteId": "507f1f77bcf86cd799439011",
    "signers": [
      {
        "nombre": "Juan García",
        "email": "juan@example.com",
        "order": 1,
        "status": "sent"
      }
    ],
    "status": "sent",
    "provider": "docusign",
    "sentAt": "2026-02-06T10:35:00.000Z"
  }
}
```

---

### Get Envelope Status

Check signature envelope status.

**Endpoint:** `GET /api/signatures/:envelopeId/status`

**Permissions:** `SIGNATURE_REQUEST`

**Response:**

```json
{
  "success": true,
  "data": {
    "envelopeId": "abc123-def456-ghi789",
    "status": "completed",
    "signers": [
      {
        "nombre": "Juan García",
        "email": "juan@example.com",
        "status": "signed",
        "signedAt": "2026-02-06T11:00:00.000Z",
        "ipAddress": "192.168.1.100"
      }
    ],
    "completedAt": "2026-02-06T11:05:00.000Z"
  }
}
```

---

### Download Signed Document

Download the signed PDF.

**Endpoint:** `GET /api/signatures/:envelopeId/download`

**Permissions:** `SIGNATURE_REQUEST`

**Response:**

Binary PDF file with signature.

---

### Void Envelope

Cancel a signature request (socio/admin only).

**Endpoint:** `POST /api/signatures/:envelopeId/void`

**Permissions:** `SIGNATURE_VOID`

**Request:**

```json
{
  "reason": "Cliente solicitó cancelación"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Envelope anulado correctamente"
}
```

---

### List Envelopes by Expediente

Get all signature requests for an expediente.

**Endpoint:** `GET /api/signatures/expediente/:expedienteId`

**Permissions:** `SIGNATURE_REQUEST`

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "envelopeId": "abc123-def456-ghi789",
      "documentoId": {
        "nombre": "Contrato.pdf",
        "tipo": "pdf"
      },
      "status": "completed",
      "signers": [...],
      "createdBy": {
        "nombre": "Juan",
        "apellidos": "García"
      },
      "createdAt": "2026-02-06T10:30:00.000Z",
      "completedAt": "2026-02-06T11:05:00.000Z"
    }
  ]
}
```

---

### Webhook Handler

DocuSign webhook endpoint (public, no auth).

**Endpoint:** `POST /api/signatures/webhook`

**Headers:**

```
X-DocuSign-Signature-1: hmac-sha256-signature
Content-Type: application/json
```

**Payload:**

```json
{
  "event": "envelope-completed",
  "data": {
    "envelopeId": "abc123-def456-ghi789",
    "status": "completed"
  }
}
```

---

## RBAC Permissions

### Document Permissions

- `DOCUMENTO_CREATE` - Upload documents (SECRETARIA+)
- `DOCUMENTO_READ` - View/download documents (ALL)
- `DOCUMENTO_UPDATE` - Edit metadata (ABOGADO_JUNIOR+)
- `DOCUMENTO_DELETE` - Delete documents (ABOGADO_SENIOR+)
- `DOCUMENTO_ENCRYPT` - Encrypt documents (ADMIN, SOCIO)
- `DOCUMENTO_DECRYPT` - Decrypt documents (ADMIN, SOCIO)

### Signature Permissions

- `SIGNATURE_REQUEST` - Request signatures (ABOGADO_JUNIOR+)
- `SIGNATURE_VOID` - Cancel requests (SOCIO, ADMIN)

### Search Permissions

- `SEARCH_ALL` - Search all documents (ABOGADO_SENIOR+)
- Default: Search only accessible expedientes

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request (missing parameters) |
| 401 | Unauthorized (no token or invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found (resource doesn't exist) |
| 413 | Payload Too Large (file > 50MB) |
| 429 | Too Many Requests (rate limit exceeded) |
| 500 | Internal Server Error |

**Error Response Format:**

```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE"
}
```

---

## Rate Limiting

- Window: 15 minutes
- Max requests: 100 per IP
- Applies to all `/api/*` endpoints

When limit exceeded:
```json
{
  "success": false,
  "message": "Demasiadas solicitudes desde esta IP, por favor intente más tarde"
}
```

---

## Testing with cURL

### Complete Workflow Example

```bash
# 1. Login (get token)
TOKEN=$(curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@lexerp.com","password":"admin123"}' \
  | jq -r '.token')

# 2. Upload document
DOC_ID=$(curl -X POST http://localhost:5000/api/documentos/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@contract.pdf" \
  -F "expedienteId=507f1f77bcf86cd799439011" \
  -F "encriptar=true" \
  | jq -r '.data.id')

# 3. Wait for OCR (5 min)
sleep 300

# 4. Search for content
curl "http://localhost:5000/api/search/documentos?q=contrato" \
  -H "Authorization: Bearer $TOKEN"

# 5. Request signature
ENVELOPE_ID=$(curl -X POST http://localhost:5000/api/signatures/request \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "documentoId":"'$DOC_ID'",
    "signers":[{"nombre":"Juan García","email":"juan@example.com","order":1}]
  }' \
  | jq -r '.data.envelopeId')

# 6. Check status
curl "http://localhost:5000/api/signatures/$ENVELOPE_ID/status" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Postman Collection

Import `PHASE6_POSTMAN_COLLECTION.json` for complete API testing.

---

## Support

For issues or questions, see PHASE6_IMPLEMENTATION_GUIDE.md
