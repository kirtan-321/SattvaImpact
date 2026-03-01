import { Injectable } from '@nestjs/common';
import type { IEncryptionService } from './encryption.interface.js';

/**
 * No-op implementation. Replace with KMS-backed service in production for HIPAA.
 */
@Injectable()
export class NoopEncryptionService implements IEncryptionService {
  async encrypt(plaintext: string): Promise<string> {
    return plaintext;
  }

  async decrypt(ciphertext: string): Promise<string> {
    return ciphertext;
  }
}
