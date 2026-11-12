export interface EnvConfig {
  appName: string;
  appEnv: string;
  appVersion: string;
  apiBaseUrl: string;
}

function readEnv(env: Record<string, string | undefined>): EnvConfig {
  const apiBaseUrl = env.VITE_API_BASE_URL ?? '/api/v1';

  return {
    appName: env.VITE_APP_NAME ?? 'Veyro',
    appEnv: env.VITE_APP_ENV ?? 'development',
    appVersion: env.VITE_APP_VERSION ?? '0.1.0',
    apiBaseUrl,
  };
}

export const env = readEnv(import.meta.env);

export function validateEnv(env: Record<string, string | undefined>): void {
  const required = ['VITE_API_BASE_URL'];
  const missing = required.filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
