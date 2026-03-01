/**
 * HIPAA-conscious: abstraction for field-level encryption.
 * Implement with KMS or application-level keys in production.
 */
export interface IEncryptionService {
  encrypt(plaintext: string): Promise<string>;
  decrypt(ciphertext: string): Promise<string>;
}
