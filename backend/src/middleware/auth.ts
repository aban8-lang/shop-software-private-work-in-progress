import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_for_dev_only';

export interface TenantRequest extends Request {
    tenantId?: string;
    userId?: string;
}

export function tenantMiddleware(req: TenantRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid Authorization header' });
    }

    const token = authHeader.split(' ')[1];
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as { tenant_id: string; sub: string };
        req.tenantId = decoded.tenant_id;
        req.userId = decoded.sub;
        
        if (!req.tenantId) {
            return res.status(401).json({ error: 'JWT missing tenant_id claim' });
        }
        
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
