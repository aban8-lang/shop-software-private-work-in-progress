-- 003_gst_schema.sql: India GST & E-Invoicing Data Structures

-- Extend invoices table to support GST and IRN
ALTER TABLE invoices
ADD COLUMN base_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
ADD COLUMN cgst_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
ADD COLUMN sgst_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
ADD COLUMN igst_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
ADD COLUMN place_of_supply VARCHAR(100),
ADD COLUMN irn VARCHAR(64) UNIQUE,
ADD COLUMN signed_qr_code TEXT,
ADD COLUMN hsn_sac_code VARCHAR(20);

-- Create eway_bills table
CREATE TABLE eway_bills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    eway_bill_number VARCHAR(12) UNIQUE NOT NULL,
    valid_until TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS for eway_bills
ALTER TABLE eway_bills ENABLE ROW LEVEL SECURITY;
CREATE POLICY ewb_isolation ON eway_bills AS RESTRICTIVE FOR ALL TO app_user USING (tenant_id::text = current_setting('app.current_tenant_id', true));
