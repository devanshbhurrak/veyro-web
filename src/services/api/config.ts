import { env } from '@/lib/env';

export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  credentials: RequestCredentials;
}

export function createApiConfig(): ApiConfig {
  return {
    baseUrl: env.apiBaseUrl,
    timeout: 30000,
    credentials: 'include',
  };
}
