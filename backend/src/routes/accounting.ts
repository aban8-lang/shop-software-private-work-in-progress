import { Router, Response } from 'express';
import { tenantMiddleware, TenantRequest } from '../middleware/auth';
import { RevenueRecognitionService } from '../services/revenueRecognition';
import { TallySyncService } from '../services/tallySync';

const router = Router();
router.use(tenantMiddleware);

// Generate an ASC 606 Waterfall report for a given subscription
router.get('/waterfall', (req: TenantRequest, res: Response) => {
    try {
        const { amount, months, start_date } = req.query;
        if (!amount || !months || !start_date) {
             return res.status(400).json({ error: 'Missing parameters' });
        }
        
        const waterfall = RevenueRecognitionService.calculateWaterfall(
            Number(amount), 
            new Date(start_date as string), 
            Number(months)
        );
        res.json({ waterfall });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Trigger a push to Tally via Local Agent
router.post('/tally-sync', (req: TenantRequest, res: Response) => {
    try {
        const { invoice_id, amount, customer_ledger } = req.body;
        const xmlPayload = TallySyncService.generateSalesVoucherXML(invoice_id, Number(amount), customer_ledger);
        // Normally sent via HTTP to the local Tally port (e.g. localhost:9000)
        res.json({ status: 'queued', payload: xmlPayload });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

export default router;
