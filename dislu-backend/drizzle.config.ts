import * as dotenv from 'dotenv';
import { resolve } from 'path';
import type { Config } from 'drizzle-kit';

dotenv.config({ path: resolve(__dirname, '../.env') });

export default {
    schema: './src/db/schema.ts',
    out: './drizzle',
    dialect: 'postgresql',
    dbCredentials: {
        connectionString: process.env.DATABASE_URL!,
    },
} satisfies Config;
