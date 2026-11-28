export interface Env {
  /** Workers Rate Limiting binding (optional: absent in tests / local dev). */
  RATE_LIMITER?: { limit(opts: { key: string }): Promise<{ success: boolean }> };
}

export const MAX_BODY_BYTES = 4096;

/** Browser origins allowed to call the endpoint. Requests without an Origin header (non-browser clients) are allowed. */
export const ALLOWED_ORIGINS: ReadonlySet<string> = new Set(['https://emmanuelsarzi.dev', 'https://claude.ai']);
