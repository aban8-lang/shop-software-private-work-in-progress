import { Router, Response } from 'express';
import { tenantMiddleware, TenantRequest } from '../middleware/auth';
import { DunningAgent } from '../services/dunningAgent';
import { PaymentRetryEngine } from '../services/paymentRetries';

const router = Router();
router.use(tenantMiddleware);

// Trigger soft dunning manually (or via cron)
router.post('/trigger', (req: TenantRequest, res: Response) => {
    const { subscription_id, channel } = req.body;
    
    if (!subscription_id || !channel) {
        return res.status(400).json({ error: 'Missing parameters' });
    }

    DunningAgent.dispatchSoftDunning(subscription_id, channel);
    res.json({ status: 'soft_dunning_dispatched' });
});

// Self-service portal endpoint to resolve payment details
router.get('/self-service', (req: TenantRequest, res: Response) => {
    const tenantId = req.tenantId;
    // Returns the status of their current payment methods
    res.json({
        payment_methods: [
            { id: 'card_123', type: 'visa', status: 'expiring_soon' }
        ],
        action_required: true,
        update_url: `https://billing.saas.com/portal/update?tenant=${tenantId}`
    });
});

export default router;
