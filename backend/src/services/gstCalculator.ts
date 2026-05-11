interface IndianTaxParams {
    baseAmount: number;
    supplierStateCode: string;
    buyerStateCode: string;
    productCategory: 'ELECTRONICS' | 'SOFTWARE' | 'SERVICES';
}

interface TaxResult {
    cgstAmount: number;
    sgstAmount: number;
    igstAmount: number;
    totalTax: number;
    totalAmount: number;
    hsnSacCode: string;
}

export class GSTCalculator {
    /**
     * Calculates tax amounts correctly shifting to IGST for inter-state and CGST/SGST for intra-state.
     */
    static calculateTax(params: IndianTaxParams): TaxResult {
        // Mock Tax Rate map per product category
        const taxRateMap = {
            'ELECTRONICS': 18,
            'SOFTWARE': 18,
            'SERVICES': 18
        };
        const hsnMap = {
            'ELECTRONICS': '8543',
            'SOFTWARE': '9973',
            'SERVICES': '9983'
        };

        const taxRatePercent = taxRateMap[params.productCategory] || 18;
        const totalTax = (params.baseAmount * taxRatePercent) / 100;
        
        let cgstAmount = 0;
        let sgstAmount = 0;
        let igstAmount = 0;

        // Determine if supply is Intra-State or Inter-State
        if (params.supplierStateCode === params.buyerStateCode) {
            cgstAmount = totalTax / 2;
            sgstAmount = totalTax / 2;
        } else {
            igstAmount = totalTax;
        }

        return {
            cgstAmount,
            sgstAmount,
            igstAmount,
            totalTax,
            totalAmount: params.baseAmount + totalTax,
            hsnSacCode: hsnMap[params.productCategory] || '9999'
        };
    }
}
