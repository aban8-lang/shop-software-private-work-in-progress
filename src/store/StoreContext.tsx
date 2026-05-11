import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AppState, Product, Sale } from '../types';

type Action =
  | { type: 'ADD_PRODUCT'; payload: Product }
  | { type: 'UPDATE_PRODUCT'; payload: Product }
  | { type: 'ADD_SALE'; payload: Sale }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SET_API_KEY'; payload: string }
  | { type: 'SET_STATE'; payload: AppState };

const initialState: AppState = {
  products: [],
  sales: [],
  theme: 'light',
};

const StoreContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => null,
});

const storeReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_PRODUCT':
      return { ...state, products: [...state.products, action.payload] };
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(p => p.id === action.payload.id ? action.payload : p),
      };
    case 'ADD_SALE':
      // Also deduct stock
      const updatedProducts = state.products.map(p => {
        const soldItem = action.payload.items.find(i => i.productId === p.id);
        if (soldItem) {
          return { ...p, stock: p.stock - soldItem.quantity };
        }
        return p;
      });
      return { ...state, sales: [...state.sales, action.payload], products: updatedProducts };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'SET_API_KEY':
      return { ...state, geminiApiKey: action.payload };
    case 'SET_STATE':
      return action.payload;
    default:
      return state;
  }
};

const loadInitialState = (): AppState => {
  const saved = localStorage.getItem('shop_management_state');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return { ...initialState, ...parsed };
    } catch (e) {
      console.error('Failed to parse state from local storage', e);
    }
  }
  return initialState;
};

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(storeReducer, initialState, loadInitialState);

  useEffect(() => {
    localStorage.setItem('shop_management_state', JSON.stringify(state));
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state]);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
