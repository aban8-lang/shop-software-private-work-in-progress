import { useStore } from '../store/StoreContext';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Trash2, Download } from 'lucide-react';

export function Settings() {
  const { state, dispatch } = useStore();

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "shop_backup.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to permanently delete all inventory and sales data?')) {
      localStorage.removeItem('shop_management_state');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Settings</h2>
        <p className="mt-2 text-slate-500">Manage application data and preferences.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex-1">
              <h4 className="font-semibold text-primary-600 dark:text-primary-500">Google Gemini API Key</h4>
              <p className="text-sm text-slate-500">Provide your API key to enable AI Auto Stock Import via photos.</p>
            </div>
            <div className="flex-1 w-full sm:max-w-xs">
              <input
                type="password"
                className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-slate-700 dark:bg-dark-surface"
                placeholder="AIzaSy..."
                value={state.geminiApiKey || ''}
                onChange={(e) => dispatch({ type: 'SET_API_KEY', payload: e.target.value })}
              />
            </div>
          </div>

          <div className="h-px bg-slate-200 dark:bg-slate-800" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold">Export Backup</h4>
              <p className="text-sm text-slate-500">Download all your products and sales data as JSON.</p>
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
          </div>

          <div className="h-px bg-slate-200 dark:bg-slate-800" />

          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-red-600 dark:text-red-500">Danger Zone</h4>
              <p className="text-sm text-slate-500">Wipe all local storage data. Cannot be undone.</p>
            </div>
            <Button variant="destructive" onClick={handleClearData}>
              <Trash2 className="mr-2 h-4 w-4" /> Reset App
            </Button>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
