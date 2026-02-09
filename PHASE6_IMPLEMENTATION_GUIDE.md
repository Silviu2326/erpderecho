# Phase 6 Implementation Guide - LexERP Advanced Features

## Overview

This guide covers the setup and configuration of Phase 6 advanced features including document storage, encryption, full-text search, OCR, and electronic signatures.

## Prerequisites

- Node.js 18+ and npm/yarn
- Docker and Docker Compose
- Git
- 8GB RAM minimum (for Elasticsearch)

## Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Start Infrastructure Services

```bash
# Start all services (MinIO, Elasticsearch, MongoDB, Redis)
npm run docker:up

# Verify all services are running
docker ps

# Check service health
docker-compose -f docker-compose.phase6.yml ps
```

### 3. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your settings
nano .env
```

**Critical environment variables:**

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/lexerp

# MinIO
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin

# Elasticsearch
ELASTICSEARCH_URL=http://localhost:9200

# Encryption (CHANGE IN PRODUCTION!)
ENCRYPTION_KEY=your-32-character-encryption-key

# JWT (CHANGE IN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key
```

### 4. Initialize MinIO Bucket

```bash
# Access MinIO Console
# Navigate to: http://localhost:9001
# Login: minioadmin / minioadmin

# Create bucket via UI:
# 1. Click "Buckets" → "Create Bucket"
# 2. Name: "lexerp-documents"
# 3. Set Access Policy to "Private"

# OR use MinIO Client (mc):
docker run --rm -it --network host minio/mc \
  alias set local http://localhost:9000 minioadmin minioadmin

docker run --rm -it --network host minio/mc \
  mb local/lexerp-documents
```

### 5. Start Development Server

```bash
# Development mode with auto-reload
npm run dev

# Production build
npm run build
npm start
```

### 6. Verify Installation

```bash
# Health check
curl http://localhost:5000/health

# Should return:
# {
#   "status": "ok",
#   "timestamp": "2026-02-06T...",
#   "environment": "development"
# }
```

---

## Feature Configuration

### A. Document Storage (MinIO/S3)

**Configuration:**
- Bucket created automatically on first upload
- Default location: `expedientes/{expedienteId}/{uuid}-{filename}`
- Supports: PDF, DOCX, XLSX, JPG, PNG
- Max file size: 50MB (configurable in `file.util.ts`)

**Testing:**

```bash
# Upload document
curl -X POST http://localhost:5000/api/documentos/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@test.pdf" \
  -F "expedienteId=EXPEDIENTE_ID" \
  -F "encriptar=false"

# Download document
curl -X GET http://localhost:5000/api/documentos/{documentoId}/download \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  --output downloaded.pdf
```

**Troubleshooting:**

- **Connection refused:** Ensure MinIO is running (`docker ps | grep minio`)
- **Access denied:** Verify `MINIO_ACCESS_KEY` and `MINIO_SECRET_KEY` match
- **Bucket not found:** Create bucket manually (see step 4 above)

---

### B. Document Encryption (AES-256-GCM)

**Configuration:**
- Algorithm: AES-256-GCM (authenticated encryption)
- Key: Must be exactly 32 characters
- IV and AuthTag stored separately in MongoDB (not in storage)

**Security Notes:**
- **NEVER** commit `ENCRYPTION_KEY` to git
- Use environment-specific keys (dev, staging, prod)
- Consider key rotation strategy for production

**Testing:**

```bash
# Upload encrypted document
curl -X POST http://localhost:5000/api/documentos/upload \
  -F "file=@confidential.pdf" \
  -F "expedienteId=..." \
  -F "encriptar=true"

# Download (automatically decrypted)
curl -X GET http://localhost:5000/api/documentos/{id}/download \
  -H "Authorization: Bearer TOKEN" \
  --output decrypted.pdf

# Verify integrity
sha256sum test.pdf decrypted.pdf  # Hashes should match
```

---

