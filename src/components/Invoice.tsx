import React from 'react';
import { Sale } from '../types';

interface InvoiceProps {
  sale: Sale;
  productName: string;
  serialNumber: string;
}

export function Invoice({ sale, productName, serialNumber }: InvoiceProps) {
  return (
    <div className="hidden print:block p-8 bg-white text-black font-sans max-w-4xl mx-auto">
      <div className="text-center border-b-2 border-slate-900 pb-6 mb-6">
        <h2 className="text-4xl font-extrabold uppercase tracking-widest text-slate-900 mb-1">FREEZE WELL</h2>
        <p className="text-sm font-bold uppercase tracking-widest text-slate-800">
          Refrigeration & Air Conditioning <span className="mx-2">|</span> Sales & Service
        </p>
        <p className="text-xs mt-2 font-medium text-slate-700">
          CHENDAMANGALAM Jn, N.PARAVUR <span className="mx-2">•</span> Email: freezewell2020@gmail.com
        </p>
        <p className="text-xs font-medium text-slate-700">
          PH: 0484-2444213, 9846067550, 8848364955 <span className="mx-2">•</span> GSTIN: <span className="font-bold">32AFPPA4484G1ZJ</span>
        </p>
        <div className="mt-3 inline-block bg-slate-100 px-4 py-1 rounded text-xs font-semibold text-slate-700">
          WE PROVIDE REPAIR & SERVICES - WASHING MACHINE, MICRO OVEN, AC, REFRIGERATOR etc...
        </div>
        <div className="mt-4 block">
          <span className="inline-block border-2 border-red-600 px-4 py-1 text-sm font-bold text-red-600 tracking-wider transform -rotate-1 rounded-sm">
            DISCOUNT SALE <span className="mx-2">•</span> FACTORY OUTLET <span className="mx-2">•</span> 10% TO 50% OFF
          </span>
        </div>
      </div>

      <div className="flex justify-between items-end mb-8 border-b-2 border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter uppercase mb-2">Tax Invoice</h1>
          <p className="text-xs font-bold text-slate-500 uppercase mb-1">Billed To</p>
          <p className="font-semibold text-lg text-slate-900">Walk-in Customer</p>
        </div>
        <div className="flex gap-8 text-right">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Original for</p>
            <p className="font-semibold text-sm text-slate-900">Recipient</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Invoice Date</p>
            <p className="font-semibold text-sm text-slate-900">{new Date(sale.saleDate).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Invoice No.</p>
            <p className="font-semibold text-sm text-slate-900">{sale.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
      </div>

      <table className="w-full mb-8 text-left border-collapse">
        <thead>
          <tr className="border-b-2 border-slate-900">
            <th className="py-3 font-bold">Item Description</th>
            <th className="py-3 text-right font-bold">Qty</th>
            <th className="py-3 text-right font-bold">Rate</th>
            <th className="py-3 text-right font-bold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, idx) => (
            <tr key={idx} className="border-b border-slate-200">
              <td className="py-4">
                <p className="font-semibold">{productName}</p>
                <p className="text-xs text-slate-500 mt-1">Serial No: {serialNumber}</p>
                <div className="mt-2 inline-flex items-center rounded-sm bg-slate-100 px-2 py-1 text-xs text-slate-700">
                  {sale.warrantyType} Warranty: Valid till {new Date(sale.warrantyExpiry).toLocaleDateString()}
                </div>
              </td>
              <td className="py-4 text-right align-top">1</td>
              <td className="py-4 text-right align-top">₹{item.price.toLocaleString()}</td>
              <td className="py-4 text-right align-top">₹{item.price.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end mb-8">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-medium">₹{sale.subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">GST (18%)</span>
            <span className="font-medium">₹{sale.tax.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-xl font-bold border-t-2 border-slate-900 pt-3">
            <span>Total</span>
            <span>₹{sale.total.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="border border-slate-200 rounded-md p-4 bg-slate-50">
        <h3 className="font-bold mb-2">Payment Details</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-slate-500 block">Method</span>
            <span className="font-medium uppercase">{sale.paymentMethod.replace('_', ' ')}</span>
          </div>
          {sale.paymentDetails?.transactionId && (
            <div>
              <span className="text-slate-500 block">Transaction ID</span>
              <span className="font-medium">{sale.paymentDetails.transactionId}</span>
            </div>
          )}
          {sale.paymentDetails?.fileNo && (
            <div>
              <span className="text-slate-500 block">Finance File No</span>
              <span className="font-medium">{sale.paymentDetails.fileNo}</span>
            </div>
          )}
          {sale.paymentDetails?.downPayment !== undefined && (
            <div>
              <span className="text-slate-500 block">Down Payment</span>
              <span className="font-medium">₹{sale.paymentDetails.downPayment.toLocaleString()}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-16 pt-8 border-t border-slate-200 flex justify-between text-sm text-slate-500">
        <p>Thank you for shopping with us!</p>
        <p className="font-medium text-slate-800">Authorized Signatory</p>
      </div>
    </div>
  );
}
