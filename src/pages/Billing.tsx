import { useState, useMemo } from 'react';
import { useStore } from '../store/StoreContext';
import { Product, Sale, PaymentMethod, WarrantyType } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Invoice } from '../components/Invoice';
import { PackageSearch, Printer } from 'lucide-react';
import { addMonths, addYears } from 'date-fns';

export function Billing() {
  const { state, dispatch } = useStore();
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  
  // Warranty
  const [warrantyType, setWarrantyType] = useState<WarrantyType>('Company');
  const [shopWarrantyMonths, setShopWarrantyMonths] = useState<number>(6);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [transactionId, setTransactionId] = useState('');
  const [fileNo, setFileNo] = useState('');
  const [downPayment, setDownPayment] = useState<number>(0);

  // Completed sale for invoice print
  const [completedSale, setCompletedSale] = useState<{sale: Sale, product: Product} | null>(null);

  const availableProducts = useMemo(() => state.products.filter(p => p.stock > 0), [state.products]);
  const selectedProduct = useMemo(() => availableProducts.find(p => p.id === selectedProductId), [availableProducts, selectedProductId]);

  const taxRate = 0.18; // 18% GST built-in for simplicity, calculating backward
  
  const handleSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    // Calculate backward tax (Total = Price, Subtotal = Price / 1.18)
    const grossPrice = selectedProduct.price;
    const subtotal = grossPrice / (1 + taxRate);
    const tax = grossPrice - subtotal;

    // Warranty expiry calculation
    const now = new Date();
    const expiry = warrantyType === 'Shop' 
      ? addMonths(now, shopWarrantyMonths)
      : addYears(now, 1); // standard 1 yr company warranty

    const newSale: Sale = {
      id: crypto.randomUUID(),
      items: [{ productId: selectedProduct.id, quantity: 1, price: grossPrice }],
      subtotal,
      tax,
      total: grossPrice,
      paymentMethod,
      warrantyType,
      warrantyExpiry: expiry.toISOString(),
      saleDate: now.toISOString(),
      ...(paymentMethod === 'GPay' && { paymentDetails: { transactionId } }),
      ...((paymentMethod === 'EMI_Bajaj' || paymentMethod === 'EMI_Other') && { paymentDetails: { fileNo, downPayment } })
    };

    dispatch({ type: 'ADD_SALE', payload: newSale });
    setCompletedSale({ sale: newSale, product: selectedProduct });
    
    // Reset form
    setSelectedProductId('');
    setTransactionId('');
    setFileNo('');
    setDownPayment(0);
  };

  const printInvoice = () => {
    window.print();
  };

  return (
    <>
      {completedSale && (
        <Invoice 
          sale={completedSale.sale} 
          productName={completedSale.product.name}
          serialNumber={completedSale.product.serialNumber}
        />
      )}
      
      <div className="space-y-6 print:hidden">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 uppercase">FREEZE WELL - Billing Terminal</h2>
          <p className="mt-2 text-slate-600 dark:text-slate-400 font-medium">GSTIN: <span className="font-bold">32AFPPA4484G1ZJ</span> <span className="mx-2">•</span> PH: 0484-2444213, 9846067550</p>
          <div className="mt-3 text-xs font-bold text-red-600 border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-900/20 px-3 py-1.5 rounded-md inline-block tracking-wider uppercase">
            Discount Sale <span className="mx-2">•</span> Factory Outlet <span className="mx-2">•</span> 10% to 50% Off
          </div>
        </div>

        {completedSale && (
          <div className="bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/50 dark:text-emerald-400 p-4 rounded-lg flex items-center justify-between animate-in fade-in slide-in-from-top-4">
            <div>
              <p className="font-semibold">Sale Completed Successfully!</p>
              <p className="text-sm opacity-90">Invoice #{completedSale.sale.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div className="flex gap-2">
              <Button onClick={printInvoice} variant="outline" className="bg-white border-emerald-200 hover:bg-emerald-50 text-emerald-700">
                <Printer className="mr-2 h-4 w-4" /> Print Invoice
              </Button>
              <Button onClick={() => setCompletedSale(null)} variant="default" className="bg-emerald-600 hover:bg-emerald-700">New Sale</Button>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Left Column: Product Selection Context */}
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <PackageSearch className="mr-2 h-5 w-5 text-primary-500" />
                  Select Appliance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="mb-4"
                >
                  <option value="" disabled>Search or select product in stock...</option>
                  {availableProducts.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} (SN: {p.serialNumber}) - ₹{p.price.toLocaleString()}
                    </option>
                  ))}
                </Select>

                {selectedProduct && (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <h4 className="font-semibold text-lg">{selectedProduct.name}</h4>
                    <div className="mt-2 grid grid-cols-2 gap-y-2 text-sm text-slate-600 dark:text-slate-400">
                      <div><span className="font-medium text-slate-900 dark:text-slate-200">Category:</span> {selectedProduct.category}</div>
                      <div><span className="font-medium text-slate-900 dark:text-slate-200">Stock:</span> {selectedProduct.stock} left</div>
                      <div><span className="font-medium text-slate-900 dark:text-slate-200">Serial No:</span> {selectedProduct.serialNumber}</div>
                      <div><span className="font-medium text-slate-900 dark:text-slate-200">Model/IMEI:</span> {selectedProduct.imeiModel}</div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Warranty & Payment Details */}
            <form id="billing-form" onSubmit={handleSale} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Warranty & Payment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Warranty Rules */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Warranty Logic</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Warranty Type</label>
                        <Select value={warrantyType} onChange={(e) => setWarrantyType(e.target.value as WarrantyType)}>
                          <option value="Company">Company / Brand Warranty</option>
                          <option value="Shop">Shop Warranty (Managed internally)</option>
                        </Select>
                      </div>
                      {warrantyType === 'Shop' && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Duration (Months)</label>
                          <Input 
                            type="number" min="1" max="60" 
                            value={shopWarrantyMonths} 
                            onChange={(e) => setShopWarrantyMonths(Number(e.target.value))} 
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="h-px bg-slate-200 dark:bg-slate-800" />

                  {/* Payment Channel */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">Payment Channel</h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Method</label>
                        <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                          <option value="Cash">Cash</option>
                          <option value="GPay">GPay / UPI</option>
                          <option value="EMI_Bajaj">Consumer Finance - Bajaj Finserv</option>
                          <option value="EMI_Other">Consumer Finance - Other</option>
                          <option value="Card">Credit/Debit Card</option>
                        </Select>
                      </div>

                      {paymentMethod === 'GPay' && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium">UPI Transaction ID</label>
                          <Input required placeholder="Tnx ID..." value={transactionId} onChange={e => setTransactionId(e.target.value)} />
                        </div>
                      )}

                      {(paymentMethod === 'EMI_Bajaj' || paymentMethod === 'EMI_Other') && (
                        <div className="space-y-2 sm:col-span-2 grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Finance File Number</label>
                            <Input required placeholder="File No..." value={fileNo} onChange={e => setFileNo(e.target.value)} />
                          </div>
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Down Payment Received (₹)</label>
                            <Input required type="number" min="0" value={downPayment || ''} onChange={e => setDownPayment(Number(e.target.value))} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </CardContent>
              </Card>
            </form>
          </div>

          {/* Right Column: Order Summary */}
          <div>
            <Card className="sticky top-8 border-primary-100 bg-primary-50/50 dark:border-primary-900/50 dark:bg-primary-900/10 shadow-lg shadow-primary-500/5">
              <CardHeader className="pb-4">
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedProduct ? (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600 dark:text-slate-400">Total MSRP</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">₹{selectedProduct.price.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600 dark:text-slate-400">GST (18% inclusive)</span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">Included</span>
                    </div>
                    <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />
                    <div className="flex justify-between items-end">
                      <span className="text-base font-semibold">Net Payable</span>
                      <span className="text-3xl font-bold text-primary-600 dark:text-primary-500">
                        ₹{selectedProduct.price.toLocaleString()}
                      </span>
                    </div>

                    <Button 
                      form="billing-form" 
                      type="submit" 
                      className="w-full mt-6 h-12 text-lg font-semibold shadow-md"
                      disabled={!!completedSale}
                    >
                      Complete Sale
                    </Button>
                  </>
                ) : (
                  <div className="py-8 text-center text-slate-500">
                    <p>Select a product to view order summary.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