### C. Full-Text Search (Elasticsearch)

**Configuration:**

Indices created automatically on first start:
- `expedientes` - Spanish analyzer
- `clientes` - Spanish analyzer
- `documentos` - Includes OCR content

**Verify Elasticsearch:**

```bash
# Check cluster health
curl http://localhost:9200/_cluster/health

# List indices
curl http://localhost:9200/_cat/indices

# Manually reindex all data
curl -X POST http://localhost:5000/api/search/reindex \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Testing:**

```bash
# Search all indices
curl "http://localhost:5000/api/search?q=divorcio&type=all" \
  -H "Authorization: Bearer TOKEN"

# Search expedientes only
curl "http://localhost:5000/api/search/expedientes?q=civil&estado=abierto" \
  -H "Authorization: Bearer TOKEN"

# Search document content (OCR)
curl "http://localhost:5000/api/search/documentos?q=contrato" \
  -H "Authorization: Bearer TOKEN"
```

**Troubleshooting:**

- **No results:** Check if documents are indexed (`GET /_cat/count/documentos`)
- **Search slow:** Increase Elasticsearch memory (`ES_JAVA_OPTS=-Xms1g -Xmx1g`)
- **Connection timeout:** Elasticsearch may still be starting (wait 30-60s)

---

### D. OCR Processing (Tesseract.js)

**Configuration:**

- Languages: Spanish (`spa`) by default
- Processing: Background job every 5 minutes
- Queue: Max 10 documents per batch, 3 concurrent workers
- Supported formats: PDF (with text), PDF (scanned), JPG, PNG

**Testing:**

```bash
# Upload scanned PDF
curl -X POST http://localhost:5000/api/documentos/upload \
  -F "file=@scanned_invoice.pdf" \
  -F "expedienteId=..."

# Wait for OCR (check status)
curl http://localhost:5000/api/documentos/{id} \
  -H "Authorization: Bearer TOKEN"
# Look for: "ocrStatus": "completed"

# Get extracted text
curl http://localhost:5000/api/documentos/{id}/extracted-text \
  -H "Authorization: Bearer TOKEN"

# Manual OCR trigger (admin only)
curl -X POST http://localhost:5000/api/documentos/{id}/ocr \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Performance:**

| Document Type | Processing Time |
|---------------|-----------------|
| PDF with text | < 5 seconds |
| Scanned PDF (10 pages) | ~30 seconds |
| High-res image | ~10 seconds |

**Troubleshooting:**

- **OCR stuck:** Check logs for Tesseract errors
- **No text extracted:** Try manual trigger, check original document quality
- **High memory usage:** Reduce concurrent workers in `ocr.jobs.ts`

---

### E. Electronic Signatures (DocuSign)

**Configuration:**

1. **Create DocuSign Developer Account:**
   - Go to https://developers.docusign.com
   - Sign up for free developer account
   - Navigate to "My Apps & Keys"

2. **Create Integration Key:**
   - Click "Add App and Integration Key"
   - Name: "LexERP Production"
   - Copy the "Integration Key"

3. **Generate RSA Key Pair:**
   - In app settings, click "Add RSA Keypair"
   - Download private key (keep secure!)
   - Base64 encode: `cat private.key | base64 -w 0 > private.key.b64`

4. **Get User ID and Account ID:**
   - User ID: Found in "My Apps & Keys" page
   - Account ID: Found in admin panel

5. **Configure .env:**

```env
DOCUSIGN_INTEGRATION_KEY=your-integration-key
DOCUSIGN_API_ACCOUNT_ID=your-account-id
DOCUSIGN_USER_ID=your-user-id
DOCUSIGN_PRIVATE_KEY=base64-encoded-private-key
DOCUSIGN_BASE_PATH=https://demo.docusign.net/restapi
DOCUSIGN_WEBHOOK_SECRET=your-generated-secret
```

**Testing:**

