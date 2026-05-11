export class PaymentRetryEngine {
    /**
     * Intelligent retry scheduling based on failure reason.
     */
    static scheduleRetry(transactionId: string, failureReason: string): Date {
        const retryDate = new Date();
        
        if (failureReason === 'INSUFFICIENT_FUNDS') {
            // Wait until typically 1st or 15th of month
            retryDate.setDate(retryDate.getDate() + 3);
        } else if (failureReason === 'DO_NOT_HONOR') {
            // High risk, retry next day only
            retryDate.setDate(retryDate.getDate() + 1);
        } else {
            // Generic timeout
            retryDate.setHours(retryDate.getHours() + 12);
        }
        
        console.log(`Scheduled retry for TXN ${transactionId} at ${retryDate.toISOString()}`);
        return retryDate;
    }
}
