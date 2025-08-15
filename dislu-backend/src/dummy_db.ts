import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DB_URL,
});

pool.on('connect', () => {
    console.log('PostgreSQL connected');
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});

export default pool;
