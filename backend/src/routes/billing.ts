import { Router, Response } from 'express';
import { tenantMiddleware, TenantRequest } from '../middleware/auth';
import { queryAsTenant } from '../db';
import { RatingEngine } from '../services/ratingEngine';

const router = Router();
router.use(tenantMiddleware);

// Sub-100ms Usage Metering Ingestion
router.post('/usage', async (req: TenantRequest, res: Response) => {
    try {
        const tenantId = req.tenantId as string;
        const { subscription_id, idempotency_key, units } = req.body;

        if (!subscription_id || !idempotency_key || typeof units !== 'number') {
            return res.status(400).json({ error: 'Missing required usage fields' });
        }

        // Insert into usage events. Idempotency enforced via UNIQUE(tenant_id, idempotency_key)
        const result = await queryAsTenant(
            tenantId,
            `INSERT INTO usage_events (tenant_id, subscription_id, idempotency_key, units)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (tenant_id, idempotency_key) DO NOTHING
             RETURNING id, recorded_at`,
            [tenantId, subscription_id, idempotency_key, units]
        );

        if (result.rowCount === 0) {
            // It was a duplicate due to idempotency key
            return res.status(200).json({ status: 'ignored', message: 'Duplicate usage event skipped' });
        }

        res.status(201).json({ status: 'recorded', details: result.rows[0] });

    } catch (err) {
        console.error('Usage Ingestion Error:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Real-time Pricing Preview API
router.get('/preview', async (req: TenantRequest, res: Response) => {
    try {
        const tenantId = req.tenantId as string;
        const { subscription_id, additional_units } = req.query;
        
        if (!subscription_id || !additional_units) {
             return res.status(400).json({ error: 'Missing parameters' });
        }

        const unitsToAdd = parseInt(additional_units as string, 10);

        // Fetch pricing tier for subscription
        const subResult = await queryAsTenant(tenantId, 
            `SELECT pt.base_fee, pt.per_unit_overage, pt.free_units 
             FROM subscriptions s
             JOIN pricing_tiers pt ON s.pricing_tier_id = pt.id
             WHERE s.id = $1`, [subscription_id]
        );

        if (subResult.rows.length === 0) {
            return res.status(404).json({ error: 'Subscription not found' });
        }
        
        const tier = subResult.rows[0];

        // Fetch current aggregated usage
        const usageResult = await queryAsTenant(tenantId,
            `SELECT SUM(units) as total_units FROM usage_events WHERE subscription_id = $1`,
            [subscription_id]
        );
        
        const currentTotalUsage = parseInt(usageResult.rows[0].total_units || '0', 10);
        
        const additionalCost = RatingEngine.previewAdditionalCost(tier, currentTotalUsage, unitsToAdd);

        res.json({
            current_usage: currentTotalUsage,
            additional_cost_preview: additionalCost
        });
        
    } catch (err) {
        console.error('Pricing Preview Error:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;
