import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { tenantMiddleware, TenantRequest } from './middleware/auth';
import { queryAsTenant } from './db';
import billingRouter from './routes/billing';
import paymentsRouter from './routes/payments';
import dunningRouter from './routes/dunning';
import resellerRouter from './routes/reseller';
import accountingRouter from './routes/accounting';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(helmet());
app.use(express.json());

app.use('/api/billing', billingRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/dunning', dunningRouter);
app.use('/api/reseller', resellerRouter);
app.use('/api/accounting', accountingRouter);

// Main entry endpoint
app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'saas-billing' });
});

// Example Tenant Isolation Protected Route
app.get('/api/users', tenantMiddleware, async (req: TenantRequest, res: Response) => {
    try {
        const tenantId = req.tenantId as string;
        
        // This query does not explicitly filter WHERE tenant_id = tenantId.
        // It relies exclusively on Postgres Row Level Security!
        const result = await queryAsTenant(tenantId, 'SELECT id, email, created_at FROM users');
        
        res.json({ users: result.rows });
    } catch (err) {
        console.error('Database Error:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Tenant Isolation Engine Ready.`);
});
