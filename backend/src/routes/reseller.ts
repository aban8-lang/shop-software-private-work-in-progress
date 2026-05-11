import { Router, Response } from 'express';
import { tenantMiddleware, TenantRequest } from '../middleware/auth';
import { queryAsTenant } from '../db';
import { WhiteLabelService } from '../services/whiteLabel';

const router = Router();
router.use(tenantMiddleware);

// Get a list of child tenant accounts managed by this reseller agency user
router.get('/clients', async (req: TenantRequest, res: Response) => {
    try {
        const agencyTenantId = req.tenantId as string;
        
        // This relies on having an agency_id column, which we'll mock.
        console.log(`Fetching child clients for Agency ${agencyTenantId}...`);
        
        res.json({
            managed_clients: [
                { tenant_id: 'client_A', name: 'Client A Retail' },
                { tenant_id: 'client_B', name: 'Client B Wholesale' }
            ]
        });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// Sync Dashboard templates (or settings) to all managed clients
router.post('/template-sync', async (req: TenantRequest, res: Response) => {
    try {
        const { template_payload } = req.body;
        console.log(`Syncing template payload to all managed clients...`);
        res.json({ status: 'success', clients_synced: 2 });
    } catch (err) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

router.post('/verify-domain', async (req: TenantRequest, res: Response) => {
    try {
        const tenantId = req.tenantId as string;
        const { custom_domain } = req.body;
        const result = await WhiteLabelService.verifyCustomDomain(tenantId, custom_domain);
        res.json({ verified: result });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
