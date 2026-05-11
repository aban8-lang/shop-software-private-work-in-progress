-- 002_billing_schema.sql: Hybrid Billing and Metering Models

CREATE TABLE pricing_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    base_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    per_unit_overage DECIMAL(10, 4) NOT NULL DEFAULT 0.0000,
    free_units INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    pricing_tier_id UUID NOT NULL REFERENCES pricing_tiers(id),
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    current_period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    current_period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usage_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    idempotency_key VARCHAR(255) NOT NULL,
    units INT NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, idempotency_key) -- Prevents duplicate ingestion per tenant
);

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    subscription_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    amount_due DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    billing_period_start TIMESTAMP WITH TIME ZONE,
    billing_period_end TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Create Policies mapping to current_tenant_id
CREATE POLICY pt_isolation ON pricing_tiers AS RESTRICTIVE FOR ALL TO app_user USING (tenant_id::text = current_setting('app.current_tenant_id', true));
CREATE POLICY sub_isolation ON subscriptions AS RESTRICTIVE FOR ALL TO app_user USING (tenant_id::text = current_setting('app.current_tenant_id', true));
CREATE POLICY ue_isolation ON usage_events AS RESTRICTIVE FOR ALL TO app_user USING (tenant_id::text = current_setting('app.current_tenant_id', true));
CREATE POLICY inv_isolation ON invoices AS RESTRICTIVE FOR ALL TO app_user USING (tenant_id::text = current_setting('app.current_tenant_id', true));
