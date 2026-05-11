import { Router, Response } from 'express';
import { tenantMiddleware, TenantRequest } from '../middleware/auth';
import { UpiAutopayService } from '../services/upiAutopay';
import { BharatConnectService } from '../services/bharatConnect';

const router = Router();

// Generate UPI Intent Link for a subscription
router.post('/mandate', tenantMiddleware, (req: TenantRequest, res: Response) => {
    try {
        const tenantId = req.tenantId as string;
        const { subscription_id, amount } = req.body;

        if (!subscription_id || !amount) {
            return res.status(400).json({ error: 'Missing parameters' });
        }

        const intentLink = UpiAutopayService.generateMandateIntent(tenantId, subscription_id, amount);
        res.json({ intentUrl: intentLink });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// We use a webhook sub-router that doesn't need JWT tenantMiddleware since NPCI won't send it.
const webhookRouter = Router();

// BBPS 8-cycle settlement Webhook
webhookRouter.post('/bbps-webhook', (req, res) => {
    // Needs signature validation in production
    const payload = req.body;
    try {
        BharatConnectService.processSettlementCycle(payload);
        res.status(200).send('Webhook Processed');
    } catch (err) {
        res.status(500).send('Webhook Error');
    }
});

router.use('/webhooks', webhookRouter);

export default router;
