import { InjectionToken } from '@angular/core';

/**
 * Base URL of the DocuLens API. Provided at start-up from `/config.json` (`main.ts`, ADR-050); the factory default,
 * `/api/v1` on the same origin, applies to tests and when the file is missing. Same origin is the recommended setup
 * (dev: proxy.conf.json; Docker: nginx; AWS: a CloudFront `/api/*` behavior), so no hosts, keys or secrets are compiled
 * into the frontend.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api/v1',
});

/** Mirrors backend limits so users get feedback before uploading; the server remains the authority. */
export const UPLOAD_LIMITS = {
  maxBytes: 100 * 1024 * 1024,
  maxPages: 1000,
} as const;

export const QUESTION_MAX_LENGTH = 4000;
export const MAX_DOCUMENTS_PER_CONVERSATION = 20;