```bash
# Request signature
curl -X POST http://localhost:5000/api/signatures/request \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "documentoId": "...",
    "signers": [
      {
        "nombre": "Juan García",
        "email": "juan@example.com",
        "order": 1
      }
    ]
  }'

# Check status
curl http://localhost:5000/api/signatures/{envelopeId}/status \
  -H "Authorization: Bearer TOKEN"

# Download signed document
curl http://localhost:5000/api/signatures/{envelopeId}/download \
  -H "Authorization: Bearer TOKEN" \
  --output signed.pdf
```

**Webhook Setup:**

1. In DocuSign, go to Settings → Connect
2. Add new connection:
   - URL: `https://your-domain.com/api/signatures/webhook`
   - Events: envelope-sent, envelope-completed, envelope-declined
3. Copy webhook secret to `DOCUSIGN_WEBHOOK_SECRET`

**Troubleshooting:**

- **Authentication failed:** Verify JWT grant admin consent in DocuSign
- **Envelope creation fails:** Check document is valid PDF
- **Webhook not received:** Verify public URL is accessible

---

## Production Deployment

### Security Checklist

- [ ] Change `ENCRYPTION_KEY` to random 32-char string
- [ ] Change `JWT_SECRET` to random string
- [ ] Use production DocuSign account (not demo)
- [ ] Enable Elasticsearch security (X-Pack)
- [ ] Configure MinIO with TLS (HTTPS)
- [ ] Set up firewall rules (only expose 5000, 80, 443)
- [ ] Enable MongoDB authentication
- [ ] Configure rate limiting per role
- [ ] Set up backup strategy for MinIO and MongoDB
- [ ] Configure log rotation (Winston)

### Performance Tuning

**Elasticsearch:**
```yaml
# Increase heap size for production
environment:
  - "ES_JAVA_OPTS=-Xms2g -Xmx2g"
```

**MinIO:**
```bash
# Use distributed mode for high availability
minio server http://node{1...4}/data
```

**Node.js:**
```bash
# Use PM2 for production
npm install -g pm2
pm2 start dist/server.js -i 4  # 4 instances
```

### Monitoring

```bash
# Elasticsearch health
curl http://localhost:9200/_cluster/health?pretty

# MinIO metrics
curl http://localhost:9000/minio/v2/metrics/cluster

# MongoDB stats
mongosh --eval "db.serverStatus()"

# Node.js process
pm2 monit
```

---

## Common Issues

### Issue: "Failed to connect to MinIO"

**Solution:**
1. Check if MinIO container is running: `docker ps | grep minio`
2. Verify endpoint in .env: `MINIO_ENDPOINT=localhost` (not `http://`)
3. Restart MinIO: `docker-compose -f docker-compose.phase6.yml restart minio`

### Issue: "Elasticsearch not available"

**Solution:**
1. Elasticsearch needs 2-3 minutes to start
2. Check logs: `docker logs lexerp-elasticsearch`
3. Increase memory: Edit `docker-compose.phase6.yml` → `ES_JAVA_OPTS=-Xms1g -Xmx1g`

### Issue: "OCR not processing documents"

**Solution:**
1. Check OCR job is running: Look for "Starting OCR job" in logs
2. Verify document type: Only PDF/JPG/PNG are processed
3. Manual trigger: `POST /api/documentos/{id}/ocr`

### Issue: "Document hash mismatch"

**Solution:**
1. File corrupted during transfer
2. Encryption/decryption error
3. Re-upload the document

---

## Support

- **Documentation:** See PHASE6_API_DOCUMENTATION.md
- **Testing:** See PHASE6_TESTING_GUIDE.md
- **Issues:** https://github.com/yourorg/lexerp/issues

---

## Next Steps

1. Import Postman collection (PHASE6_POSTMAN_COLLECTION.json)
2. Run manual tests (PHASE6_TESTING_GUIDE.md)
3. Configure backups
4. Set up monitoring (Grafana + Prometheus)
5. Deploy to staging environment
