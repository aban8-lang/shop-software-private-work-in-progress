/**
 * ASC 606 / IFRS 15 Revenue Recognition Engine
 */
export class RevenueRecognitionService {
    /**
     * Calculates the straight-line deferred revenue waterfall for an annual or prepaid subscription.
     */
    static calculateWaterfall(totalAmount: number, startDate: Date, durationMonths: number): { period: string; recognized: number; deferred: number }[] {
        const waterfall = [];
        const monthlyRecognized = totalAmount / durationMonths;
        let remainingDeferred = totalAmount;

        for (let i = 0; i < durationMonths; i++) {
            const periodDate = new Date(startDate);
            periodDate.setMonth(periodDate.getMonth() + i);
            
            remainingDeferred -= monthlyRecognized;
            
            waterfall.push({
                period: `${periodDate.getFullYear()}-${String(periodDate.getMonth() + 1).padStart(2, '0')}`,
                recognized: Number(monthlyRecognized.toFixed(2)),
                deferred: Number(Math.max(0, remainingDeferred).toFixed(2))
            });
        }
        
        return waterfall;
    }
}
