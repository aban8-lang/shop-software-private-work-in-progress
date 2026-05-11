-- 001_init_rls.sql: Multi-Tenant Architecture Foundation using RLS

-- 1. Create App User who will be connecting to the DB
CREATE ROLE app_user WITH NOLOGIN;

-- 2. Create the tenants table
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create the users table (linked to tenants)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, email)
);

-- 4. Enable Row Level Security
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 5. Force RLS for table owners too (optional but recommended for complete isolation)
ALTER TABLE tenants FORCE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;

-- 6. Create Policies

-- Admin can see their own tenant record setting `request.jwt.claim.tenant_id`
CREATE POLICY tenant_isolation_policy ON tenants
    AS RESTRICTIVE
    FOR ALL
    TO app_user
    USING (id::text = current_setting('app.current_tenant_id', true));

CREATE POLICY users_tenant_isolation_policy ON users
    AS RESTRICTIVE
    FOR ALL
    TO app_user
    USING (tenant_id::text = current_setting('app.current_tenant_id', true));

-- Note: When the Node backend executes a query on behalf of a tenant, 
-- it must execute: `SET LOCAL app.current_tenant_id = 'tenant-uuid';` beforehand within the transaction.
