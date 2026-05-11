/**
 * TallyPrime Integration Bridge via XML/HTTP
 */
export class TallySyncService {
    /**
     * Generates a TDL-compliant XML payload to push a sales voucher into TallyPrime.
     */
    static generateSalesVoucherXML(invoiceId: string, amount: number, customerLedger: string): string {
        return `
            <ENVELOPE>
                <HEADER>
                    <TALLYREQUEST>Import Data</TALLYREQUEST>
                </HEADER>
                <BODY>
                    <IMPORTDATA>
                        <REQUESTDESC>
                            <REPORTNAME>Vouchers</REPORTNAME>
                            <STATICVARIABLES>
                                <SVCURRENTCOMPANY>SaaS Billing Inc</SVCURRENTCOMPANY>
                            </STATICVARIABLES>
                        </REQUESTDESC>
                        <REQUESTDATA>
                            <TALLYMESSAGE xmlns:UDF="TallyUDF">
                                <VOUCHER VCHTYPE="Sales" ACTION="Create" OBJVIEW="Accounting Voucher View">
                                    <DATE>20260408</DATE>
                                    <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
                                    <VOUCHERNUMBER>${invoiceId}</VOUCHERNUMBER>
                                    <PARTYLEDGERNAME>${customerLedger}</PARTYLEDGERNAME>
                                    <ALLLEDGERENTRIES.LIST>
                                        <LEDGERNAME>${customerLedger}</LEDGERNAME>
                                        <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
                                        <AMOUNT>-${amount}</AMOUNT>
                                    </ALLLEDGERENTRIES.LIST>
                                    <ALLLEDGERENTRIES.LIST>
                                        <LEDGERNAME>Software Revenue</LEDGERNAME>
                                        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
                                        <AMOUNT>${amount}</AMOUNT>
                                    </ALLLEDGERENTRIES.LIST>
                                </VOUCHER>
                            </TALLYMESSAGE>
                        </REQUESTDATA>
                    </IMPORTDATA>
                </BODY>
            </ENVELOPE>
        `.trim();
    }
}
