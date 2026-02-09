import docusign from 'docusign-esign';
import env from './env';
import logger from '../utils/logger.util';

const { ApiClient, AuthenticationApi } = docusign;

let dsApiClient: docusign.ApiClient | null = null;
let accessToken: string | null = null;
let tokenExpirationTime: number = 0;

/**
 * Get DocuSign API client
 */
export function getDocuSignClient(): docusign.ApiClient {
  if (!dsApiClient) {
    dsApiClient = new ApiClient();
    dsApiClient.setBasePath(env.DOCUSIGN_BASE_PATH);
  }
  return dsApiClient;
}

/**
 * Get access token using JWT authentication
 */
async function getAccessToken(): Promise<string> {
  try {
    // Check if we have a valid token
    if (accessToken && Date.now() < tokenExpirationTime) {
      return accessToken;
    }

    if (!env.DOCUSIGN_INTEGRATION_KEY || !env.DOCUSIGN_USER_ID || !env.DOCUSIGN_PRIVATE_KEY) {
      throw new Error('DocuSign configuration is missing');
    }

    const client = getDocuSignClient();

    // Decode base64 private key
    const privateKey = Buffer.from(env.DOCUSIGN_PRIVATE_KEY, 'base64').toString('utf8');

    // Request JWT token
    const results = await client.requestJWTUserToken(
      env.DOCUSIGN_INTEGRATION_KEY,
      env.DOCUSIGN_USER_ID,
      ['signature', 'impersonation'],
      privateKey,
      3600 // 1 hour expiration
    );

    accessToken = results.body.access_token;
    tokenExpirationTime = Date.now() + (results.body.expires_in - 60) * 1000; // Refresh 1 min before expiry

    logger.info('DocuSign access token obtained');

    return accessToken;
  } catch (error) {
    logger.error('Failed to get DocuSign access token:', error);
    throw new Error('Failed to authenticate with DocuSign');
  }
}

/**
 * Get authenticated EnvelopesApi instance
 */
export async function getEnvelopesApi(): Promise<docusign.EnvelopesApi> {
  try {
    const token = await getAccessToken();
    const client = getDocuSignClient();

    client.addDefaultHeader('Authorization', `Bearer ${token}`);

    return new docusign.EnvelopesApi(client);
  } catch (error) {
    logger.error('Failed to get EnvelopesApi:', error);
    throw error;
  }
}

/**
 * Get account ID
 */
export function getAccountId(): string {
  if (!env.DOCUSIGN_API_ACCOUNT_ID) {
    throw new Error('DOCUSIGN_API_ACCOUNT_ID is not configured');
  }
  return env.DOCUSIGN_API_ACCOUNT_ID;
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(payload: string, signature: string): boolean {
  if (!env.DOCUSIGN_WEBHOOK_SECRET) {
    logger.warn('DOCUSIGN_WEBHOOK_SECRET not configured, skipping signature verification');
    return true;
  }

  const crypto = require('crypto');
  const hmac = crypto.createHmac('sha256', env.DOCUSIGN_WEBHOOK_SECRET);
  hmac.update(payload);
  const computedSignature = hmac.digest('base64');

  return signature === computedSignature;
}

/**
 * Check if DocuSign is configured
 */
export function isDocuSignConfigured(): boolean {
  return !!(
    env.DOCUSIGN_INTEGRATION_KEY &&
    env.DOCUSIGN_API_ACCOUNT_ID &&
    env.DOCUSIGN_USER_ID &&
    env.DOCUSIGN_PRIVATE_KEY
  );
}
