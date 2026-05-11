import { Pool, QueryResultRow } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
    user: process.env.POSTGRES_USER || 'admin',
    password: process.env.POSTGRES_PASSWORD || 'secretpassword',
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432'),
    database: process.env.POSTGRES_DB || 'saas_billing'
});

/**
 * Execute a query as a specific tenant using PostgreSQL RLS
 */
export async function queryAsTenant<T extends QueryResultRow>(
    tenantId: string, 
    text: string, 
    params?: any[]
) {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        // Set the current tenant ID in the Postgres session
        await client.query(`SET LOCAL app.current_tenant_id = '${tenantId}'`);
        
        // Execute the actual query
        const result = await client.query<T>(text, params);
        
        await client.query('COMMIT');
        return result;
    } catch (e) {
        await client.query('ROLLBACK');
        throw e;
    } finally {
        client.release();
    }
}

export default pool;
