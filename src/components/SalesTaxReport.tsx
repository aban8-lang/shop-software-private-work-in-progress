import React, { useState, useMemo } from 'react';
import { useStore } from '../store/StoreContext';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/Table';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Printer } from 'lucide-react';
import { isWithinInterval, startOfDay, endOfDay } from 'date-fns';

export function SalesTaxReport() {
  const { state } = useStore();
  const getLocalDateString = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split('T')[0];
  };

  const [startDate, setStartDate] = useState(getLocalDateString);
  const [endDate, setEndDate] = useState(getLocalDateString);

  const filteredSales = useMemo(() => {
    if (!startDate || !endDate) return [];
    try {
      const [sy, sm, sd] = startDate.split('-').map(Number);
      const [ey, em, ed] = endDate.split('-').map(Number);
      const start = startOfDay(new Date(sy, sm - 1, sd));
      const end = endOfDay(new Date(ey, em - 1, ed));

      return state.sales.filter(sale => {
        const saleDate = new Date(sale.saleDate);
        return isWithinInterval(saleDate, { start, end });
      }).sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime());
    } catch (e) {
      return [];
    }
  }, [state.sales, startDate, endDate]);

  const totals = useMemo(() => {
    return filteredSales.reduce((acc, sale) => ({
      subtotal: acc.subtotal + sale.subtotal,
      tax: acc.tax + sale.tax,
      total: acc.total + sale.total
    }), { subtotal: 0, tax: 0, total: 0 });
  }, [filteredSales]);

  const printReport = () => {
    window.print();
  };

  return (
    <Card className="mt-8 print:m-0 print:border-none print:shadow-none print:bg-white print:text-black">
      <CardHeader className="print:hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <CardTitle>Sales History & Tax Export</CardTitle>
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">From Date</label>
            <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="h-9" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">To Date</label>
            <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="h-9" />
          </div>
          <Button onClick={printReport} variant="outline" className="gap-2 h-9 border-primary-200 text-primary-700 hover:bg-primary-50">
            <Printer className="h-4 w-4" /> Print Tax Report
          </Button>
        </div>
      </CardHeader>
      
      {/* Hidden header that only shows when printing the report */}
      <div className="hidden print:block mb-8 text-center border-b-2 border-slate-900 pb-4">
        <h2 className="text-3xl font-bold uppercase tracking-widest text-slate-900 mb-1">FREEZE WELL</h2>
        <p className="text-sm font-bold uppercase text-slate-700">Sales & Tax Report</p>
        <div className="flex justify-between mt-4 text-xs font-mono border-t border-slate-200 pt-2">
          <span>PERIOD: {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}</span>
          <span>GSTIN: 32AFPPA4484G1ZJ</span>
          <span>GENERATED: {new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <CardContent className="print:p-0">
        <Table>
          <TableHeader>
            <TableRow className="print:border-b-2 print:border-slate-900">
              <TableHead className="print:text-black font-bold">Date</TableHead>
              <TableHead className="print:text-black font-bold">Invoice ID</TableHead>
              <TableHead className="print:text-black font-bold">Payment Mode</TableHead>
              <TableHead className="text-right print:text-black font-bold">Subtotal</TableHead>
              <TableHead className="text-right print:text-black font-bold">GST (18%)</TableHead>
              <TableHead className="text-right print:text-black font-bold">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSales.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500 print:hidden">
                  No sales found for the selected date range.
                </TableCell>
              </TableRow>
            ) : (
              filteredSales.map(sale => (
                <TableRow key={sale.id} className="print:border-b print:border-slate-300">
                  <TableCell className="text-xs print:text-black">{new Date(sale.saleDate).toLocaleDateString()}</TableCell>
                  <TableCell className="font-mono text-xs print:text-black">{sale.id.slice(0, 8).toUpperCase()}</TableCell>
                  <TableCell className="text-xs uppercase print:text-black">{sale.paymentMethod.replace('_', ' ')}</TableCell>
                  <TableCell className="text-right print:text-black">₹{sale.subtotal.toFixed(2)}</TableCell>
                  <TableCell className="text-right print:text-black">₹{sale.tax.toFixed(2)}</TableCell>
                  <TableCell className="text-right font-medium print:text-black">₹{sale.total.toFixed(2)}</TableCell>
                </TableRow>
              ))
            )}
            {filteredSales.length > 0 && (
              <TableRow className="bg-slate-50 font-bold print:bg-transparent border-t-2 border-slate-900 print:border-t-2 print:border-black">
                <TableCell colSpan={3} className="text-right uppercase tracking-wider text-xs print:text-black">Total for Period</TableCell>
                <TableCell className="text-right print:text-black font-black">₹{totals.subtotal.toFixed(2)}</TableCell>
                <TableCell className="text-right print:text-black font-black">₹{totals.tax.toFixed(2)}</TableCell>
                <TableCell className="text-right text-primary-600 print:text-black font-black text-lg">₹{totals.total.toFixed(2)}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
