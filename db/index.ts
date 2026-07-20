import { drizzle } from 'drizzle-orm/bun-sqlite';

export * from './schema';

export const db = drizzle(process.env.DB_FILE_NAME ?? 'db/dev.sqlite');
