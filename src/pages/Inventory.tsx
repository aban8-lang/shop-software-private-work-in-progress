import React, { useState } from 'react';
import Papa from 'papaparse';
import { useStore } from '../store/StoreContext';
import { Product } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/Table';
import { Badge } from '../components/ui/Badge';
import { Plus, UploadCloud, Loader2, FileSpreadsheet, Download } from 'lucide-react';
import { extractProductsFromImage } from '../lib/gemini';

export function Inventory() {
  const { state, dispatch } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [isAIImport, setIsAIImport] = useState(false);
  const [isCSVImport, setIsCSVImport] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '', category: '', price: 0, cost: 0, stock: 0, serialNumber: '', imeiModel: ''
  });

  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.serialNumber || !formData.imeiModel) return;

    const newProduct: Product = {
      id: crypto.randomUUID(),
      name: formData.name!,
      category: formData.category || 'General',
      price: Number(formData.price) || 0,
      cost: Number(formData.cost) || 0,
      stock: Number(formData.stock) || 0,
      serialNumber: formData.serialNumber!,
      imeiModel: formData.imeiModel!,
      stockInDate: new Date().toISOString(),
    };

    dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
    setIsAdding(false);
    setFormData({ name: '', category: '', price: 0, cost: 0, stock: 0, serialNumber: '', imeiModel: '' });
  };

  const downloadCSVTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,Name,Category,SerialNumber,IMEI_Model,CostPrice,SellingPrice,Stock\n" +
      "Samsung Refrigerator 253L,Refrigerator,SN-1234,RT28A3453,20000,25000,5\n" +
      "LG Washing Machine 8kg,Washing Machine,SN-5678,FHD8000,30000,35000,2";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inventory_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: function(results: any) {
        const rows = results.data as any[];
        let count = 0;
        rows.forEach(row => {
          if (row.Name) {
            const newProduct: Product = {
              id: crypto.randomUUID(),
              name: row.Name,
              category: row.Category || 'General',
              serialNumber: row.SerialNumber || `SN-CSV-${Math.floor(Math.random() * 1000)}`,
              imeiModel: row.IMEI_Model || 'UNKNOWN',
              cost: Number(row.CostPrice) || 0,
              price: Number(row.SellingPrice) || 0,
              stock: Number(row.Stock) || 1,
              stockInDate: new Date().toISOString(),
            };
            dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
            count++;
          }
        });
        alert(`Successfully imported ${count} products via CSV!`);
        setIsCSVImport(false);
      },
      error: function(error: any) {
        alert("Error parsing CSV: " + error.message);
      }
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!state.geminiApiKey) {
      alert("Please set your Gemini API Key in Settings first.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Str = event.target?.result as string;
      try {
        const extractedItems = await extractProductsFromImage(base64Str, file.type, state.geminiApiKey!);
        if (extractedItems && extractedItems.length > 0) {
            extractedItems.forEach((item: any) => {
                const newProduct: Product = {
                    id: crypto.randomUUID(),
                    name: item.name || 'Unknown',
                    category: item.category || 'General',
                    price: Number(item.price) || 0,
                    cost: Number(item.cost) || 0,
                    stock: Number(item.stock) || 1,
                    serialNumber: item.serialNumber || `SN-AI-${Math.floor(Math.random() * 1000)}`,
                    imeiModel: item.imeiModel || 'UNKNOWN',
                    stockInDate: new Date().toISOString(),
                };
                dispatch({ type: 'ADD_PRODUCT', payload: newProduct });
            });
            alert(`Successfully imported ${extractedItems.length} products!`);
        } else {
            alert("No products were found in the uploaded image.");
        }
      } catch (error) {
        alert("Failed to analyze image: " + String(error));
      } finally {
        setIsUploading(false);
        setIsAIImport(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-col sm:flex-row gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Inventory</h2>
          <p className="mt-2 text-slate-500 max-w-2xl text-sm md:text-base">Manage stock, serial numbers, models, and track your appliances.</p>
        </div>
        <div className="flex gap-2 self-start sm:self-auto shrink-0 flex-wrap">
          <Button variant="outline" onClick={() => { setIsAIImport(false); setIsCSVImport(!isCSVImport); }} className="flex items-center whitespace-nowrap">
            <FileSpreadsheet className="mr-2 h-4 w-4" /> CSV Import
          </Button>
          <Button variant="outline" onClick={() => { setIsCSVImport(false); setIsAIImport(!isAIImport); }} className="flex items-center whitespace-nowrap">
            <UploadCloud className="mr-2 h-4 w-4" /> AI Import
          </Button>
          <Button onClick={() => setIsAdding(!isAdding)} className="whitespace-nowrap">
            <Plus className="mr-2 h-4 w-4" /> Add Stock
          </Button>
        </div>
      </div>

      {isCSVImport && (
        <Card className="animate-in fade-in border-blue-500 shadow-blue-500/20 shadow-lg">
          <CardHeader>
            <CardTitle className="text-blue-600 dark:text-blue-500">CSV Bulk Import</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-12 text-center">
              <FileSpreadsheet className="w-12 h-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Upload CSV Stock List</h3>
              <p className="text-sm text-slate-500 max-w-md mb-6">
                Upload a `.csv` file with your inventory. Make sure it matches the template format exactly for seamless importing.
              </p>
              <div className="flex gap-4">
                <Button variant="outline" onClick={downloadCSVTemplate}>
                  <Download className="w-4 h-4 mr-2" /> Download Template
                </Button>
                <label className="cursor-pointer">
                    <span className="inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-8 text-sm font-medium text-white shadow transition-colors hover:bg-blue-700">
                        Upload CSV
                    </span>
                    <input type="file" className="hidden" accept=".csv" onChange={handleCSVUpload} />
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {isAIImport && (
        <Card className="animate-in fade-in border-primary-500 shadow-primary-500/20 shadow-lg">
          <CardHeader>
            <CardTitle className="text-primary-600 dark:text-primary-500">AI Stock Importer</CardTitle>
          </CardHeader>
          <CardContent>
            {!state.geminiApiKey ? (
                <div className="p-4 bg-amber-50 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200 rounded-md">
                    To use AI Auto Import, please configure your Google Gemini API Key in the Settings page.
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-12 text-center">
                    {isUploading ? (
                        <div className="flex flex-col items-center text-primary-600">
                            <Loader2 className="w-12 h-12 mb-4 animate-spin" />
                            <p className="font-medium text-lg">AI is analyzing the document...</p>
                            <p className="text-sm opacity-80 mt-1">This may take a few seconds.</p>
                        </div>
                    ) : (
                        <>
                            <UploadCloud className="w-12 h-12 text-slate-400 mb-4" />
                            <h3 className="text-lg font-semibold mb-2">Upload Invoice or Stock List Photo</h3>
                            <p className="text-sm text-slate-500 max-w-sm mb-6">
                                Upload an image containing your product list. Our AI will automatically extract product names, serial numbers, pricing, and quantities.
                            </p>
                            <label className="cursor-pointer">
                                <span className="inline-flex h-10 items-center justify-center rounded-md bg-primary-600 px-8 text-sm font-medium text-white shadow transition-colors hover:bg-primary-700">
                                    Browse Photo
                                </span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                            </label>
                        </>
                    )}
                </div>
            )}
          </CardContent>
        </Card>
      )}

      {isAdding && (
        <Card className="animate-in fade-in slide-in-from-top-4">
          <CardHeader>
            <CardTitle>Add New Stock Item</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddStock} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Product Name</label>
                <Input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. LG Washing Machine 8kg" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Input value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} placeholder="e.g. Washing Machine" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Serial Number</label>
                <Input required value={formData.serialNumber} onChange={e => setFormData({ ...formData, serialNumber: e.target.value })} placeholder="SN-XXXX-XXXX" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">IMEI / Model Number</label>
                <Input required value={formData.imeiModel} onChange={e => setFormData({ ...formData, imeiModel: e.target.value })} placeholder="Model/IMEI" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Cost Price (₹)</label>
                <Input type="number" min="0" value={formData.cost || ''} onChange={e => setFormData({ ...formData, cost: Number(e.target.value) })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Selling Price (₹)</label>
                <Input type="number" min="0" required value={formData.price || ''} onChange={e => setFormData({ ...formData, price: Number(e.target.value) })} />
              </div>
              <div className="space-y-2 sm:col-span-2 md:col-span-1">
                <label className="text-sm font-medium">Initial Stock Quantity</label>
                <Input type="number" min="1" required value={formData.stock || ''} onChange={e => setFormData({ ...formData, stock: Number(e.target.value) })} />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 mt-2">
                <Button type="button" variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
                <Button type="submit">Save Product</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Serial / Model</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Stock</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {state.products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24 text-slate-500">
                    No products found. Click "Add Stock" or "AI Auto Import" to begin.
                  </TableCell>
                </TableRow>
              ) : (
                state.products.map(product => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{product.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-xs text-slate-500">SN: {product.serialNumber}</span>
                        <span className="text-xs text-slate-500">Mod: {product.imeiModel}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">₹{product.price.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={product.stock > 0 ? 'default' : 'destructive'}>
                        {product.stock} in stock
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
