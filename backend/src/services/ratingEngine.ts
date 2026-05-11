interface PricingTier {
    base_fee: number;
    per_unit_overage: number;
    free_units: number;
}

export class RatingEngine {
    /**
     * Calculates the billing amount based on base fee + overage units calculation.
     * @param tier PricingTier Configuration
     * @param totalUnitsConsumed Total usage in the billing period
     * @returns Total amount due
     */
    static calculateTotal(tier: PricingTier, totalUnitsConsumed: number): number {
        // Ensure values are numbers in case passed as strings from DB
        const baseFee = Number(tier.base_fee);
        const overageFee = Number(tier.per_unit_overage);
        const freeUnits = Number(tier.free_units);
        
        const overageUnits = Math.max(0, totalUnitsConsumed - freeUnits);
        return baseFee + (overageUnits * overageFee);
    }
    
    /**
     * Preview calculation for next N units.
     */
    static previewAdditionalCost(tier: PricingTier, currentTotalUsage: number, proposedUnits: number): number {
        const currentCost = this.calculateTotal(tier, currentTotalUsage);
        const newCost = this.calculateTotal(tier, currentTotalUsage + proposedUnits);
        return newCost - currentCost;
    }
}
