import crypto from 'crypto';
import bcrypt from 'bcryptjs';

/**
 * Generate a new API key with format: tf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
 */
export function generateApiKey(): string {
  const randomBytes = crypto.randomBytes(24);
  const key = randomBytes.toString('base64url'); // URL-safe base64
  return `tf_${key}`;
}

/**
 * Hash an API key for secure storage
 */
export async function hashApiKey(apiKey: string): Promise<string> {
  return bcrypt.hash(apiKey, 10);
}

/**
 * Verify an API key against a hash
 */
export async function verifyApiKey(apiKey: string, hash: string): Promise<boolean> {
  return bcrypt.compare(apiKey, hash);
}

/**
 * Extract API key from Authorization header
 * Format: "Bearer tf_xxxxx..." or "Bearer <any-key>"
 * Returns the key (even if invalid format) so it can be validated later
 */
export function extractApiKeyFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null;

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;

  return parts[1]; // Return the key even if it doesn't start with tf_
}

/**
 * Mask API key for display (show only first 8 and last 4 characters)
 * Example: tf_abcd1234...xyz9
 */
export function maskApiKey(apiKey: string): string {
  if (apiKey.length <= 12) return apiKey;

  const prefix = apiKey.substring(0, 11); // tf_ + 8 chars
  const suffix = apiKey.substring(apiKey.length - 4);
  return `${prefix}...${suffix}`;
}
