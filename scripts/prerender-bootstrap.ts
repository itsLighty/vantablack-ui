import { loadEnv } from 'vite';

// Load Vite's .env files before importing the app, so the prerendered HTML
// sees the same public configuration as the browser bundle.
const mode = process.env.NODE_ENV || 'production';
const env = loadEnv(mode, process.cwd(), 'NEXT_PUBLIC_');
for (const [key, value] of Object.entries(env)) {
  process.env[key] ??= value;
}

const { prerenderAllRoutes } = await import('./prerender');
await prerenderAllRoutes();
