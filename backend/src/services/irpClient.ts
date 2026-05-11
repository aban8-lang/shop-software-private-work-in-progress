/**
 * Mock Client for the Indian Invoice Registration Portal (IRP)
 */
export class IRPClient {
    /**
     * Generates an Invoice Reference Number (IRN) and signed QR code.
     * In a live environment, this would sign the payload and make an HTTP POST to the NIC / ClearTax API.
     */
    static async generateIRN(invoiceDetails: any): Promise<{ irn: string; qrCode: string }> {
        // Simulate Network Latency
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const timestamp = Date.now().toString();
        const mockHash = require('crypto').createHash('sha256').update(JSON.stringify(invoiceDetails) + timestamp).digest('hex');
        
        return {
            irn: mockHash,
            qrCode: `SIGNED_QR_MOCK_${mockHash.substring(0, 15)}`
        };
    }

    /**
     * Generates an E-Way bill
     */
    static async generateEWayBill(irn: string, distanceKm: number): Promise<{ ewayBillNumber: string; validUntil: Date }> {
        // Simulate Network Latency
        await new Promise(resolve => setTimeout(resolve, 200));

        const ewayBillNumber = Math.floor(100000000000 + Math.random() * 900000000000).toString();
        
        // 1 day validity per 200km (example rule calculation)
        const validityDays = Math.max(1, Math.ceil(distanceKm / 200));
        const validUntil = new Date();
        validUntil.setDate(validUntil.getDate() + validityDays);

        return {
            ewayBillNumber,
            validUntil
        };
    }
}
