import { useMemo } from 'react';
import { useStore } from '../store/StoreContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { IndianRupee, CreditCard, AlertTriangle, TrendingUp } from 'lucide-react';
import { isToday, isBefore, addDays } from 'date-fns';
import { SalesTaxReport } from '../components/SalesTaxReport';
import { DashboardInsights } from '../components/DashboardInsights';
import { TrustBadge } from '../components/TrustBadge';
import { BiometricsPrompt } from '../components/BiometricsPrompt';

export function Dashboard() {
  const { state } = useStore();

  const todaySales = useMemo(() => {
    return state.sales.filter(s => isToday(new Date(s.saleDate)));
  }, [state.sales]);

  const todayRevenue = todaySales.reduce((acc, sale) => acc + sale.total, 0);
  
  const paymentBreakdown = useMemo(() => {
    const breakdown = { Cash: 0, GPay: 0, EMI_Bajaj: 0, EMI_Other: 0, Card: 0 };
    todaySales.forEach(sale => {
      breakdown[sale.paymentMethod] += sale.total;
    });
    return breakdown;
  }, [todaySales]);

  // Warranty Alerts (Items dying within 30 days)
  const warrantyAlerts = useMemo(() => {
    const threshold = addDays(new Date(), 30);
    return state.sales.filter(s => isBefore(new Date(s.warrantyExpiry), threshold));
  }, [state.sales]);

  return (
    <>
      <div className="space-y-6 print:hidden">
        <div>
          <div className="flex justify-between items-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">SaaS Fintech Dashboard</h2>
            <TrustBadge />
          </div>
          <p className="mt-2 text-slate-500">Overview of today's sales and warranty alerts.</p>
        </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{todayRevenue.toLocaleString()}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Total sales today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaySales.length}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Invoices generated today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Payment Mode</CardTitle>
            <TrendingUp className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Object.entries(paymentBreakdown).sort(([,a], [,b]) => b - a)[0]?.[0].replace('_', ' ') || 'N/A'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warranty Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-500">{warrantyAlerts.length}</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Expiring in next 30 days</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily Payment Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(paymentBreakdown).map(([method, amount]) => {
                const percentage = todayRevenue > 0 ? (amount / todayRevenue) * 100 : 0;
                return (
                  <div key={method} className="flex items-center">
                    <div className="w-1/3 text-sm font-medium uppercase text-slate-600 dark:text-slate-400">
                      {method.replace('_', ' ')}
                    </div>
                    <div className="w-1/3 mx-4 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                      <div 
                        className="h-2 rounded-full bg-primary-500 transition-all" 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="w-1/3 text-right text-sm font-medium">
                      ₹{amount.toLocaleString()}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Warranty Expiry Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            {warrantyAlerts.length === 0 ? (
              <p className="text-sm text-slate-500">No warranties expiring soon.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Expiry Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {warrantyAlerts.slice(0, 5).map(sale => (
                    <TableRow key={sale.id}>
                      <TableCell className="font-medium text-xs">{sale.id.slice(0, 8).toUpperCase()}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{sale.warrantyType}</Badge>
                      </TableCell>
                      <TableCell className="text-right text-xs text-amber-600 dark:text-amber-500 font-medium">
                        {new Date(sale.warrantyExpiry).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
      </div>

      <SalesTaxReport />
      <div className="mt-8 space-y-8">
        <DashboardInsights />
        <BiometricsPrompt onAuthenticated={() => alert('Biometric Authentication Successful!')} />
      </div>
    </>
  );
}
