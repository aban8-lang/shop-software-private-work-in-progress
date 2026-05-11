import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, Receipt, Settings, Moon, Sun } from 'lucide-react';
import { useStore } from '../store/StoreContext';
import { cn } from '../lib/utils';
import { Button } from './ui/Button';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Billing', path: '/billing', icon: Receipt },
  { name: 'Inventory', path: '/inventory', icon: Package },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export function Sidebar() {
  const { state, dispatch } = useStore();

  return (
    <div className="flex h-screen w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-dark-surface print:hidden">
      <div className="flex h-16 items-center px-6">
        <div className="flex flex-col">
          <h1 className="text-xl font-black tracking-widest text-primary-700 dark:text-primary-400 uppercase">FREEZE WELL</h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Refrigeration & AC</p>
        </div>
      </div>
      
      <nav className="flex-1 space-y-1 px-4 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary-50 text-primary-700 dark:bg-primary-900/10 dark:text-primary-400"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              )
            }
          >
            <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-4 dark:border-slate-800">
        <Button
          variant="ghost"
          className="w-full justify-start text-slate-700 dark:text-slate-300"
          onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
        >
          {state.theme === 'light' ? (
            <>
              <Moon className="mr-3 h-5 w-5" />
              Dark Mode
            </>
          ) : (
            <>
              <Sun className="mr-3 h-5 w-5" />
              Light Mode
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
