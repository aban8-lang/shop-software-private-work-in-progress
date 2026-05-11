export type WarrantyType = 'Shop' | 'Company';
export type PaymentMethod = 'Cash' | 'GPay' | 'EMI_Bajaj' | 'EMI_Other' | 'Card';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  serialNumber: string;
  imeiModel: string;
  stockInDate: string; // ISO date string
}

export interface SaleItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface PaymentDetails {
  transactionId?: string; // For GPay
  fileNo?: string; // For EMI
  downPayment?: number; // For EMI
}

export interface Sale {
  id: string;
  items: SaleItem[];
  subtotal: number;
  tax: number; // e.g., GST
  total: number;
  paymentMethod: PaymentMethod;
  paymentDetails?: PaymentDetails;
  warrantyType: WarrantyType;
  warrantyExpiry: string; // ISO date string
  saleDate: string; // ISO date string
}

export interface AppState {
  products: Product[];
  sales: Sale[];
  theme: 'light' | 'dark';
  geminiApiKey?: string;
}
