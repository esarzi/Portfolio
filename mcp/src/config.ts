export interface Env {
  /** Workers Rate Limiting binding (optional: absent in tests / local dev). */
  RATE_LIMITER?: { limit(opts: { key: string }): Promise<{ success: boolean }> };
}

export const MAX_BODY_BYTES = 4096;
