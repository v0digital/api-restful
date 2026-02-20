// src/lib/utils.ts
import { randomBytes } from 'crypto';

export function generateApiKey(): string {
    return `sk_live_${randomBytes(32).toString('hex')}`;
}